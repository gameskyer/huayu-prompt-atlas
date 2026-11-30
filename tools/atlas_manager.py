"""A local Windows-friendly editor for the SQLite catalog."""

import sqlite3
import tkinter as tk
import webbrowser
from contextlib import closing
from pathlib import Path
from tkinter import filedialog, messagebox, ttk

import atlas_db as db

USER_ERRORS = (db.CatalogError, OSError, ValueError, sqlite3.Error)


def scrollable_text(parent, height, value):
    frame = ttk.Frame(parent)
    frame.columnconfigure(0, weight=1)
    frame.rowconfigure(0, weight=1)
    field = tk.Text(frame, wrap="word", height=height, undo=True)
    field.insert("1.0", value)
    field.grid(row=0, column=0, sticky="nsew")
    scroll = ttk.Scrollbar(frame, orient="vertical", command=field.yview)
    scroll.grid(row=0, column=1, sticky="ns")
    field.configure(yscrollcommand=scroll.set)
    return frame, field


class EntryEditor(tk.Toplevel):
    def __init__(self, manager, original):
        super().__init__(manager.root)
        self.manager = manager
        self.original = original
        self.title("编辑词条" if original else "新增词条")
        self.transient(manager.root)
        self.minsize(600, 590)

        form = ttk.Frame(self, padding=16)
        form.pack(fill="both", expand=True)
        form.columnconfigure(1, weight=1)
        values = original or {}
        self.fields = {}
        for row, (key, label) in enumerate((
            ("id", "词条 ID"), ("category", "一级分类"), ("subcategory", "二级分类"),
            ("zh", "中文名称"), ("en", "英文名称"), ("promptZh", "中文提示词"),
            ("promptEn", "英文提示词"), ("note", "用法说明"), ("aliases", "搜索别名"),
            ("fullImage", "可选大图路径"),
        )):
            ttk.Label(form, text=label).grid(row=row, column=0, sticky="nw", padx=(0, 12), pady=4)
            value = values.get(key) or ""
            if key in {"category", "subcategory"}:
                field = ttk.Combobox(form, state="readonly")
                # Show a label while keeping the stable ID in the saved record.
                self.fields[key] = field
                widget = field
            elif key in {"promptZh", "promptEn", "note"}:
                widget, field = scrollable_text(form, 3 if key != "note" else 2, value)
                self.fields[key] = field
                form.rowconfigure(row, weight=1)
            else:
                field = ttk.Entry(form)
                field.insert(0, value)
                if key == "id" and original:
                    field.configure(state="readonly")
                self.fields[key] = field
                widget = field
            widget.grid(row=row, column=1, sticky="nsew", pady=4)

        category = self.fields["category"]
        category.configure(values=[group["title"] for group in manager.categories])
        category.set(manager.category_titles[values.get("category", manager.default_category())])
        category.bind("<<ComboboxSelected>>", lambda _event: self.update_children())
        self.update_children(values.get("subcategory"))

        ttk.Label(form, text="ID 用小写英文、数字和连字符。默认配图按 ID 查找。").grid(
            row=10, column=1, sticky="w", pady=(4, 10)
        )
        actions = ttk.Frame(form)
        actions.grid(row=11, column=1, sticky="e")
        ttk.Button(actions, text="取消", command=self.destroy).pack(side="left", padx=(0, 8))
        ttk.Button(actions, text="保存到词库", command=self.save).pack(side="left")
        self.bind("<Escape>", lambda _event: self.destroy())
        self.grab_set()
        self.fields["zh" if original else "id"].focus_set()

    def category(self):
        return self.manager.categories[self.fields["category"].current()]

    def update_children(self, subcategory=None):
        children = self.category().get("children", [])
        field = self.fields["subcategory"]
        field.configure(values=[child["title"] for child in children])
        if children:
            index = next((i for i, child in enumerate(children) if child["id"] == subcategory), -1)
            field.set(children[index]["title"] if index >= 0 else "")
            field.configure(state="readonly")
        else:
            field.set("")
            field.configure(state="disabled")

    def record(self):
        fields = {
            key: field.get("1.0", "end-1c") if isinstance(field, tk.Text) else field.get()
            for key, field in self.fields.items()
            if key not in {"category", "subcategory"}
        }
        group = self.category()
        child_index = self.fields["subcategory"].current()
        child = group["children"][child_index]["id"] if child_index >= 0 else None
        return {**fields, "category": group["id"], "subcategory": child}

    def save(self):
        try:
            with closing(db.connect()) as conn:
                result = db.save_entries(conn, [self.record()], edit=self.original is not None, expected=self.original)
        except USER_ERRORS as error:
            messagebox.showerror("词条未保存", str(error), parent=self)
            return
        self.destroy()
        self.manager.after_save(result)


