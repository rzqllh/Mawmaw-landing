"""Public browser smoke; CI uses an isolated PostgreSQL fixture only."""
import json
import os
import re
from pathlib import Path
from urllib.parse import urlsplit
from playwright.sync_api import sync_playwright

origin = os.environ["MAWMAW_UI_ORIGIN"]
variant = os.environ.get("MAWMAW_UI_VARIANT", "candidate")
assert urlsplit(origin).hostname == "127.0.0.1", "Refusing non-loopback environment"
assert os.environ.get("MAWMAW_FIXTURE_ACK") == "disposable-only"
out = Path(os.environ["MAWMAW_UI_EVIDENCE"])
out.mkdir(parents=True, exist_ok=True)
results = []


def record(name, **values):
    item = dict(name=name, variant=variant, **values)
    results.append(item)
    print(json.dumps(item, ensure_ascii=False), flush=True)


def metrics(page):
    return page.evaluate("""() => ({
        viewport:innerWidth, pageWidth:document.documentElement.scrollWidth,
        headerMenu:[...document.querySelectorAll('button[aria-label="Buka menu"]')]
            .some(el=>{const r=el.getBoundingClientRect(),s=getComputedStyle(el);
              return r.width>0 && r.right>0 && r.left<innerWidth && s.visibility==='visible' && s.display!=='none';}),
        headerNavigation:[...document.querySelectorAll('header nav a')]
            .some(el=>{const r=el.getBoundingClientRect(),s=getComputedStyle(el);
              return r.width>0 && r.right>0 && r.left<innerWidth && s.visibility==='visible' && s.display!=='none';}),
        sections:[...document.querySelectorAll('main section')].map(el=>({
            id:el.id,height:Math.round(el.getBoundingClientRect().height)
        }))
    })""")


def protect_external(context):
    # Never follow real media, contact links, or any foreign network requests.
    context.route(re.compile(r"^https?://(?!127\.0\.0\.1:)"),
                  lambda route: route.abort())


def navigate_header(page, path):
    page.wait_for_function("document.querySelector('.header-row')?.dataset.layout")
    menu = page.get_by_role("button", name="Buka menu", exact=True)
    if menu.is_visible():
        menu.click()
        page.locator("#mobile-navigation-dialog").wait_for(state="visible")
    page.locator(f'header a[href="{path}"]').filter(visible=True).first.click()
    page.wait_for_url(origin + path, wait_until="domcontentloaded")
    page.locator("main h1").wait_for(state="visible")
    page.locator('#mobile-navigation-dialog').wait_for(state="detached")
    assert page.locator(f'header a[href="{path}"][aria-current="page"]').count() >= 1


HEADER_CONTRAST = """() => {
    const h=document.querySelector('[data-site-header]');
    const menu=h.querySelector('button[aria-label="Buka menu"]');
    const text=getComputedStyle(menu).visibility==='visible' ? menu : h.querySelector('nav a');
    const rgba=color=>{
        const canvas=document.createElement('canvas'); canvas.width=canvas.height=1;
        const ctx=canvas.getContext('2d'); ctx.fillStyle=color; ctx.fillRect(0,0,1,1);
        return [...ctx.getImageData(0,0,1,1).data].map(x=>x/255);
    };
    const over=(front,back)=>front.slice(0,3).map((v,i)=>v*front[3]+back[i]*(1-front[3]));
    const lum=rgb=>rgb.map(x=>x<=.04045?x/12.92:((x+.055)/1.055)**2.4)
        .reduce((a,x,i)=>a+x*[.2126,.7152,.0722][i],0);
    const bg=rgba(getComputedStyle(h,'::before').backgroundColor);
    const base=rgba(getComputedStyle(h).backgroundColor);
    const fg=rgba(getComputedStyle(text).color);
    // Conservative extremes bound every backdrop behind translucent header.
    const ratios=[0,1].map(t=>{
        const back=over(bg,over(base,[t,t,t]));
        const a=lum(back), b=lum(over(fg,back));
        return (Math.max(a,b)+.05)/(Math.min(a,b)+.05);
    });
    return {bg:getComputedStyle(h,'::before').backgroundColor,
        fg:getComputedStyle(text).color,ratio:Math.min(...ratios)};
}"""


