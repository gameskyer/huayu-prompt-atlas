"""Manage the source database and export the offline catalog."""

from __future__ import annotations

import argparse
import json
import os
import re
import sqlite3
import sys
import unicodedata
from contextlib import closing
from pathlib import Path
from tempfile import NamedTemporaryFile, TemporaryDirectory

PROJECT = Path(__file__).resolve().parents[1]
DATABASE = PROJECT / "data" / "catalog.sqlite3"
DIST = PROJECT / "dist"
FIELDS = ("id", "category", "subcategory", "zh", "en", "promptZh", "promptEn",
          "note", "aliases", "fullImage")
FIELD_LIST = ", ".join(FIELDS)
PLACEHOLDERS = ", ".join("?" for _ in FIELDS)
INSERT = f"INSERT INTO entries (position, {FIELD_LIST}) VALUES (?, {PLACEHOLDERS})"
UPDATE = "UPDATE entries SET " + ", ".join(f"{field} = ?" for field in FIELDS[1:]) + " WHERE id = ?"
SLUG = re.compile(r"[a-z0-9]+(?:-[a-z0-9]+)*\Z")
FULL_IMAGE = re.compile(r"assets/full/[a-zA-Z0-9_.-]+\.(?:webp|png|jpe?g|avif)\Z", re.IGNORECASE)
SCHEMA = """
CREATE TABLE categories (
    id TEXT PRIMARY KEY NOT NULL,
    title TEXT NOT NULL CHECK (length(trim(title)) > 0),
    icon TEXT NOT NULL,
    position INTEGER NOT NULL UNIQUE
);

CREATE TABLE subcategories (
    category TEXT NOT NULL REFERENCES categories(id),
    id TEXT NOT NULL,
    title TEXT NOT NULL CHECK (length(trim(title)) > 0),
    position INTEGER NOT NULL,
    PRIMARY KEY (category, id),
    UNIQUE (category, position)
);

CREATE TABLE entries (
    position INTEGER PRIMARY KEY,
    id TEXT NOT NULL UNIQUE,
    category TEXT NOT NULL REFERENCES categories(id),
    subcategory TEXT,
    zh TEXT NOT NULL,
    zh_key TEXT GENERATED ALWAYS AS (atlas_name_key(zh)) STORED NOT NULL CHECK (zh_key <> ''),
    en TEXT NOT NULL,
    en_key TEXT GENERATED ALWAYS AS (atlas_name_key(en)) STORED NOT NULL CHECK (en_key <> ''),
    promptZh TEXT NOT NULL CHECK (length(trim(promptZh)) > 0),
    promptEn TEXT NOT NULL CHECK (length(trim(promptEn)) > 0),
    note TEXT NOT NULL DEFAULT '',
    aliases TEXT NOT NULL DEFAULT '',
    fullImage TEXT,
    UNIQUE (category, zh_key),
    FOREIGN KEY (category, subcategory) REFERENCES subcategories(category, id)
);

CREATE INDEX entries_english_name ON entries(category, en_key);

CREATE TRIGGER entry_category_on_insert
BEFORE INSERT ON entries
WHEN NEW.subcategory IS NULL
     AND EXISTS (SELECT 1 FROM subcategories WHERE category = NEW.category)
BEGIN
    SELECT RAISE(ABORT, 'subcategory required');
END;

CREATE TRIGGER entry_category_on_update
BEFORE UPDATE OF category, subcategory ON entries
WHEN NEW.subcategory IS NULL
     AND EXISTS (SELECT 1 FROM subcategories WHERE category = NEW.category)
BEGIN
    SELECT RAISE(ABORT, 'subcategory required');
END;

PRAGMA user_version = 1;
"""


class CatalogError(Exception):
    """A message intended for the person editing the catalog."""


def name_key(value: str) -> str:
    return "".join(unicodedata.normalize("NFKC", value).casefold().split())


def connect(path: Path = DATABASE, *, create: bool = False) -> sqlite3.Connection:
    path = path.resolve()
    if not create and not path.is_file():
        raise CatalogError(f"找不到词库数据库 {path}")
    conn = sqlite3.connect(path.as_uri() + ("?mode=rwc" if create else "?mode=rw"), uri=True, timeout=10)
    conn.create_function("atlas_name_key", 1, name_key, deterministic=True)
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA foreign_keys = ON")
    if not create and conn.execute("PRAGMA user_version").fetchone()[0] != 1:
        conn.close()
        raise CatalogError("数据库版本与当前图鉴管理工具不兼容。")
    return conn


