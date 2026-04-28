import argparse
import json
import os
import re
from dataclasses import dataclass
from typing import Any, Dict, Iterable, List, Optional, Tuple


try:
    from PIL import Image
except Exception as e:
    raise SystemExit(
        "Missing dependency: Pillow. Install with: python -m pip install -r requirements.txt"
    ) from e


@dataclass(frozen=True)
class Frame:
    name: str
    x: int
    y: int
    w: int
    h: int
    rotated: bool = False
    trimmed: bool = False
    sprite_source_size: Optional[Tuple[int, int, int, int]] = None
    source_size: Optional[Tuple[int, int]] = None


def _as_int(v: Any) -> int:
    if isinstance(v, bool):
        return int(v)
    return int(v)


def _safe_basename(name: str) -> str:
    base = os.path.basename(name)
    base = os.path.splitext(base)[0]
    return base


def _safe_css_class(name: str) -> str:
    n = _safe_basename(name)
    n = re.sub(r"[^a-zA-Z0-9_-]+", "-", n).strip("-")
    return n or "sprite"


def _parse_frame_obj(name: str, obj: Dict[str, Any]) -> Frame:
    if "frame" in obj and isinstance(obj["frame"], dict):
        fr = obj["frame"]
        rotated = bool(obj.get("rotated", False))
        trimmed = bool(obj.get("trimmed", False))
        sss = obj.get("spriteSourceSize")
        ss = obj.get("sourceSize")
        sprite_source_size = None
        source_size = None
        if isinstance(sss, dict):
            sprite_source_size = (
                _as_int(sss.get("x", 0)),
                _as_int(sss.get("y", 0)),
                _as_int(sss.get("w", fr.get("w", 0))),
                _as_int(sss.get("h", fr.get("h", 0))),
            )
        if isinstance(ss, dict):
            source_size = (_as_int(ss.get("w", 0)), _as_int(ss.get("h", 0)))
        return Frame(
            name=name,
            x=_as_int(fr.get("x", 0)),
            y=_as_int(fr.get("y", 0)),
            w=_as_int(fr.get("w", 0)),
            h=_as_int(fr.get("h", 0)),
            rotated=rotated,
            trimmed=trimmed,
            sprite_source_size=sprite_source_size,
            source_size=source_size,
        )

    if all(k in obj for k in ("x", "y", "w", "h")):
        return Frame(
            name=name,
            x=_as_int(obj["x"]),
            y=_as_int(obj["y"]),
            w=_as_int(obj["w"]),
            h=_as_int(obj["h"]),
            rotated=bool(obj.get("rotated", False)),
            trimmed=bool(obj.get("trimmed", False)),
        )

    raise ValueError(f"Unrecognized frame format for '{name}'")


def load_frames(map_path: str) -> List[Frame]:
    with open(map_path, "r", encoding="utf-8") as f:
        data = json.load(f)

    if isinstance(data, list):
        frames: List[Frame] = []
        for i, item in enumerate(data):
            if not isinstance(item, dict):
                continue
            name = str(item.get("name") or item.get("filename") or i)
            frames.append(_parse_frame_obj(name, item))
        if not frames:
            raise ValueError("Empty/invalid map file (list)")
        return frames

    if not isinstance(data, dict):
        raise ValueError("Map must be a JSON object or list")

    if "frames" in data:
        fr = data["frames"]
        if isinstance(fr, dict):
            return [_parse_frame_obj(str(k), v) for k, v in fr.items() if isinstance(v, dict)]
        if isinstance(fr, list):
            out: List[Frame] = []
            for i, item in enumerate(fr):
                if not isinstance(item, dict):
                    continue
                name = str(item.get("filename") or item.get("name") or i)
                out.append(_parse_frame_obj(name, item))
            if not out:
                raise ValueError("Empty/invalid map file (frames list)")
            return out

    if "sprites" in data and isinstance(data["sprites"], list):
        out2: List[Frame] = []
        for i, item in enumerate(data["sprites"]):
            if not isinstance(item, dict):
                continue
            name = str(item.get("name") or i)
            out2.append(_parse_frame_obj(name, item))
        if not out2:
            raise ValueError("Empty/invalid map file (sprites list)")
        return out2

    raise ValueError("Unrecognized map format (missing 'frames' / list root)")


def _unrotate(img: "Image.Image", direction: str) -> "Image.Image":
    if direction == "clockwise":
        return img.rotate(90, expand=True)
    if direction == "counterclockwise":
        return img.rotate(-90, expand=True)
    raise ValueError("rotated_direction must be 'clockwise' or 'counterclockwise'")


