import os
import sys
from playwright.sync_api import sync_playwright

sys.stdout.reconfigure(encoding='utf-8')

with sync_playwright() as p:
    browser = p.chromium.launch(headless=True)
    page = browser.new_page(viewport={"width": 1440, "height": 900})
    page.goto("https://9study.vn", timeout=30000, wait_until="networkidle")
    
    sections_info = page.evaluate("""() => {
        const sections = Array.from(document.querySelectorAll('section, main > div, header + div')).map((sec, idx) => {
            const rect = sec.getBoundingClientRect();
            const textSample = sec.innerText.slice(0, 150).replace(/\\n+/g, ' ');
            const imgs = Array.from(sec.querySelectorAll('img')).map(img => ({
                src: img.src,
                alt: img.alt,
                w: img.naturalWidth || img.width,
                h: img.naturalHeight || img.height,
                renderedW: img.getBoundingClientRect().width,
                renderedH: img.getBoundingClientRect().height
            }));
            const cards = Array.from(sec.querySelectorAll('[class*=\"card\"], [class*=\"item\"], [class*=\"box\"], [class*=\"shadow\"]')).map(c => ({
                tag: c.tagName,
                class: c.className.slice(0, 60),
                bg: window.getComputedStyle(c).backgroundColor,
                border: window.getComputedStyle(c).border,
                radius: window.getComputedStyle(c).borderRadius,
                w: Math.round(c.getBoundingClientRect().width),
                h: Math.round(c.getBoundingClientRect().height)
            })).filter(c => c.w > 150 && c.h > 100).slice(0, 5);

            return {
                idx,
                tag: sec.tagName,
                className: sec.className.slice(0, 80),
                width: Math.round(rect.width),
                height: Math.round(rect.height),
                textSample,
                imagesCount: imgs.length,
                images: imgs.slice(0, 4),
                cards
            };
        });
        
        // Header info
        const header = document.querySelector('header');
        const headerInfo = header ? {
            bg: window.getComputedStyle(header).backgroundColor,
            height: header.getBoundingClientRect().height,
            isSticky: window.getComputedStyle(header).position === 'sticky' || window.getComputedStyle(header).position === 'fixed'
        } : null;

        // Container max widths
        const containers = Array.from(document.querySelectorAll('[class*=\"container\"], [class*=\"max-w\"]')).map(el => ({
            class: el.className,
            maxWidth: window.getComputedStyle(el).maxWidth,
            width: Math.round(el.getBoundingClientRect().width),
            padding: window.getComputedStyle(el).padding
        })).slice(0, 6);

        return {
            headerInfo,
            containers,
            sections: sections.filter(s => s.height > 80)
        };
    }""")
    
    print("=== HEADER INFO ===")
    print(sections_info['headerInfo'])
    
    print("\n=== CONTAINERS & MAX WIDTHS ===")
    for c in sections_info['containers']:
        print(f"Class: {c['class']} | MaxWidth: {c['maxWidth']} | Rendered: {c['width']}px | Padding: {c['padding']}")
        
    print(f"\n=== SECTIONS ({len(sections_info['sections'])}) ===")
    for s in sections_info['sections']:
        print(f"\n[Section {s['idx']}] {s['tag']} | {s['width']}x{s['height']}px")
        print(f"  Text: {s['textSample']}")
        print(f"  Images ({s['imagesCount']}):")
        for img in s['images']:
            print(f"    - src: {img['src'][:80]}... | size: {img['w']}x{img['h']} (rendered: {img['renderedW']}x{img['renderedH']}) | alt: {img['alt']}")
        print(f"  Cards ({len(s['cards'])}):")
        for c in s['cards']:
            print(f"    - {c['tag']}.{c['class']} | {c['w']}x{c['h']}px | bg: {c['bg']} | border: {c['border']} | radius: {c['radius']}")
            
    browser.close()
