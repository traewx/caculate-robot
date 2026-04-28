# caculate-robot

## spritesheet_extract.py

按坐标表从一张 spritesheet 中批量切出小图，并额外生成 CSS 与标准化 JSON 映射。

### 安装

```bash
python -m pip install -r requirements.txt
```

### 运行

```bash
python spritesheet_extract.py --image path/to/sheet.png --map path/to/frames.json
```

### 常用参数

```bash
python spritesheet_extract.py \
  --image sheet.png \
  --map frames.json \
  --out-dir out_sprites \
  --out-json out_frames.json \
  --out-css out_sprites.css \
  --mode frame \
  --image-format png
```

`--mode source` 在 TexturePacker（trimmed/sourceSize/spriteSourceSize）信息齐全时，会尝试还原到未裁剪的原始尺寸。
