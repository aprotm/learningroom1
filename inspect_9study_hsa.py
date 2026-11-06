import os
import sys
from playwright.sync_api import sync_playwright

sys.stdout.reconfigure(encoding='utf-8')

artifact_dir = "C:/Users/Admin/.gemini/antigravity/brain/84997d56-52b0-4832-8658-4b2aa5d7b6fb"

with sync_playwright() as p:
    browser = p.chromium.launch(headless=True)
    page = browser.new_page(viewport={"width": 1440, "height": 900})
    url = "https://9study.vn/phong-luyen-thi/dai-hoc-quoc-gia-ha-noi"
    print(f"Navigating to {url}...")
    page.goto(url, timeout=30000, wait_until="networkidle")
    
    shot_path = os.path.join(artifact_dir, "9study_hsa_page.png")
    page.screenshot(path=shot_path, full_page=True)
    print(f"Captured HSA Full Page: {shot_path}")
    
    info = page.evaluate("""() => {
        const title = document.querySelector('h1')?.innerText || document.title;
        const exams = Array.from(document.querySelectorAll('[class*=\"card\"], [class*=\"item\"], [class*=\"exam\"]')).map(el => ({
            text: el.innerText.slice(0, 100).replace(/\\n+/g, ' '),
            w: Math.round(el.getBoundingClientRect().width),
            h: Math.round(el.getBoundingClientRect().height)
        })).filter(e => e.w > 200 && e.h > 80).slice(0, 8);
        
        return {
            title,
            examsCount: exams.length,
            exams
        };
    }""")
    
    print("\nHSA Page Info:")
    print("Title:", info['title'])
    print(f"Exams detected ({info['examsCount']}):")
    for e in info['exams']:
        print(f"  - {e['text']} ({e['w']}x{e['h']}px)")
        
    browser.close()
