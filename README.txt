画语图鉴 · SQLite 词库版

首次打开
1. 解压整个 ZIP，保留目录结构。双击 dist/index.html 可直接在浏览器中离线查看图鉴。
2. 在 Windows 上双击「启动词库管理.cmd」，打开词库管理窗口。需要 Python 3.10 或更新版本，并带 Tkinter。图鉴浏览只需要浏览器。
收录 3888 条图文词条，覆盖 23 个一级分类。v43 新增 96 条，镜头、灯光、人物互动、夜景配色、动漫场景和夜行组合各 16 条。在「全部提示词」搜索 v43 查看本批词条，在「成图示例」搜索「夜行组合」查看完整提示词。

新增和修改
• 点击「新增词条」或双击表中的一项。中文名、英文名和中英文提示词必填。按分类下拉框选择一级和二级分类，说明和别名可选。
• 同一一级分类内的中文名唯一，自动忽略空格、英文字母大小写及全角半角差异。换二级分类时采用同一个中文名也会提示重名。英文同名会提示复核。遇到同义词可以编辑已有词条，把另一种写法加到搜索别名。
• 编辑使用已有 ID，收藏与自定义图片按这个 ID 关联。在原来的浏览器和页面路径中继续使用，才能看到原有浏览器记录。
• 保存或批量导入后，点击「导出离线图鉴」，再刷新网页。

批量导入 JSON
在管理窗口点击「导入 JSON」，选择一个 UTF-8 文件。单条可用 JSON 对象，多条放在数组内。用真实 ID 替换下面的示例内容。

[
  {
    "id": "sample-new-style",
    "category": "style",
    "subcategory": null,
    "zh": "示例画风名称",
    "en": "Example style",
    "promptZh": "中文描述",
    "promptEn": "English description",
    "note": "可选用法",
    "aliases": "同义中文写法 synonym"
  }
]

• 已有 ID 的相同内容会跳过，改动已有词条时用「编辑选中项」。若有中文同名、ID 冲突或格式错误，本批次整批回滚，并显示问题行。
• 有二级分类的一级分类需要填写对应的二级分类 ID。运行下方的 categories 命令可以查看可用 ID。
• 新词条的默认图为 dist/assets/thumbs/<词条 ID>.webp。可选大图填相对路径 fullImage，例如 assets/full/sample-new-style.webp。导出时会提示缺图。浏览网页时也可以用卡片上的「换图」替换个人浏览器中的示例。

命令行
从解压后的目录运行以下命令。带空格的文件路径用双引号包住。

  python -X utf8 -B tools/atlas_db.py count
  python -X utf8 -B tools/atlas_db.py categories
  python -X utf8 -B tools/atlas_db.py get hair-fishtail
  python -X utf8 -B tools/atlas_db.py import new-entries.json
  python -X utf8 -B tools/atlas_db.py update edited-entry.json
  python -X utf8 -B tools/atlas_db.py export

备份
data/catalog.sqlite3 是词库的主文件，dist/catalog.js 是网页使用的导出数据。备份时关闭管理窗口并结束词库命令，再复制数据库文件和配图目录。需要继续扩充时，在管理器中操作原来的数据库。