def category_tree(conn: sqlite3.Connection) -> list[dict]:
    categories = {
        row["id"]: dict(row)
        for row in conn.execute("SELECT id, title, icon FROM categories ORDER BY position")
    }
    for row in conn.execute("SELECT category, id, title FROM subcategories ORDER BY category, position"):
        categories[row["category"]].setdefault("children", []).append(
            {"id": row["id"], "title": row["title"]}
        )
    return list(categories.values())


def identifier(value: object, label: str) -> str:
    if not isinstance(value, str) or not SLUG.fullmatch(value):
        raise CatalogError(f"{label}需使用小写英文字母、数字和单个连字符。")
    return value


def text_field(value: object, label: str, *, required: bool = True) -> str:
    if not isinstance(value, str) or (required and not value.strip()):
        raise CatalogError(f"{label}必须是{'非空' if required else ''}文本。")
    if any(unicodedata.category(char) == "Cs" or
           (unicodedata.category(char) == "Cc" and char not in "\t\r\n") for char in value):
        raise CatalogError(f"{label}包含无效字符。")
    return value


def entry_record(record: object, groups: dict) -> dict:
    if not isinstance(record, dict):
        raise CatalogError("每条词条必须是一个 JSON 对象。")
    unknown = record.keys() - set(FIELDS)
    if unknown:
        raise CatalogError(f"无法识别的字段：{', '.join(sorted(unknown))}")
    entry_id = identifier(record.get("id"), "词条 ID")
    category = identifier(record.get("category"), "一级分类 ID")
    if category not in groups:
        raise CatalogError(f"一级分类「{category}」不存在。")
    subcategory = record.get("subcategory")
    if subcategory == "":
        subcategory = None
    options = groups[category]
    if options or subcategory is not None:
        subcategory = identifier(subcategory, "二级分类 ID")
        if subcategory not in options:
            raise CatalogError(f"「{subcategory}」不是「{category}」的二级分类。")
    full_image = record.get("fullImage")
    if full_image == "":
        full_image = None
    if full_image is not None and (not isinstance(full_image, str) or not FULL_IMAGE.fullmatch(full_image)):
        raise CatalogError("大图路径格式应为 assets/full/图片文件名，文件名使用英文字母、数字、点、下划线或连字符。")
    return {
        "id": entry_id,
        "category": category,
        "subcategory": subcategory,
        **{field: text_field(record.get(field), label)
           for field, label in (("zh", "中文名"), ("en", "英文名"),
                                ("promptZh", "中文提示词"), ("promptEn", "英文提示词"))},
        "note": text_field(record.get("note", ""), "说明", required=False),
        "aliases": text_field(record.get("aliases", ""), "别名", required=False),
        "fullImage": full_image,
    }


def get_entry(conn: sqlite3.Connection, entry_id: str) -> dict | None:
    row = conn.execute(f"SELECT {FIELD_LIST} FROM entries WHERE id = ?", (entry_id,)).fetchone()
    return dict(row) if row else None


def find_entries(conn: sqlite3.Connection, query: str = "", category: str = "") -> list[sqlite3.Row]:
    key = name_key(query)
    return conn.execute(
        """
        SELECT id, category, subcategory, zh, en
        FROM entries
        WHERE (? = '' OR category = ?)
          AND (? = '' OR instr(id, ?) > 0 OR instr(zh_key, ?) > 0
                     OR instr(en_key, ?) > 0 OR instr(atlas_name_key(aliases), ?) > 0)
        ORDER BY position
        """,
        (category, category, key, key, key, key, key),
    ).fetchall()


def collision_message(conn: sqlite3.Connection, entry: dict, error: sqlite3.IntegrityError) -> str:
    existing = conn.execute(
        "SELECT id, zh FROM entries WHERE category = ? AND zh_key = ? AND id <> ?",
        (entry["category"], name_key(entry["zh"]), entry["id"]),
    ).fetchone()
    if existing:
        return f"中文名「{entry['zh']}」与同一一级分类的「{existing['zh']}」重名（{existing['id']}）。可编辑原词条并补充别名。"
    return f"词条「{entry['id']}」未通过数据约束（{error}）。"