with sync_playwright() as p:
    browser = p.chromium.launch(headless=True)
    for width, height in ([(320, 740), (390, 844), (768, 1024), (1440, 900)] if variant == "candidate" else [(390, 844), (768, 1024), (1440, 900)]):
        ctx = browser.new_context(viewport={"width": width, "height": height},
                                  reduced_motion="reduce")
        protect_external(ctx)
        page = ctx.new_page()
        error_messages = []
        page.on("pageerror", lambda error: error_messages.append(str(error)))
        response = page.goto(origin, wait_until="domcontentloaded", timeout=180000)
        assert response and response.ok, f"home failed: {response.status if response else 'no response'}"
        for title in (["Proyek fixture", "Artikel fixture"] if variant == "candidate" else ["Desain interior fixture", "Proyek fixture", "Artikel fixture"]):
            page.get_by_text(title, exact=True).filter(visible=True).first.wait_for(timeout=60000)
        page.screenshot(path=str(out / f"{variant}-{width}-home.png"), caret="initial")
        layout = metrics(page)
        if variant == "candidate":
            # Compact home summaries link to real pages. The adaptive header is
            # measured after hydration; do not infer its layout from a breakpoint.
            page.wait_for_function("document.querySelector('.header-row')?.dataset.layout")
            layout = metrics(page)
            assert layout["headerMenu"] != layout["headerNavigation"], layout
            if width <= 390:
                assert layout["headerMenu"], layout
            if width >= 1440:
                assert layout["headerNavigation"], layout
            for path, suffix in (("/services","services"),("/contact","contact"),("/about","profile")):
                navigate_header(page,path)
                assert metrics(page)["pageWidth"] <= width + 1, path
                contrast = page.evaluate(HEADER_CONTRAST)
                assert contrast["ratio"] >= 4.5, contrast
                if path == "/services":
                    for title in ("Desain interior fixture","Furnitur custom fixture"):
                        page.get_by_role("button", name=title, exact=True).wait_for()
                if path == "/contact":
                    assert page.get_by_role("button", name="Form langsung", exact=True).get_attribute("aria-pressed") == "true"
                if path == "/about":
                    assert page.get_by_role("heading", name="Aisyah", exact=True).is_visible()
                for claim in ("Respon awal dalam 1x24 jam","Konsultasi awal tanpa biaya","Data Anda aman bersama kami"):
                    assert page.get_by_text(claim,exact=True).count() == 0
                record(f"navigation-{width}-{suffix}", path=path, contrast=contrast,
                       headingCount=page.locator("main h1").count())
                assert page.locator("main h1").count() == 1
                page.screenshot(path=str(out / f"{variant}-{width}-{suffix}.png"), caret="initial")
            navigate_header(page,"/contact")
        else:
            page.locator("#layanan").scroll_into_view_if_needed()
            page.screenshot(path=str(out / f"{variant}-{width}-services.png"), caret="initial")
            page.locator("#kontak").scroll_into_view_if_needed()
            page.screenshot(path=str(out / f"{variant}-{width}-contact.png"), caret="initial")
        mode = "Panduan proyek" if variant == "candidate" else "Mode Interaktif"
        layout["modeHeight"] = page.get_by_role("button", name=mode, exact=True).bounding_box()["height"]
        if variant == "candidate":
            assert layout["pageWidth"] <= width + 1
            assert layout["modeHeight"] >= 44
            navigate_header(page,"/services")
            second = page.get_by_role("button", name="Furnitur custom fixture")
            region = page.locator("#" + second.get_attribute("aria-controls"))

            def disclosure_state():
                return region.evaluate("""el => ({
                    expanded: document.getElementById(el.getAttribute('aria-labelledby')).getAttribute('aria-expanded'),
                    ariaHidden: el.getAttribute('aria-hidden'), inert: el.inert,
                    visibility: getComputedStyle(el).visibility,
                    duration: getComputedStyle(el).transitionDuration,
                    height: el.getBoundingClientRect().height,
                    description: el.innerText.slice(0, 200)
                })""")

            ctx.tracing.start(screenshots=True, snapshots=True, sources=False)
            try:
                before = disclosure_state()
                assert before["expanded"] == "false" and before["ariaHidden"] == "true" and before["inert"], before
                second.click()
                immediate = disclosure_state()
                record(f"disclosure-immediate-{width}", **immediate)
                page.wait_for_function("""el => {
                    const button = document.getElementById(el.getAttribute('aria-labelledby'));
                    return button?.getAttribute('aria-expanded') === 'true' &&
                        el.getAttribute('aria-hidden') === 'false' && !el.inert &&
                        el.getBoundingClientRect().height > 0 &&
                        getComputedStyle(el).visibility === 'visible' &&
                        el.innerText.includes('Deskripsi panjang untuk menguji tata letak responsif.');
                }""", arg=region.element_handle(), timeout=1000)
                record(f"disclosure-settled-{width}", **disclosure_state())
            except Exception:
                record(f"disclosure-failed-{width}", **disclosure_state())
                page.screenshot(path=str(out / f"candidate-{width}-disclosure-failed.png"), caret="initial")
                ctx.tracing.stop(path=str(out / f"candidate-{width}-disclosure-trace.zip"))
                raise
            else:
                ctx.tracing.stop()
            assert not error_messages, error_messages
        record(f"viewport-{width}", **layout, errors=error_messages)
        ctx.close()

    if variant == "candidate":
        # Normal and reduced motion must preserve immediate navigation and keyboard focus.
        for reduced in ("no-preference", "reduce"):
            motion_ctx = browser.new_context(viewport={"width":390,"height":844}, reduced_motion=reduced)
            protect_external(motion_ctx)
            motion_page = motion_ctx.new_page()
            motion_errors = []
            motion_page.on("pageerror", lambda error: motion_errors.append(str(error)))
            motion_page.goto(origin, wait_until="domcontentloaded", timeout=120000)
            motion_page.locator("#home-hero h1").wait_for(timeout=60000)
            menu = motion_page.get_by_role("button", name="Buka menu")
            menu.click()
            motion_page.get_by_role("dialog", name="Menu navigasi").wait_for()
            motion_page.screenshot(path=str(out / f"candidate-motion-{reduced}-menu.png"), caret="initial")
            motion_page.keyboard.press("Escape")
            motion_page.get_by_role("dialog", name="Menu navigasi").wait_for(state="detached")
            motion_page.wait_for_function("(el) => document.activeElement === el", arg=menu.element_handle())
            assert motion_page.evaluate("document.body.style.overflow") != "hidden"
            navigate_header(motion_page,"/services")
            second = motion_page.get_by_role("button", name="Furnitur custom fixture")
            second.click()
            panel = motion_page.locator("#" + second.get_attribute("aria-controls"))
            motion_page.wait_for_function("""el => el.getAttribute('aria-hidden') === 'false' &&
                !el.inert && el.getBoundingClientRect().height > 0 &&
                getComputedStyle(el).visibility === 'visible'""",
                arg=panel.element_handle(), timeout=1000)
            second.click()
            assert panel.get_attribute("aria-hidden") == "true"
            assert panel.get_attribute("inert") is not None
            second.click()
            panel.wait_for(state="visible")
            motion_page.screenshot(path=str(out / f"candidate-motion-{reduced}-services.png"), caret="initial")
            duration = panel.evaluate("(el) => getComputedStyle(el).transitionDuration")
            if reduced == "reduce":
                assert all(float(value.strip().removesuffix("s")) <= 0.00002 for value in duration.split(",")), duration
            else:
                assert duration.startswith("0.22s"), duration
            motion_page.goto(origin + "/projects/ui-fixture-project", wait_until="domcontentloaded", timeout=120000)
            gallery = motion_page.get_by_role("button", name=re.compile("Buka gambar dalam tampilan penuh")).first
            gallery.click()
            dialog = motion_page.get_by_role("dialog", name="Galeri gambar")
            dialog.wait_for()
            dialog.get_by_role("button", name="Gambar berikutnya").click()
            dialog.get_by_role("button", name="Gambar 2: Media fixture kedua").wait_for()
            active_thumbnail = dialog.get_by_role("button", name="Gambar 2: Media fixture kedua")
            motion_page.wait_for_function("(el) => el.getAttribute('aria-current') === 'true'", arg=active_thumbnail.element_handle())
            motion_page.screenshot(path=str(out / f"candidate-motion-{reduced}-gallery.png"), caret="initial")
            dialog.get_by_role("button", name="Gambar berikutnya").click()
            dialog.get_by_role("link",name=re.compile("Clay Banks di Unsplash")).wait_for(state="visible")
            dialog.get_by_role("button", name="Gambar berikutnya").click()
            credit = dialog.get_by_role("link",name=re.compile("Pyx Photography di Unsplash"))
            credit.wait_for(state="visible")
            assert credit.get_attribute("href") == "https://unsplash.com/photos/a-conference-room-with-a-table-and-chairs-M3rcCL17_1w"
            motion_page.screenshot(path=str(out / f"candidate-motion-{reduced}-gallery-credit.png"), caret="initial")
            motion_page.keyboard.press("Escape")
            dialog.wait_for(state="detached")
            motion_page.wait_for_function("(el) => document.activeElement === el", arg=gallery.element_handle())
            assert motion_page.evaluate("document.body.style.overflow") != "hidden"
            assert not motion_errors, motion_errors
            record(f"motion-{reduced}", serviceDuration=duration, menuFocus=True, galleryFocus=True, errors=motion_errors)
            motion_ctx.close()
        # A prospective visitor can describe the showcased visualisation/public-facility service.
        expanded_ctx = browser.new_context(viewport={"width":390,"height":844}, reduced_motion="reduce")
        protect_external(expanded_ctx)
        expanded_page = expanded_ctx.new_page()
        expanded_page.goto(origin + "/consultation", wait_until="domcontentloaded", timeout=120000)
        expanded_wizard = expanded_page.locator("#kontak .contact-form-card").filter(visible=True)
        next_step = expanded_wizard.get_by_role("button",name="Lanjut",exact=True)
        expanded_wizard.get_by_role("button",name=re.compile("Gambar Kerja & Visualisasi 3D")).click()
        next_step.click()
        expanded_wizard.get_by_role("button",name="Fasilitas publik",exact=True).click()
        expanded_wizard.get_by_role("button",name="Belum tahu luas",exact=True).click()
        next_step.click()
        expanded_wizard.get_by_role("button",name="Belum menentukan gaya",exact=True).click()
        next_step.click()
        expanded_wizard.get_by_role("button",name=re.compile("Belum menentukan anggaran")).click()
        next_step.click()
        expanded_wizard.get_by_role("button",name=re.compile("Masih merencanakan")).click()
        next_step.click()
        expanded_wizard.get_by_role("button",name="Area lain",exact=True).click()
        assert next_step.is_disabled()
        expanded_wizard.get_by_label("Kota atau area proyek").fill("Bandung")
        next_step.click()
        expanded_wizard.get_by_text("Bandung",exact=True).wait_for(state="visible")
        expanded_wizard.get_by_text("Gambar Kerja & Visualisasi 3D",exact=True).wait_for(state="visible")
        expanded_page.wait_for_function("""() => {
            const h = document.activeElement, nav = document.querySelector('[data-site-header]');
            return h?.textContent === 'Periksa detail proyek' && nav &&
                h.getBoundingClientRect().top >= nav.getBoundingClientRect().bottom+8 &&
                h.getBoundingClientRect().bottom <= innerHeight;
        }""",timeout=2000)
        expanded_page.screenshot(path=str(out/"candidate-expanded-wizard.png"),caret="initial")
        record("expanded-wizard", service="visualization-3d", space="fasilitas-publik", otherLocation=True)
        expanded_ctx.close()

        ctx = browser.new_context(viewport={"width":390,"height":844}, reduced_motion="reduce")
        protect_external(ctx)
        page = ctx.new_page()
        page.goto(origin + "/consultation", wait_until="domcontentloaded", timeout=120000)
        page.get_by_role("button", name=re.compile("Desain Interior Perencanaan")).click()
        next_button = page.get_by_role("button", name="Lanjut", exact=True)
        next_button.click()
        page.get_by_role("heading", name="Tentang ruang Anda").wait_for()
        page.wait_for_function("document.activeElement.textContent === 'Tentang ruang Anda'")
        page.get_by_role("button",name="Rumah",exact=True).click()
        page.get_by_role("button",name="Di bawah 50 m²",exact=True).click()
        next_button.click()
        page.get_by_role("button",name=re.compile("Japandi")).click()
        next_button.click()
        page.get_by_role("button",name="Di bawah Rp100 juta",exact=True).click()
        next_button.click()
        page.get_by_role("button",name=re.compile("Secepatnya")).click()
        next_button.click()
        page.locator("#kontak").get_by_role("button",name="Jakarta",exact=True).click()
        next_button.click()
        page.locator("#wizard-name").fill("Fixture Test")
        page.locator("#wizard-phone").fill("081234567890")
        page.locator("#wizard-email").fill("fixture@example.invalid")
        page.get_by_role("button",name="Kirim detail proyek",exact=True).filter(visible=True).click()
        page.get_by_role("heading",name="Detail proyek tersimpan").wait_for(timeout=30000)
        assert len(ctx.pages) == 1, "External tab opened automatically"
        assert page.get_by_role("link",name="Lanjut ke WhatsApp").is_visible()
        page.screenshot(path=str(out/"candidate-wizard-success.png"), caret="initial")
        record("fixture-wizard", saved=True, automaticWhatsApp=False, explicitLink=True)

        page.get_by_role("button",name="Form langsung",exact=True).click()
        assert page.get_by_role("button",name="Form langsung",exact=True).get_attribute("aria-pressed") == "true"
        page.locator("form.contact-form-card").wait_for(state="visible")
        page.goto(origin + "/contact", wait_until="domcontentloaded", timeout=120000)
        assert page.get_by_role("button",name="Form langsung",exact=True).get_attribute("aria-pressed") == "true"
        page.get_by_role("button",name="Kirim detail proyek",exact=True).filter(visible=True).click()
        assert page.locator("[aria-invalid=true]").count() > 0
        record("direct-form-validation", invalidFields=page.locator("[aria-invalid=true]").count())

        for route, title in [
            ("/projects", "Proyek fixture"), ("/projects/ui-fixture-project","Proyek fixture"),
            ("/articles","Artikel fixture"), ("/articles/ui-fixture-article","Artikel fixture"),
            ("/products","Furnitur custom"), ("/products/kabinet","Kabinet dapur"),
            ("/kebijakan-privasi","Kebijakan Privasi"), ("/admin/login","Masuk ke admin"),
        ]:
            response = page.goto(origin + route, wait_until="domcontentloaded", timeout=120000)
            assert response and response.ok, route
            page.get_by_text(title, exact=True).filter(visible=True).first.wait_for(timeout=30000)
            assert metrics(page)["pageWidth"] <= 391, route
            page.screenshot(path=str(out / ("candidate-" + route.strip("/").replace("/","-") + ".png")), caret="initial")
            record(route, http=response.status)
        # Imported references are intentionally private drafts, not a fabricated public portfolio.
        sitemap = page.request.get(origin+"/sitemap.xml").text()
        for slug in ["modern-industrial-office","modern-scandinavian-kitchen-set","natural-industrial-bedroom","space-center","klinik-kelapa-dua","rumah-jagakarsa"]:
            response = page.goto(origin+"/projects/"+slug, wait_until="domcontentloaded")
            assert response and response.status == 404, (slug, response.status)
            page.get_by_role("heading",name="Halaman tidak ditemukan",exact=True).wait_for(timeout=30000)
            assert slug not in sitemap
        record("portfolio-reference", concepts=6, privateDrafts=True, sitemapExcluded=True)
        response = page.goto(origin+"/projects/ui-fixture-not-present", wait_until="domcontentloaded")
        assert response and response.status == 404, "Unknown project must remain inaccessible"
        page.get_by_role("heading",name="Halaman tidak ditemukan",exact=True).wait_for(timeout=30000)
        page.goto(origin+"/admin", wait_until="domcontentloaded")
        assert "/admin/login" in page.url
        record("protected-admin",redirectedToLogin=True)
        ctx.close()
    browser.close()

(out / f"{variant}-results.json").write_text(json.dumps(results,indent=2,ensure_ascii=False))
