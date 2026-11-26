import json, os, subprocess, sys, numpy as np
from PIL import Image, ImageDraw, ImageFont

W, H = 720, 1280
CREAM = (245, 230, 200)
GREEN = (45, 90, 61)
GOLD = (212, 168, 67)
INK = (58, 46, 35)
BLUE = (123, 167, 188)

def font(size):
    for p in ["/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
              "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"]:
        if os.path.exists(p):
            return ImageFont.truetype(p, size)
    return ImageFont.load_default()

def draw_wobble(draw, x1, y1, x2, y2, color, width=2, n=20):
    import random
    random.seed(42)
    pts = []
    for i in range(n+1):
        t = i/n
        x = x1 + (x2-x1)*t + random.uniform(-3,3)
        y = y1 + (y2-y1)*t + random.uniform(-3,3)
        pts.append((x,y))
    draw.line(pts, fill=color, width=width, joint="curve")

def scene_title(path):
    img = Image.new("RGB",(W,H),CREAM)
    d = ImageDraw.Draw(img)
    # coin
    cx, cy = W//2, H//2-80
    d.ellipse([cx-140,cy-140,cx+140,cy+140], fill=GOLD, outline=INK, width=4)
    d.ellipse([cx-100,cy-100,cx+100,cy+100], outline=INK, width=2)
    # face
    d.ellipse([cx-30,cy-20,cx-10,cy+10], fill=INK)
    d.ellipse([cx+10,cy-20,cx+30,cy+10], fill=INK)
    d.arc([cx-30,cy+10,cx+30,cy+50], 0, 180, fill=INK, width=3)
    # text
    f = font(64)
    d.text((W//2, cy+200), "Watch Your Money Grow", fill=INK, font=f, anchor="mm")
    f2 = font(36)
    d.text((W//2, cy+290), "Compound Interest", fill=GREEN, font=f2, anchor="mm")
    img.save(path)

def scene_coin_tree(path):
    img = Image.new("RGB",(W,H),CREAM)
    d = ImageDraw.Draw(img)
    # coin at bottom
    cx, cy = W//2, H-200
    d.ellipse([cx-60,cy-60,cx+60,cy+60], fill=GOLD, outline=INK, width=4)
    # trunk
    d.rectangle([cx-15, cy-60-200, cx+15, cy-60], fill=(139,90,43), outline=INK, width=2)
    # leaves
    for r in [90,70,50]:
        d.ellipse([cx-r,cy-60-200-r,cx+r,cy-60-200+r], fill=GREEN, outline=INK, width=2)
    # text
    f = font(48)
    d.text((W//2, 120), "Compound Interest", fill=INK, font=f, anchor="mm")
    f2 = font(32)
    d.text((W//2, 200), "Interest earns interest", fill=GREEN, font=f2, anchor="mm")
    img.save(path)

def scene_snowball(path):
    img = Image.new("RGB",(W,H),CREAM)
    d = ImageDraw.Draw(img)
    # snowball growing
    sizes = [40, 70, 100, 130]
    x = 120
    for s in sizes:
        d.ellipse([x-s,y:=H//2-s,x+s,y+2*s], fill=GOLD, outline=INK, width=3)
        x += s*2 + 20
    # arrows
    f = font(40)
    d.text((W//2, 120), "Interest earns interest", fill=INK, font=f, anchor="mm")
    f2 = font(32)
    d.text((W//2, H-120), "The snowball effect", fill=GREEN, font=f2, anchor="mm")
    img.save(path)

def scene_chart(path):
    img = Image.new("RGB",(W,H),CREAM)
    d = ImageDraw.Draw(img)
    # bar chart
    bars = [(1000, "Y0"), (1050,"Y1"), (1102,"Y2"), (1157,"Y3"), (1215,"Y4"), (1276,"Y5"),
            (1340,"Y6"), (1407,"Y7"), (1477,"Y8"), (1551,"Y9"), (1647,"Y10")]
    base_y = H-200
    maxh = 600
    maxv = 1647
    x = 80
    bw = 50
    for v, label in bars:
        h = int(v/maxv*maxh)
        d.rectangle([x, base_y-h, x+bw, base_y], fill=GREEN, outline=INK, width=2)
        f = font(16)
        d.text((x+bw//2, base_y+20), label, fill=INK, font=f, anchor="mm")
        x += bw + 8
    f = font(48)
    d.text((W//2, 120), "$1,000 to $1,647", fill=INK, font=f, anchor="mm")
    f2 = font(32)
    d.text((W//2, 200), "5% over 10 years", fill=GREEN, font=f2, anchor="mm")
    img.save(path)

def scene_outro(path):
    img = Image.new("RGB",(W,H),CREAM)
    d = ImageDraw.Draw(img)
    cx, cy = W//2, H//2-100
    d.ellipse([cx-100,cy-100,cx+100,cy+100], fill=GOLD, outline=INK, width=4)
    d.ellipse([cx-70,cy-70,cx+70,cy+70], outline=INK, width=2)
    d.ellipse([cx-20,cy-25,cx-5,cy-5], fill=INK)
    d.ellipse([cx+5,cy-25,cx+20,cy-5], fill=INK)
    d.arc([cx-25,cy+5,cx+25,cy+40], 0, 180, fill=INK, width=3)
    f = font(56)
    d.text((W//2, cy+200), "Start today.", fill=INK, font=f, anchor="mm")
    f2 = font(44)
    d.text((W//2, cy+270), "Stay consistent.", fill=GREEN, font=f2, anchor="mm")
    img.save(path)

base = "/root/AI-Projects/vidgen-compound-interest"
scene_title(f"{base}/scenes/scene_1.png")
scene_coin_tree(f"{base}/scenes/scene_2.png")
scene_snowball(f"{base}/scenes/scene_3.png")
scene_chart(f"{base}/scenes/scene_4.png")
scene_outro(f"{base}/scenes/scene_5.png")
print("Scenes generated")

# Generate TTS narration
narrations = [
    "Watch your money grow with the power of compound interest.",
    "A small seed investment grows like a tree. Each year, interest is added, and next year you earn interest on that interest too.",
    "Your money makes money, and that money makes more money. This snowball effect is why starting early matters so much.",
    "One thousand dollars at five percent becomes one thousand six hundred forty seven dollars in ten years. Without adding a single cent more.",
    "Start today. Stay consistent. Let time do the work."
]
for i, text in enumerate(narrations, 1):
    out = f"{base}/audio/narration_{i}.wav"
    subprocess.run(["python3", "/root/tts/kokoro.py", text, out, "0"], check=True)
    print(f"TTS {i} done")
print("ALL ASSETS DONE")