class Manager:
    def __init__(self, root):
        self.root = root
        with closing(db.connect()) as conn:
            self.categories = db.category_tree(conn)
        self.category_titles = {group["id"]: group["title"] for group in self.categories}
        self.subcategory_titles = {
            (group["id"], child["id"]): child["title"]
            for group in self.categories
            for child in group.get("children", [])
        }
        root.title("画语图鉴 · 词库管理")
        root.geometry("990x640")
        root.minsize(750, 470)
        panel = ttk.Frame(root, padding=16)
        panel.pack(fill="both", expand=True)
        panel.columnconfigure(0, weight=1)
        panel.rowconfigure(2, weight=1)

        actions = ttk.Frame(panel)
        actions.grid(row=0, column=0, sticky="ew", pady=(0, 12))
        for label, action in (
            ("新增词条", self.new_entry), ("编辑选中项", self.edit),
            ("导入 JSON", self.import_file), ("导出离线图鉴", self.export), ("打开图鉴", self.preview),
        ):
            ttk.Button(actions, text=label, command=action).pack(side="left", padx=(0, 8))

        filters = ttk.Frame(panel)
        filters.grid(row=1, column=0, sticky="ew", pady=(0, 10))
        self.filter_group = ttk.Combobox(filters, state="readonly", width=16,
                                        values=["全部分类", *self.category_titles.values()])
        self.filter_group.current(0)
        self.filter_group.pack(side="left", padx=(0, 8))
        self.filter_group.bind("<<ComboboxSelected>>", lambda _event: self.refresh())
        self.query = ttk.Entry(filters)
        self.query.pack(side="left", fill="x", expand=True, padx=(0, 8))
        self.query.bind("<Return>", lambda _event: self.refresh())
        ttk.Button(filters, text="搜索名称、ID 或别名", command=self.refresh).pack(side="left")

        columns = ("zh", "en", "category", "id")
        table = ttk.Frame(panel)
        table.grid(row=2, column=0, sticky="nsew")
        table.columnconfigure(0, weight=1)
        table.rowconfigure(0, weight=1)
        self.tree = ttk.Treeview(table, columns=columns, show="headings", selectmode="browse")
        self.tree.grid(row=0, column=0, sticky="nsew")
        for col, label, width in zip(columns, ("中文名称", "英文名称", "分类", "词条 ID"), (210, 260, 195, 180)):
            self.tree.heading(col, text=label)
            self.tree.column(col, width=width, minwidth=90)
        scrollbar = ttk.Scrollbar(table, orient="vertical", command=self.tree.yview)
        scrollbar.grid(row=0, column=1, sticky="ns")
        self.tree.configure(yscrollcommand=scrollbar.set)
        self.tree.bind("<Double-1>", lambda event: self.edit() if self.tree.identify_row(event.y) else None)
        self.tree.bind("<Return>", lambda _event: self.edit())

        self.status = tk.StringVar()
        ttk.Label(panel, textvariable=self.status).grid(row=3, column=0, sticky="w", pady=(10, 0))
        self.refresh()

    def default_category(self):
        selected = self.filter_group.current()
        return self.categories[max(0, selected - 1)]["id"]

    def refresh(self):
        try:
            category = self.default_category() if self.filter_group.current() > 0 else ""
            with closing(db.connect()) as conn:
                rows = db.find_entries(conn, self.query.get(), category)
        except USER_ERRORS as error:
            messagebox.showerror("无法读取词库", str(error), parent=self.root)
            return
        self.tree.delete(*self.tree.get_children())
        for row in rows:
            category = self.category_titles[row["category"]]
            child = self.subcategory_titles.get((row["category"], row["subcategory"]))
            label = f"{category} / {child}" if child else category
            self.tree.insert("", "end", iid=row["id"], values=(row["zh"], row["en"], label, row["id"]))
        self.status.set(f"显示 {len(rows)} 条 · 同一一级分类内中文名称唯一")

    def new_entry(self):
        EntryEditor(self, None)

    def edit(self):
        selected = self.tree.selection()
        if not selected:
            messagebox.showinfo("编辑词条", "先在表中选择一条词条。", parent=self.root)
            return
        try:
            with closing(db.connect()) as conn:
                original = db.get_entry(conn, selected[0])
            if original is None:
                raise db.CatalogError("所选词条已变化，请刷新列表。")
        except USER_ERRORS as error:
            messagebox.showerror("无法打开词条", str(error), parent=self.root)
            return
        EntryEditor(self, original)

    def import_file(self):
        selected = filedialog.askopenfilename(parent=self.root, title="导入词条",
                                              filetypes=[("JSON 文件", "*.json"), ("所有文件", "*")])
        if not selected:
            return
        try:
            with closing(db.connect()) as conn:
                result = db.save_entries(conn, db.read_records(Path(selected)))
        except USER_ERRORS as error:
            messagebox.showerror("导入未完成", str(error), parent=self.root)
            return
        self.after_save(result)

    def after_save(self, result):
        self.refresh()
        show = messagebox.showwarning if result[2] else messagebox.showinfo
        show("词库已保存", db.save_message(result) + "\n更新网页时请点击「导出离线图鉴」。", parent=self.root)

    def export(self):
        try:
            with closing(db.connect()) as conn:
                result = db.export_catalog(conn)
        except USER_ERRORS as error:
            messagebox.showerror("导出未完成", str(error), parent=self.root)
            return
        show = messagebox.showwarning if result[1] else messagebox.showinfo
        show("图鉴已导出", db.export_message(result), parent=self.root)

    def preview(self):
        webbrowser.open((db.DIST / "index.html").as_uri())


def main():
    root = tk.Tk()
    try:
        Manager(root)
    except USER_ERRORS as error:
        root.withdraw()
        messagebox.showerror("无法打开图鉴管理器", str(error), parent=root)
        root.destroy()
        return 1
    root.mainloop()
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
