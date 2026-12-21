"""在干净的源码目录里生成包含两份离线网页的体验包。"""
import os
import subprocess
import sys
from pathlib import Path
from zipfile import ZIP_DEFLATED, ZipFile, ZipInfo

ROOT = Path(__file__).resolve().parent
PACKAGE = "pet-fitting-room-v1.0.0"
FILES = (
    "AI宠物试衣镜.html", "三维试穿.html", "开始使用.md",
    "启动AI试衣镜.command", "启动本机识别.command", "local.py", "Vision.swift",
    "THIRD_PARTY.md", "Apache-2.0.txt", "Three许可.txt", "mp4-muxer许可.txt",
    "实测记录与来源.md", "本轮实物实测说明.md", "质检报告.md", "质检明细.csv",
    "质检回归/改版指令回归.json", "自有GPU可选部署/部署说明.md", "自有GPU可选部署/joyai.sh",
)


def main():
    for script in ("build.py", "镜面源码/打包试衣镜.py"):
        subprocess.run([sys.executable, "-I", "-X", "utf8", script], cwd=ROOT, check=True)
    folder = ROOT / "dist"
    folder.mkdir(exist_ok=True)
    target = folder / (PACKAGE + ".zip")
    temporary = target.with_suffix(".part")
    # 只打包指定的文件。浏览器测试结果、缓存与本地配置不会进入发布包。
    with ZipFile(temporary, "w") as archive:
        for name in FILES:
            info = ZipInfo(PACKAGE + "/" + name, date_time=(2026, 12, 21, 0, 0, 0))
            info.create_system = 3
            info.external_attr = (0o100755 if name.endswith((".command", ".sh")) else 0o100644) << 16
            archive.writestr(info, (ROOT / name).read_bytes(), compress_type=ZIP_DEFLATED, compresslevel=6)
    with ZipFile(temporary) as archive:
        bad = archive.testzip()
        if bad:
            raise ValueError("打包后校验失败，文件为 " + bad)
    os.replace(temporary, target)
    print(f"体验包已生成，共 {len(FILES)} 个文件，位于 {target}")


if __name__ == "__main__":
    main()
