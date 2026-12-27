"""Editorial regression tests. Use only synthetic data on a disposable local server."""
import os
import re
from pathlib import Path
from urllib.parse import urlsplit
from playwright.sync_api import sync_playwright, expect

origin = os.environ["MAWMAW_UI_ORIGIN"]
assert urlsplit(origin).hostname == "127.0.0.1"
assert os.environ.get("MAWMAW_FIXTURE_ACK") == "disposable-only"
evidence = Path(os.environ["MAWMAW_UI_EVIDENCE"])
evidence.mkdir(parents=True, exist_ok=True)

def open_context(browser, width, height, **options):
    context = browser.new_context(viewport={"width":width, "height":height}, locale="id-ID", **options)
    context.route(re.compile(r"^https?://(?!127\.0\.0\.1:)"), lambda route: route.abort())
    context.set_default_timeout(12000)
    return context

def check_contrast(locator):
    ratio = locator.evaluate("""el => {
      const l = color => {
        const ctx = document.createElement('canvas').getContext('2d');
        ctx.fillStyle = color;
        ctx.fillRect(0,0,1,1);
        const [r,g,b] = ctx.getImageData(0,0,1,1).data.slice(0,3).reduce((a,x)=>[...a,x/255],[])
          .map(x=>x<=0.04045?x/12.92:((x+0.055)/1.055)**2.4);
        return 0.2126*r + 0.7152*g + 0.0722*b;
      };
      let parent=el;
      while(parent && getComputedStyle(parent).backgroundColor==='rgba(0, 0, 0, 0)')parent=parent.parentElement;
      const a=l(getComputedStyle(el).color),b=l(getComputedStyle(parent).backgroundColor);
      return (Math.max(a,b)+.05)/(Math.min(a,b)+.05);
    }""")
    assert ratio >= 4.5, (locator.inner_text(), ratio)
    return round(ratio,2)

def check_home(page):
    page.goto(origin, wait_until="domcontentloaded")
    expect(page.locator("h1")).to_have_count(1)
    expect(page.locator("h1")).to_have_text("Desain interior untuk hunian dan ruang usaha")
    cta = page.locator("#home-hero").get_by_role("link",name="Diskusikan kebutuhan ruang")
    expect(cta).to_have_attribute("href", re.compile("^/?#kontak$"))
    expect(page.locator("a[href*='wa.me'],a[href^='tel:'],a[href^='mailto:']")).to_have_count(0)
    assert "6281234567890" not in page.content()
    assert "studio@example.invalid" not in page.content()
    assert page.locator('link[rel="preload"][as="image"]').count() <= 1
    assert page.locator("main > section").evaluate_all("els=>els.map(el=>el.id)") == [
        "home-hero","layanan","tentang","proyek","artikel","kontak"]
    image = page.locator("#home-hero img").bounding_box()
    bounds = cta.bounding_box()
    width, height = page.viewport_size.values()
    if width <= 390:
        assert bounds["y"] + bounds["height"] < image["y"]
        assert 15 <= image["x"] <= 21
        assert abs(image["width"]/image["height"]-4/3) < .01
        assert page.locator("#layanan").bounding_box()["y"] < height
    if width >= 1200:
        assert abs(image["width"]/image["height"]-1.5) < .01
        assert bounds["x"] + bounds["width"] < image["x"]
    cta.click()
    expect(page).to_have_url(re.compile("/#kontak$"))
    expect(page.locator("#kontak h2").first).to_be_in_viewport()
    page.go_back()
    expect(page).to_have_url(origin+"/")
    page.go_forward()
    expect(page).to_have_url(re.compile("/#kontak$"))

def check_catalog(page,path):
    page.goto(origin+path,wait_until="domcontentloaded")
    current = page.locator("main a[aria-current='page']")
    expect(current).to_have_text("Semua")
    targets = page.locator("main a[href*='?category=']")
    assert targets.count() > 0
    check_contrast(current)
    current.hover()
    check_contrast(current)
    category = targets.first.inner_text()
    targets.first.click()
    expect(current).to_have_text(category)
    page.keyboard.press("Tab")
    page.keyboard.press("Shift+Tab")
    current.focus()
    assert current.evaluate("el=>getComputedStyle(el).outlineStyle!=='none'")
    ratio = check_contrast(current)
    page.go_back()
    expect(current).to_have_text("Semua")
    page.go_forward()
    expect(current).to_have_text(category)
    print("PASS",path,category,"contrast",ratio,"history, focus")

def check_share(page):
    page.goto(origin+"/articles/ui-fixture-article",wait_until="domcontentloaded")
    button=page.get_by_role("button",name=re.compile("Salin tautan", re.I))
    page.evaluate("""() => Object.defineProperty(navigator, 'clipboard', {configurable:true,value:{writeText:() => new Promise((resolve,reject) => {window.denyCopy=reject;})}})""")
    button.click()
    expect(page.get_by_text(re.compile("^Tersalin",re.I))).to_have_count(0)
    page.evaluate("window.denyCopy(new Error('simulated denial'))")
    expect(page.locator("section[aria-label^='Bagikan artikel']").get_by_role("alert")).to_contain_text("Salin")
    expect(page.get_by_label("Tautan artikel")).to_have_value(origin+"/articles/ui-fixture-article")
    page.evaluate("""() => {navigator.clipboard.writeText=async (url)=>{window.copiedURL=url}}""")
    button.click()
    expect(page.locator("section[aria-label^='Bagikan artikel']").get_by_role("status")).to_have_text("Tautan tersalin.")
    assert page.evaluate("window.copiedURL") == origin+"/articles/ui-fixture-article"
    print("PASS clipboard pending, denied, manual link, recovery")

if __name__ == "__main__":
    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True)
        ctx = open_context(browser,390,844,reduced_motion="reduce")
        page=ctx.new_page()
        check_home(page)
        check_catalog(page, "/projects")
        check_catalog(page, "/articles")
        check_share(page)
        ctx.close()
        browser.close()
