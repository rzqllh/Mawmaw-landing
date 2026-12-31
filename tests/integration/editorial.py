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

CONTRAST_METRICS = """el => {
  const l = color => {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 1;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = color;
    ctx.fillRect(0, 0, 1, 1);
    const [r,g,b] = [...ctx.getImageData(0,0,1,1).data.slice(0,3)]
      .map(x=>x/255).map(x=>x<=0.04045?x/12.92:((x+0.055)/1.055)**2.4);
    return 0.2126*r + 0.7152*g + 0.0722*b;
  };
  let parent=el;
  while(parent && getComputedStyle(parent).backgroundColor==='rgba(0, 0, 0, 0)')parent=parent.parentElement;
  const fg=getComputedStyle(el).color,bg=getComputedStyle(parent).backgroundColor;
  const a=l(fg),b=l(bg);
  return {fg,bg,ratio:(Math.max(a,b)+.05)/(Math.min(a,b)+.05)};
}"""


def check_contrast(locator):
    metrics = locator.evaluate(CONTRAST_METRICS)
    assert metrics["ratio"] >= 4.5, (locator.inner_text(), metrics)
    return round(metrics["ratio"], 2)


def check_selection_transition(target):
    # A real rendered filter is cloned briefly in the fixture, away from the
    # viewport and accessibility tree. Freeze CSS transitions at every phase:
    # endpoint-only or screenshot timing cannot prove intermediate contrast.
    minimum = target.evaluate("""el => {
      const measure = (""" + CONTRAST_METRICS + """);
      const probe = el.cloneNode(true);
      probe.removeAttribute('aria-current');
      probe.setAttribute('aria-hidden', 'true');
      probe.tabIndex = -1;
      Object.assign(probe.style, {position:'fixed',left:'-10000px',top:'0',pointerEvents:'none'});
      el.parentElement.append(probe);
      const samples = [];
      const capture = (direction, fraction) => samples.push({direction, fraction, ...measure(probe)});
      try {
        capture('initial', 0);
        for (const selected of [true, false]) {
          const direction = selected ? 'select' : 'deselect';
          if (selected) probe.setAttribute('aria-current','page');
          else probe.removeAttribute('aria-current');
          capture(direction, 0); // force style resolution before reading CSS transitions
          const animations = probe.getAnimations();
          for (const animation of animations) animation.pause();
          for (let step=0; step<=100; step++) {
            for (const animation of animations) {
              animation.currentTime = Number(animation.effect.getTiming().duration) * step/100;
            }
            capture(direction, step/100);
          }
          for (const animation of animations) animation.finish();
          capture(direction, 1);
        }
        return samples.reduce((a,b) => a.ratio < b.ratio ? a : b);
      } finally {
        probe.remove();
      }
    }""")
    assert minimum["ratio"] >= 4.5, (target.inner_text(), minimum)
    return round(minimum["ratio"], 2)


def check_home(page):
    page.goto(origin, wait_until="domcontentloaded")
    expect(page.locator("h1")).to_have_count(1)
    expect(page.locator("h1")).to_have_text("Interior dan furnitur sesuai ruang Anda.")
    cta = page.locator("#home-hero").get_by_role("link",name="Lihat proyek",exact=True)
    expect(cta).to_have_attribute("href", "/projects")
    expect(page.locator("a[href*='wa.me'],a[href^='tel:'],a[href^='mailto:']")).to_have_count(0)
    assert "6281234567890" not in page.content()
    assert "studio@example.invalid" not in page.content()
    assert page.locator('link[rel="preload"][as="image"]').count() <= 1
    assert page.locator("main > section").evaluate_all("els=>els.map(el=>el.id)") == [
        "home-hero","proyek","furnitur","layanan","tentang","artikel","kontak"]
    image = page.locator("#home-hero .stage-frame img[data-visible=true]")
    expect(image).to_be_visible()
    expect(image).to_have_count(1)
    frame = page.locator("#home-hero .stage-frame").bounding_box()
    bounds = cta.bounding_box()
    width = page.viewport_size["width"]
    assert frame["x"] >= 0 and frame["x"] + frame["width"] <= width + 1
    if width <= 899:
        # The approved hero is image-first and reflows above the copy.
        assert frame["y"] + frame["height"] <= bounds["y"]
        assert abs(frame["width"]/frame["height"]-1.55) < .03
        assert frame["width"] >= width * .85
    else:
        assert abs(frame["width"]/frame["height"]-1.16) < .03
        assert frame["x"] + frame["width"] <= bounds["x"]
    cta.click()
    expect(page).to_have_url(origin+"/projects")
    expect(page.get_by_role("heading",name="Inspirasi ruang",exact=True)).to_be_visible()
    page.go_back()
    expect(page).to_have_url(origin+"/")
    page.go_forward()
    expect(page).to_have_url(origin+"/projects")


def check_furniture_enquiry(page):
    page.goto(origin+"/products", wait_until="domcontentloaded")
    expect(page.get_by_role("heading",name="Furnitur custom",exact=True)).to_be_visible()
    expect(page.locator("main [data-piece]")).to_have_count(6)
    page.get_by_role("navigation",name="Furnitur per ruang").get_by_role("link",name="Dapur",exact=True).click()
    expect(page).to_have_url(re.compile(r"/products\?room=Dapur#furnitur$"))
    expect(page.locator("main [data-piece]")).to_have_count(2)
    page.locator('main [data-piece="kabinet"] a').click()
    expect(page).to_have_url(origin+"/products/kabinet")
    expect(page.get_by_role("heading",name="Kabinet dapur",exact=True)).to_be_visible()
    page.get_by_role("link",name="Minta penawaran",exact=True).click()
    expect(page).to_have_url(origin+"/contact?product=kabinet")
    expect(page.get_by_role("heading",name="Minta penawaran furnitur",exact=True)).to_be_visible()
    expect(page.get_by_role("button",name="Form langsung",exact=True)).to_have_attribute("aria-pressed","true")
    expect(page.locator("#kontak textarea")).to_have_value(re.compile("kabinet dapur",re.I))
    # Do not submit any enquiry; this only verifies contextual prefill.
    print("PASS furniture room filter, detail, enquiry context")

def check_catalog(page,path):
    page.goto(origin+path,wait_until="domcontentloaded")
    current = page.locator("main a[aria-current='page']")
    expect(current).to_have_text("Semua")
    targets = page.locator("main a[href*='?category=']")
    assert targets.count() > 0
    check_contrast(current)
    transition_ratio = check_selection_transition(targets.first)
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
    print("PASS",path,category,"contrast",ratio,"transition minimum",transition_ratio,"history, focus")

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
        for motion in ("reduce", "no-preference"):
            ctx = open_context(browser,390,844,reduced_motion=motion)
            page=ctx.new_page()
            if motion == "reduce":
                check_home(page)
                check_furniture_enquiry(page)
            check_catalog(page, "/projects")
            check_catalog(page, "/articles")
            if motion == "reduce":
                check_share(page)
            ctx.close()
        browser.close()