def save_entries(conn: sqlite3.Connection, records: list, *, edit: bool = False,
                 expected: dict | None = None) -> tuple[int, int, list[str]]:
    """Insert a new batch or update existing IDs, using indexed constraints per row."""
    if not isinstance(records, list) or not records:
        raise CatalogError("请提供至少一条词条。")
    written = []
    unchanged = 0
    problems = []
    with conn:
        conn.execute("BEGIN IMMEDIATE")
        groups = {c["id"]: {child["id"] for child in c.get("children", [])} for c in category_tree(conn)}
        first_position = conn.execute("SELECT MIN(position) FROM entries").fetchone()[0]
        position = (first_position or 0) - len(records)
        for index, record in enumerate(records, 1):
            try:
                entry = entry_record(record, groups)
                values = tuple(entry[field] for field in FIELDS)
                if edit:
                    previous = get_entry(conn, entry["id"])
                    if previous is None:
                        raise CatalogError(f"找不到要修改的 ID「{entry['id']}」。")
                    if previous == entry:
                        unchanged += 1
                        continue
                    if expected is not None and previous != expected:
                        raise CatalogError(f"「{entry['id']}」已在其他窗口中修改，请重新打开词条再编辑。")
                    conn.execute(UPDATE, (*values[1:], entry["id"]))
                else:
                    cursor = conn.execute(INSERT + " ON CONFLICT(id) DO NOTHING", (position, *values))
                    if cursor.rowcount == 0:
                        if get_entry(conn, entry["id"]) != entry:
                            raise CatalogError(f"ID「{entry['id']}」已存在且内容不同，请编辑原词条。")
                        unchanged += 1
                        continue
                    position += 1
                written.append(entry)
            except CatalogError as error:
                problems.append(f"第 {index} 条 · {error}")
            except sqlite3.IntegrityError as error:
                problems.append(f"第 {index} 条 · {collision_message(conn, entry, error)}")

        if problems:
            summary = "\n".join(problems[:12])
            if len(problems) > 12:
                summary += f"\n另有 {len(problems) - 12} 条问题。"
            raise CatalogError(f"本次提交未入库。\n{summary}")
        warnings = english_matches(conn, written)
    return len(written), unchanged, warnings


def english_matches(conn: sqlite3.Connection, written: list[dict]) -> list[str]:
    warnings = []
    for entry in written:
        matches = conn.execute(
            "SELECT id FROM entries WHERE category = ? AND en_key = ? AND id <> ? LIMIT 4",
            (entry["category"], name_key(entry["en"]), entry["id"]),
        ).fetchall()
        if matches:
            ids = "、".join(row["id"] for row in matches)
            warnings.append(f"英文名「{entry['en']}」（{entry['id']}）与 {ids} 相同，建议复核。")
    return warnings


def save_message(result: tuple[int, int, list[str]]) -> str:
    written, unchanged, warnings = result
    heading = f"已写入 {written} 条，{unchanged} 条内容一致。"
    shown = warnings[:8]
    if len(warnings) > len(shown):
        shown.append(f"另有 {len(warnings) - len(shown)} 条英文名提示。")
    return "\n".join((heading, *shown))


def read_json(path: Path) -> object:
    return json.loads(path.read_text(encoding="utf-8-sig"))


def read_records(path: Path) -> list:
    records = read_json(path)
    if isinstance(records, dict):
        return [records]
    if isinstance(records, list):
        return records
    raise CatalogError("导入文件需为词条对象或词条对象数组。")


def initialize(path: Path, snapshot: object) -> int:
    if path.exists():
        raise CatalogError(f"数据库已存在 {path}")
    if not isinstance(snapshot, dict) or not isinstance(snapshot.get("categories"), list):
        raise CatalogError("初始快照需要提供 categories 分类数组与 catalog 词条数组。")
    if not snapshot["categories"] or not isinstance(snapshot.get("catalog"), list):
        raise CatalogError("初始快照需要提供有效的分类与词条。")
    path.parent.mkdir(parents=True, exist_ok=True)
    with TemporaryDirectory(dir=path.parent, prefix=".atlas-init-") as directory:
        temp = Path(directory) / "catalog.sqlite3"
        with closing(connect(temp, create=True)) as conn:
            conn.executescript(SCHEMA)
            with conn:
                for position, group in enumerate(snapshot["categories"]):
                    category = identifier(group["id"], "一级分类 ID")
                    title = text_field(group["title"], "分类名称")
                    icon = identifier(group["icon"], "分类图标 ID")
                    conn.execute("INSERT INTO categories VALUES (?, ?, ?, ?)", (category, title, icon, position))
                    for child_position, child in enumerate(group.get("children", [])):
                        child_id = identifier(child["id"], "二级分类 ID")
                        child_title = text_field(child["title"], "子分类名称")
                        conn.execute("INSERT INTO subcategories VALUES (?, ?, ?, ?)",
                                     (category, child_id, child_title, child_position))
            written, skipped, _ = save_entries(conn, snapshot["catalog"])
            if skipped:
                raise CatalogError("初始快照必须为每条词条提供独立 ID。")
        if os.name == "nt":
            temp.rename(path)
        else:
            os.link(temp, path)
    return written


