#!/usr/bin/env python3
"""
generate_hsa_chart.py - Bộ công cụ tạo hình minh họa chuẩn thi HSA (Phong cách Fervid / VNU Học thuật & HSARoom Emerald)
Hỗ trợ: Biểu đồ cột (Bar), Biểu đồ tròn (Pie), Đồ thị hàm số & Tích phân (Math Function)
"""

import sys
import os
import argparse
import json
import numpy as np

# Đảm bảo UTF-8 cho console
if hasattr(sys.stdout, 'reconfigure'):
    sys.stdout.reconfigure(encoding='utf-8', errors='replace')
if hasattr(sys.stderr, 'reconfigure'):
    sys.stderr.reconfigure(encoding='utf-8', errors='replace')

import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt

# Bảng mã màu chủ đề (Themes)
THEMES = {
    "maroon": {
        "primary": "#841B2D",
        "shades": ["#841B2D", "#A83A4C", "#C4697A", "#DEA0AD", "#FBEAF0"],
        "tint_light": "#FBEAF0",
        "shaded_area": "#EBDADD",
        "grid": "#F5D9DF",
        "text_dark": "#1C2025",
        "text_light": "#FFFFFF"
    },
    "emerald": {
        "primary": "#0B3B24",
        "shades": ["#0B3B24", "#155E38", "#2D8A58", "#52B788", "#E8F5EE"],
        "tint_light": "#E8F5EE",
        "shaded_area": "#D1EBE0",
        "grid": "#E2EFE9",
        "text_dark": "#0F172A",
        "text_light": "#FFFFFF"
    }
}

plt.rcParams['font.sans-serif'] = ['Segoe UI', 'Roboto', 'Arial', 'DejaVu Sans']
plt.rcParams['font.family'] = 'sans-serif'

def create_bar_chart(title, categories, values, y_label="", y_max=None, theme_name="maroon", out_path="bar_chart.png"):
    th = THEMES.get(theme_name, THEMES["maroon"])
    fig, ax = plt.subplots(figsize=(10.24, 6.92), dpi=100)
    
    x = np.arange(len(categories))
    width = 0.52
    
    # Lưới ngang mờ phía sau
    ax.set_axisbelow(True)
    ax.yaxis.grid(True, color=th["grid"], linestyle='-', linewidth=1.2)
    
    # Vẽ cột
    bars = ax.bar(x, values, width, 
                  color=th["tint_light"], 
                  edgecolor=th["primary"], 
                  linewidth=2.5,
                  zorder=3)
                  
    # Số liệu trên đỉnh cột
    max_val = max(values) if values else 100
    for bar in bars:
        h = bar.get_height()
        ax.text(bar.get_x() + bar.get_width() / 2, h + (max_val * 0.025),
                f'{int(h) if h == int(h) else h}',
                ha='center', va='bottom',
                fontsize=18, fontweight='bold', color=th["primary"])
                
    # Ẩn đường viền trên và phải
    ax.spines['top'].set_visible(False)
    ax.spines['right'].set_visible(False)
    ax.spines['left'].set_color(th["primary"])
    ax.spines['left'].set_linewidth(2.2)
    ax.spines['bottom'].set_color(th["primary"])
    ax.spines['bottom'].set_linewidth(2.2)
    
    if y_max is None:
        y_max = int(np.ceil(max_val * 1.25 / 50.0) * 50)
    ax.set_ylim(0, y_max)
    
    ax.tick_params(axis='y', colors=th["text_dark"], labelsize=15, length=6, width=1.8, direction='out')
    ax.set_xticks(x)
    ax.set_xticklabels(categories, fontsize=16, color=th["text_dark"])
    ax.tick_params(axis='x', length=0, pad=10)
    
    if y_label:
        ax.set_ylabel(y_label, fontsize=16, color=th["text_dark"], labelpad=15)
        
    ax.set_title(title, fontsize=22, fontweight='bold', color=th["primary"], pad=25)
    
    plt.tight_layout(pad=2.5)
    os.makedirs(os.path.dirname(os.path.abspath(out_path)), exist_ok=True)
    plt.savefig(out_path, dpi=100, facecolor='white', bbox_inches='tight')
    plt.close()
    print(f"[OK] Đã tạo biểu đồ cột: {out_path}")

def create_pie_chart(title, labels, values, theme_name="maroon", out_path="pie_chart.png"):
    th = THEMES.get(theme_name, THEMES["maroon"])
    fig, ax = plt.subplots(figsize=(10.24, 7.49), dpi=100)
    
    # Màu sắc từng lát cắt
    colors = [th["shades"][i % len(th["shades"])] for i in range(len(values))]
    
    wedges, texts = ax.pie(
        values,
        labels=None,
        startangle=90,
        counterclock=False,
        colors=colors,
        wedgeprops=dict(edgecolor='white', linewidth=2.8, antialiased=True)
    )
    
    total = sum(values)
    for i, p in enumerate(wedges):
        ang = (p.theta2 - p.theta1) / 2. + p.theta1
        y = np.sin(np.deg2rad(ang))
        x = np.cos(np.deg2rad(ang))
        
        # Nhãn text gồm 2 dòng: Tên danh mục + Tỉ lệ %
        pct = (values[i] / total) * 100
        pct_str = f"{int(pct)} %" if pct == int(pct) else f"{pct:.1f} %"
        label_text = f"{labels[i]}\n{pct_str}"
        
        # Chữ sáng trên lát đậm, chữ tối trên lát nhạt
        text_color = th["text_light"] if i < 2 else th["text_dark"]
        
        ax.text(x * 0.65, y * 0.65, label_text,
                ha='center', va='center',
                fontsize=17, fontweight='bold', color=text_color,
                linespacing=1.3)
                
    ax.set_title(title, fontsize=22, fontweight='bold', color=th["primary"], pad=25)
    
    plt.tight_layout(pad=2.0)
    os.makedirs(os.path.dirname(os.path.abspath(out_path)), exist_ok=True)
    plt.savefig(out_path, dpi=100, facecolor='white', bbox_inches='tight')
    plt.close()
    print(f"[OK] Đã tạo biểu đồ tròn: {out_path}")

if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Sinh hình minh họa đề thi HSA chuẩn Fervid & HSARoom")
    parser.add_argument("--type", choices=["bar", "pie"], default="bar", help="Loại biểu đồ")
    parser.add_argument("--title", required=True, help="Tiêu đề biểu đồ")
    parser.add_argument("--labels", required=True, help="Danh sách nhãn, ngăn cách bởi dấu phẩy")
    parser.add_argument("--values", required=True, help="Danh sách số liệu, ngăn cách bởi dấu phẩy")
    parser.add_argument("--ylabel", default="", help="Tên trục tung (cho biểu đồ cột)")
    parser.add_argument("--theme", choices=["maroon", "emerald"], default="maroon", help="Chủ đề màu sắc")
    parser.add_argument("--out", default="output.png", help="Đường dẫn file ảnh đầu ra")
    
    args = parser.parse_args()
    labels = [l.strip() for l in args.labels.split(",")]
    values = [float(v.strip()) for v in args.values.split(",")]
    
    if args.type == "bar":
        create_bar_chart(args.title, labels, values, args.ylabel, theme_name=args.theme, out_path=args.out)
    elif args.type == "pie":
        create_pie_chart(args.title, labels, values, theme_name=args.theme, out_path=args.out)
