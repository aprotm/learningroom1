import sys
from playwright.sync_api import sync_playwright

sys.stdout.reconfigure(encoding='utf-8')

with sync_playwright() as p:
    browser = p.chromium.launch(headless=True)
    page = browser.new_page(viewport={"width": 1440, "height": 900})
    page.goto("https://9study.vn", timeout=30000, wait_until="networkidle")
    
    links = page.evaluate("""() => {
        return Array.from(document.querySelectorAll('a')).map(a => ({
            text: a.innerText.trim(),
            href: a.href
        })).filter(a => a.href && a.href.includes('9study.vn'));
    }""")
    
    print("Links on 9study.vn:")
    for l in links[:20]:
        print(f"  {l['text']} -> {l['href']}")
        
    # Check if there is an exam or test page
    exam_links = [l['href'] for l in links if 'thi' in l['href'] or 'phong' in l['href'] or 'de' in l['href']]
    print("\nPotential exam links:", exam_links)
    
    if exam_links:
        target = exam_links[0]
        print(f"\nNavigating to {target}...")
        page.goto(target, timeout=30000, wait_until="networkidle")
        shot_path = "C:/Users/Admin/.gemini/antigravity/brain/84997d56-52b0-4832-8658-4b2aa5d7b6fb/9study_exam_page.png"
        page.screenshot(path=shot_path)
        print(f"Captured Exam Page: {shot_path}")
        
    browser.close()
