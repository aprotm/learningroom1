import os
import math
from PIL import Image, ImageDraw, ImageFont

def generate_apex_favicons():
    size = 512
    img = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)

    # 1. Dark Royal Squircle Background
    rx = 112
    for y in range(size):
        ratio = y / size
        # Smooth gradient from #0A1128 (10, 17, 40) to #1E3A8A (30, 58, 138) to #2563EB (37, 99, 235)
        if ratio < 0.6:
            sub = ratio / 0.6
            r = int(10 * (1 - sub) + 30 * sub)
            g = int(17 * (1 - sub) + 58 * sub)
            b = int(40 * (1 - sub) + 138 * sub)
        else:
            sub = (ratio - 0.6) / 0.4
            r = int(30 * (1 - sub) + 37 * sub)
            g = int(58 * (1 - sub) + 99 * sub)
            b = int(138 * (1 - sub) + 235 * sub)
        draw.line([(0, y), (size, y)], fill=(r, g, b, 255))

    mask = Image.new("L", (size, size), 0)
    mask_draw = ImageDraw.Draw(mask)
    mask_draw.rounded_rectangle([(24, 24), (size - 24, size - 24)], radius=rx, fill=255)
    
    final_img = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    final_img.paste(img, (0, 0), mask=mask)
    draw = ImageDraw.Draw(final_img)

    # 2. Outer Gold Ring
    draw.rounded_rectangle([(24, 24), (size - 24, size - 24)], radius=rx, outline=(245, 158, 11, 220), width=7)

    # 3. Geometric Elements (The Apex H)
    # Left Pillar
    draw.polygon([(120, 120), (194, 120), (194, 392), (120, 392)], fill=(37, 99, 235, 255))
    draw.polygon([(120, 120), (144, 144), (144, 368), (120, 392)], fill=(96, 165, 250, 255))
    draw.polygon([(120, 120), (194, 120), (180, 134), (134, 134)], fill=(191, 219, 254, 255))

    # Right Pillar (Lower)
    draw.polygon([(318, 240), (392, 240), (392, 392), (318, 392)], fill=(29, 78, 216, 255))
    draw.polygon([(318, 240), (338, 260), (338, 372), (318, 392)], fill=(56, 189, 248, 180))

    # Ascending Breakthrough Arrow
    arrow_poly = [
        (194, 280),
        (285, 280),
        (350, 185),
        (330, 185),
        (420, 95),
        (420, 195),
        (392, 175),
        (325, 270),
        (194, 325)
    ]
    draw.polygon(arrow_poly, fill=(0, 210, 255, 255))
    # Beveled highlight along arrow edge
    draw.line([(194, 280), (285, 280), (350, 185), (420, 95)], fill=(255, 255, 255, 255), width=6)
    draw.polygon([(285, 280), (350, 185), (338, 195), (280, 285)], fill=(255, 255, 255, 200))

    # Gold Sparkle Star at Arrow Tip (420, 95)
    star_cx, star_cy = 420, 95
    star_pts = [
        (star_cx, star_cy - 20),
        (star_cx + 7, star_cy - 7),
        (star_cx + 20, star_cy),
        (star_cx + 7, star_cy + 7),
        (star_cx, star_cy + 20),
        (star_cx - 7, star_cy + 7),
        (star_cx - 20, star_cy),
        (star_cx - 7, star_cy - 7)
    ]
    draw.polygon(star_pts, fill=(245, 158, 11, 255))
    draw.ellipse([(star_cx - 4, star_cy - 4), (star_cx + 4, star_cy + 4)], fill=(254, 243, 199, 255))

    # 4. Bold Typography "HSA"
    font = None
    for fp in ["C:\\Windows\\Fonts\\arialbd.ttf", "C:\\Windows\\Fonts\\segoeuib.ttf"]:
        if os.path.exists(fp):
            try:
                font = ImageFont.truetype(fp, 52)
                break
            except:
                pass

    if font:
        text = "HSA"
        bbox = draw.textbbox((0, 0), text, font=font)
        tw = bbox[2] - bbox[0]
        tx = (size - tw) // 2
        ty = 415
        draw.text((tx, ty + 2), text, font=font, fill=(10, 17, 40, 180))
        draw.text((tx, ty), text, font=font, fill=(255, 255, 255, 255))

    # Save to app and public directories
    base_dir = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
    app_dir = os.path.join(base_dir, "src", "app")
    public_dir = os.path.join(base_dir, "public")

    # 1. 512x512 icon.png
    final_img.save(os.path.join(app_dir, "icon.png"), "PNG")
    final_img.save(os.path.join(public_dir, "icon-512.png"), "PNG")

    # 2. 180x180 apple-icon.png
    apple_img = final_img.resize((180, 180), Image.Resampling.LANCZOS)
    apple_img.save(os.path.join(app_dir, "apple-icon.png"), "PNG")

    # 3. 192x192 public/icon-192.png
    pwa_img = final_img.resize((192, 192), Image.Resampling.LANCZOS)
    pwa_img.save(os.path.join(public_dir, "icon-192.png"), "PNG")

    # 4. Multi-Resolution favicon.ico
    ico_sizes = [(16, 16), (32, 32), (48, 48), (64, 64)]
    final_img.save(os.path.join(app_dir, "favicon.ico"), format="ICO", sizes=ico_sizes)
    final_img.save(os.path.join(public_dir, "favicon.ico"), format="ICO", sizes=ico_sizes)

    print("[OK] Apex H Favicons generated successfully.")

if __name__ == "__main__":
    generate_apex_favicons()
