import os
import sys
from playwright.sync_api import sync_playwright

# Set stdout encoding
sys.stdout.reconfigure(encoding='utf-8')

artifact_dir = "C:/Users/Admin/.gemini/antigravity/brain/84997d56-52b0-4832-8658-4b2aa5d7b6fb"
os.makedirs(artifact_dir, exist_ok=True)

with sync_playwright() as p:
    browser = p.chromium.launch(headless=True)
    
    # 1. Desktop 1440px Viewport
    context = browser.new_context(viewport={"width": 1440, "height": 900})
    page = context.new_page()
    print("Navigating to https://9study.vn...")
    page.goto("https://9study.vn", timeout=30000, wait_until="networkidle")
    
    title = page.title()
    print(f"Page Title: {title}")
    
    # Screenshot Above the Fold
    shot_above = os.path.join(artifact_dir, "9study_above_the_fold.png")
    page.screenshot(path=shot_above)
    print(f"Captured Above the Fold: {shot_above}")
    
    # Screenshot Full Page
    shot_full = os.path.join(artifact_dir, "9study_full_page.png")
    page.screenshot(path=shot_full, full_page=True)
    print(f"Captured Full Page: {shot_full}")
    
    # Analyze layout structure & styles
    analysis = page.evaluate("""() => {
        const header = document.querySelector('header');
        const hero = document.querySelector('section, main, .hero');
        const headings = Array.from(document.querySelectorAll('h1, h2, h3')).map(h => ({
            tag: h.tagName,
            text: h.innerText.slice(0, 80),
            color: window.getComputedStyle(h).color,
            fontSize: window.getComputedStyle(h).fontSize,
            fontFamily: window.getComputedStyle(h).fontFamily,
        }));
        
        const bodyStyle = window.getComputedStyle(document.body);
        
        return {
            bgColor: bodyStyle.backgroundColor,
            fontFamily: bodyStyle.fontFamily,
            headings: headings.slice(0, 10),
            navLinks: Array.from(document.querySelectorAll('nav a, header a')).map(a => a.innerText.trim()).filter(Boolean).slice(0, 10),
            buttons: Array.from(document.querySelectorAll('button, a.btn, a[class*="button"], a[class*="btn"]')).map(b => ({
                text: b.innerText.trim(),
                bg: window.getComputedStyle(b).backgroundColor,
                color: window.getComputedStyle(b).color,
                borderRadius: window.getComputedStyle(b).borderRadius
            })).slice(0, 8)
        };
    }""")
    
    print("\n--- 9STUDY.VN DESIGN SYSTEM REVERSE-ENGINEERING ---")
    print(f"Body Background: {analysis['bgColor']}")
    print(f"Body Font: {analysis['fontFamily']}")
    print("\nNav Links:")
    for l in analysis['navLinks']:
        print(f"  - {l}")
    print("\nHeadings:")
    for h in analysis['headings']:
        print(f"  - [{h['tag']}] {h['text']} (font: {h['fontFamily']}, size: {h['fontSize']}, color: {h['color']})")
    print("\nKey CTA Buttons:")
    for b in analysis['buttons']:
        print(f"  - \"{b['text']}\" (bg: {b['bg']}, color: {b['color']}, radius: {b['borderRadius']})")
        
    browser.close()
    print("\nDone capturing 9study.vn!")
