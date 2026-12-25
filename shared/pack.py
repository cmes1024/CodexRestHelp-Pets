"""Run from the character directory. Requires Python 3 and Pillow."""
import argparse
import json
from pathlib import Path
from PIL import Image, ImageChops

root = Path(__file__).resolve().parent.parent
index = json.loads((root / "frames/index.json").read_text(encoding="utf8"))
parser = argparse.ArgumentParser(description="透明 PNG 母版拼静态 WebP")
parser.add_argument("key", choices=index)
args = parser.parse_args()
key = args.key
plan = index[key]
source = root / "masters" / key
names = [f"{i:03}.png" for i in range(plan["frames"])]
if sorted(p.name for p in source.glob("*.png")) != names:
    raise SystemExit(f"检查 {source} 帧号，应为 {names[0]} 至 {names[-1]}")
sheet = Image.new("RGBA", (plan["width"], plan["height"]))
anchor = None
for i, name in enumerate(names):
    with Image.open(source / name) as png:
        if png.format != "PNG" or png.size != (240, 240):
            raise SystemExit(f"{name} 应为 240×240 PNG")
        frame = png.convert("RGBA")
    box = frame.getchannel("A").getbbox()
    if not box or min(box[:2]) == 0 or max(box[2:]) == 240:
        raise SystemExit(f"{name} 空帧或透明边不足")
    if plan["segments"][0]["phase"] == "enter":
        if i == 31:
            anchor = frame
        if i in (32, 79, 80, 111, 112) or (i == 159 and len(names) == 160):
            if ImageChops.difference(anchor, frame).getbbox(alpha_only=False):
                raise SystemExit(f"{name} 与稳定姿 031 不同")
    sheet.paste(frame, (i % 8 * 240, i // 8 * 240))
dest = root / "output" / plan["file"]
dest.parent.mkdir(parents=True, exist_ok=True)
with dest.open("xb") as stream:
    sheet.save(stream, format="WEBP", lossless=True, method=5)
with Image.open(dest) as check:
    check.load()
    if check.size != sheet.size or check.is_animated or dest.stat().st_size > 16 * 1024**2:
        raise SystemExit("已保留文件，尺寸、格式或体积不满足交付要求")
print(dest)