def export_catalog(conn: sqlite3.Connection, dist: Path = DIST) -> tuple[int, list[str]]:
    for name in ("index.html", "app.js", "styles.css"):
        if not (dist / name).is_file():
            raise CatalogError(f"导出目录缺少 {name}，请选择现有图鉴的 dist 目录。")
    with conn:
        conn.execute("BEGIN IMMEDIATE")
        categories = category_tree(conn)
        records = [tuple(row) for row in conn.execute(f"SELECT {FIELD_LIST} FROM entries ORDER BY position")]
        missing = []
        lines = ["// 由 SQLite 词库生成。", f"const categories = {json.dumps(categories, ensure_ascii=False, indent=2)};",
                 "", "const catalog = ["]
        for record in records:
            entry_id, full_image = record[0], record[-1]
            if not (dist / "assets" / "thumbs" / f"{entry_id}.webp").is_file() or (
                full_image and not (dist / full_image).is_file()
            ):
                missing.append(entry_id)
            values = record if full_image else record[:-1]
            lines.append("  " + json.dumps(values, ensure_ascii=False) + ",")
        field_pattern = ", ".join(FIELDS)
        lines.extend((f"].map(([{field_pattern}]) => ({{ {field_pattern} }}));", ""))
        contents = "\n".join(lines)
        temp = None
        try:
            with NamedTemporaryFile("w", encoding="utf-8", newline="\n", suffix=".js",
                                    dir=dist, delete=False) as stream:
                temp = Path(stream.name)
                stream.write(contents)
            os.replace(temp, dist / "catalog.js")
        finally:
            if temp is not None:
                temp.unlink(missing_ok=True)
    return len(records), missing


def export_message(result: tuple[int, list[str]]) -> str:
    count, missing = result
    info = f"已导出 {count} 条。打开或刷新 dist/index.html 即可查看。"
    if not missing:
        return info
    summary = "、".join(missing[:8]) + (" 等" if len(missing) > 8 else "")
    return f"{info}\n{len(missing)} 条尚缺配图文件：{summary}"


def main() -> int:
    parser = argparse.ArgumentParser(description="画语图鉴 SQLite 词库管理")
    parser.add_argument("--db", type=Path, default=DATABASE, help="词库数据库路径")
    commands = parser.add_subparsers(dest="command", required=True)
    commands.add_parser("categories", help="查看一级及二级分类 ID")
    commands.add_parser("count", help="查看词条数量")
    get = commands.add_parser("get", help="输出指定词条的 JSON")
    get.add_argument("id")
    for command, help_text in (("import", "批量导入新词条"), ("update", "按原 ID 修改已有词条"),
                               ("init", "从初始快照创建数据库")):
        operation = commands.add_parser(command, help=help_text)
        operation.add_argument("file", type=Path)
    export = commands.add_parser("export", help="更新离线网页词库文件")
    export.add_argument("--dist", type=Path, default=DIST, help="离线网页目录")
    args = parser.parse_args()
    try:
        if args.command == "init":
            count = initialize(args.db, read_json(args.file))
            print(f"已迁入 {count} 条。")
            return 0
        with closing(connect(args.db)) as conn:
            if args.command in ("import", "update"):
                print(save_message(save_entries(conn, read_records(args.file), edit=args.command == "update")))
            elif args.command == "export":
                print(export_message(export_catalog(conn, args.dist)))
            elif args.command == "get":
                entry = get_entry(conn, args.id)
                if entry is None:
                    raise CatalogError(f"找不到「{args.id}」。")
                print(json.dumps(entry, ensure_ascii=False, indent=2))
            elif args.command == "categories":
                print(json.dumps(category_tree(conn), ensure_ascii=False, indent=2))
            elif args.command == "count":
                print(conn.execute("SELECT COUNT(*) FROM entries").fetchone()[0])
    except (CatalogError, OSError, ValueError, KeyError, TypeError, sqlite3.Error) as error:
        print(str(error), file=sys.stderr)
        return 1
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
