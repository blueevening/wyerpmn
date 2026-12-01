"""一次性工具：提取简历 PDF 文本，用于对照产品设计。

用法：
  python extract_resumes.py              # 读取脚本同目录 resumes/ 下所有 .pdf
  python extract_resumes.py a.pdf b.pdf  # 或直接传入一个或多个 PDF 路径

依赖：pip install pypdf
"""
import sys
from pathlib import Path

try:
    from pypdf import PdfReader
except ImportError:
    print("缺少依赖 pypdf，请先执行: pip install pypdf")
    sys.exit(1)


def collect_paths(argv):
    if argv:
        return [Path(a) for a in argv]
    folder = Path(__file__).resolve().parent / "resumes"
    return sorted(folder.glob("*.pdf"))


def main():
    paths = collect_paths(sys.argv[1:])
    if not paths:
        print("未找到 PDF：把简历放入 resumes/ 目录，或通过命令行传入 PDF 路径。")
        return

    for path in paths:
        print("=" * 60)
        print("FILE:", path.name)
        print("=" * 60)
        if not path.exists():
            print("跳过（文件不存在）:", path)
            print()
            continue
        reader = PdfReader(str(path))
        print("pages:", len(reader.pages))
        for i, page in enumerate(reader.pages):
            text = page.extract_text() or ""
            print(f"--- page {i + 1} ---")
            print(text)
            print()


if __name__ == "__main__":
    main()