def extract_one(
    sheet: "Image.Image",
    frame: Frame,
    mode: str,
    rotated_direction: str,
) -> "Image.Image":
    crop = sheet.crop((frame.x, frame.y, frame.x + frame.w, frame.y + frame.h))
    if frame.rotated:
        crop = _unrotate(crop, rotated_direction)

    if mode == "frame":
        return crop

    if mode == "source":
        if not (frame.trimmed and frame.sprite_source_size and frame.source_size):
            return crop
        src_w, src_h = frame.source_size
        ox, oy, ow, oh = frame.sprite_source_size
        canvas = Image.new("RGBA", (src_w, src_h), (0, 0, 0, 0))
        canvas.paste(crop, (ox, oy, ox + ow, oy + oh))
        return canvas

    raise ValueError("mode must be 'frame' or 'source'")


def write_json(frames: Iterable[Frame], out_path: str) -> None:
    payload = {
        "frames": {
            f.name: {"x": f.x, "y": f.y, "w": f.w, "h": f.h, "rotated": f.rotated}
            for f in frames
        }
    }
    with open(out_path, "w", encoding="utf-8") as f:
        json.dump(payload, f, ensure_ascii=False, indent=2)


def write_css(frames: Iterable[Frame], out_path: str, image_url: str, base_class: str) -> None:
    lines: List[str] = []
    lines.append(f".{base_class} {{")
    lines.append(f"  background-image: url('{image_url}');")
    lines.append("  background-repeat: no-repeat;")
    lines.append("  display: inline-block;")
    lines.append("}")
    for f in frames:
        cls = _safe_css_class(f.name)
        lines.append(f".{base_class}.{base_class}--{cls} {{")
        lines.append(f"  width: {f.w}px;")
        lines.append(f"  height: {f.h}px;")
        lines.append(f"  background-position: {-f.x}px {-f.y}px;")
        lines.append("}")
    with open(out_path, "w", encoding="utf-8") as fp:
        fp.write("\n".join(lines) + "\n")


def _save_image(img: "Image.Image", path: str, fmt: str) -> None:
    fmt_u = fmt.upper()
    if fmt_u == "PNG":
        img.save(path, format="PNG", optimize=True)
        return
    if fmt_u == "WEBP":
        img.save(path, format="WEBP", lossless=True, quality=100, method=6)
        return
    raise ValueError("format must be png or webp")


def main() -> int:
    p = argparse.ArgumentParser()
    p.add_argument("--image", required=True, help="Path to spritesheet image (png/webp)")
    p.add_argument("--map", required=True, help="Path to coords JSON (TexturePacker/custom)")
    p.add_argument("--out-dir", default="out_sprites", help="Output directory for extracted sprites")
    p.add_argument("--out-json", default="out_frames.json", help="Output JSON mapping path")
    p.add_argument("--out-css", default="out_sprites.css", help="Output CSS mapping path")
    p.add_argument("--css-image-url", default=None, help="CSS background-image url (default: basename of --image)")
    p.add_argument("--css-base-class", default="sprite", help="Base CSS class name")
    p.add_argument("--name-mode", choices=["map"], default="map")
    p.add_argument("--image-format", choices=["png", "webp", "same"], default="same")
    p.add_argument("--mode", choices=["frame", "source"], default="frame")
    p.add_argument(
        "--rotated-direction",
        choices=["clockwise", "counterclockwise"],
        default="clockwise",
    )
    args = p.parse_args()

    frames = load_frames(args.map)
    if not frames:
        raise SystemExit("No frames found in map")

    sheet = Image.open(args.image).convert("RGBA")
    os.makedirs(args.out_dir, exist_ok=True)

    sheet_ext = os.path.splitext(args.image)[1].lower()
    if args.image_format == "same":
        out_fmt = "png" if sheet_ext in (".png", "") else "webp" if sheet_ext == ".webp" else "png"
    else:
        out_fmt = args.image_format

    for f in frames:
        img = extract_one(sheet, f, mode=args.mode, rotated_direction=args.rotated_direction)
        out_name = _safe_basename(f.name) + f".{out_fmt}"
        out_path = os.path.join(args.out_dir, out_name)
        _save_image(img, out_path, out_fmt)

    write_json(frames, args.out_json)

    image_url = args.css_image_url or os.path.basename(args.image)
    write_css(frames, args.out_css, image_url=image_url, base_class=args.css_base_class)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())

