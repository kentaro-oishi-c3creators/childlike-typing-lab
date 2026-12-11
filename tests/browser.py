"""Run from repository root. LAB_URL may point at the published project subpath."""
import os
from pathlib import Path
from urllib.parse import urlsplit
from playwright.sync_api import sync_playwright, expect

BASE = os.environ.get("LAB_URL", "http://127.0.0.1:8417/childlike-typing-lab/").rstrip("/") + "/"
STORE = "childlike-lab.v1"
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv("LAB_BROWSER") or None)
    ctx = browser.new_context(viewport={"width": 1440, "height": 1000}, reduced_motion="reduce")
    page = ctx.new_page()
    page.set_default_timeout(9000)
    errors = []
    page.on("pageerror", lambda exc: errors.append(str(exc)))
    page.on("console", lambda msg: errors.append(msg.text) if msg.type == "error" else None)
    page.on("dialog", lambda d: d.accept())
    def visit(route):
        page.goto(BASE + "#" + route)
        page.wait_for_function("document.querySelector('main').children.length > 0")
    def visible(selector):
        expect(page.locator(selector).first).to_be_visible()
    def click(selector):
        page.locator(selector).first.click()
    def finish_prompt():
        word = page.locator("#remain").inner_text()
        page.keyboard.type(word)
    def state():
        return page.evaluate("(k)=>JSON.parse(localStorage.getItem(k))", STORE)
    visit("home")
    visible(".world")
    assert page.locator(".world").count() == 3
    shots = Path(os.getenv("LAB_SHOTS", "docs/screenshots"))
    shots.mkdir(parents=True, exist_ok=True)
    page.screenshot(path=str(shots / "portal-desktop.png"))
    click("#choose")
    expect(page.locator(".world").first).to_be_focused()
    visit("stats")
    expect(page.get_by_text("記録はまだありません。", exact=True)).to_be_visible()
    visit("settings")
    page.locator("#nickname").fill("観測員")
    page.locator("#mute").check()
    page.locator("#calm").check()
    page.locator("#contrast").check()
    page.locator("#count").uncheck()
    page.reload()
    expect(page.locator("#nickname")).to_have_value("観測員")
    assert page.locator("body").evaluate("e=>e.classList.contains('calm') && e.classList.contains('high')")
    page.locator("#contrast").uncheck()
    for mode in ("cosmos", "garden", "dash"):
        visit(mode)
        page.locator("#level").select_option("practice")
        if mode == "dash":
            page.locator("#duration").select_option("30")
            page.clock.install()
        click("#start")
        expect(page.locator("#keys")).to_be_focused()
        # Real clipboard shortcut, followed by a physically held key.
        ctx.grant_permissions(["clipboard-read","clipboard-write"], origin=f"{urlsplit(BASE).scheme}://{urlsplit(BASE).netloc}")
        page.evaluate("navigator.clipboard.writeText('pasted characters')")
        page.keyboard.press("Control+v")
        assert page.locator("#typed").inner_text() == ""
        for evt in ["new KeyboardEvent('keydown',{key:'a',repeat:true})",
                    "new KeyboardEvent('keydown',{key:'a',isComposing:true})",
                    "new InputEvent('beforeinput',{inputType:'insertFromPaste',data:'abc'})",
                    "new InputEvent('beforeinput',{inputType:'insertText',data:'abc'})"]:
            page.locator("#keys").evaluate("el=>el.dispatchEvent(" + evt + ")")
        assert page.locator("#typed").inner_text() == ""
        page.keyboard.type("~")
        expect(page.locator("#feedback")).to_contain_text("もう一度")
        page.keyboard.press("Escape")
        visible("#quit")
        click("#resume")
        page.evaluate("Object.defineProperty(document,'hidden',{value:true, configurable:true});document.dispatchEvent(new Event('visibilitychange'));delete document.hidden")
        visible("#resume")
        if mode == "dash":
            page.clock.fast_forward(45_000)
            expect(page.locator("#time")).to_have_text("30 秒")
        click("#resume")
        first_key = page.locator("#remain").inner_text()[0]
        page.keyboard.down(first_key)
        page.keyboard.down(first_key)
        page.keyboard.up(first_key)
        assert page.locator("#typed").inner_text() == first_key
        finish_prompt()
        if mode == "dash":
            page.clock.fast_forward(30_001)
        else:
            visible("#next")
            page.screenshot(path=str(shots / (mode + "-discovery.png")))
            click("#next")
            for _ in range(4):
                finish_prompt()
                click("#next")
        visible("#replay")
        r = state()["sessions"][0]
        assert r["mode"] == mode and r["bad"] == 1 and r["good"] > 0 and r["count"] > 0
        if mode == "dash":
            assert r["ms"] == 30_000
        click("#replay")
        visible("#keys")
        page.keyboard.press("Escape")
        click("#quit")
        visible("#start")
    visit('dash')
    page.locator('#level').select_option('practice')
    page.locator('#duration').select_option('30')
    page.locator('#ghost').check()
    click('#start')
    visible('#ghostLabel')
    page.keyboard.press('Escape')
    click('#quit')
    visit("journal")
    assert page.locator(".specimen").count() == 5
    assert len(state()["flowers"]) == 5
    visit("home")
    click('a[href^="#daily/"]')
    click("#start")
    first = page.locator("#target").inner_text()
    page.keyboard.press("Escape")
    click("#quit")
    click("#start")
    assert page.locator("#target").inner_text() == first
    page.keyboard.press("Escape")
    click("#quit")
    page.go_back()
    visible(".world")
    visit("settings")
    page.locator("#count").check()
    visit("garden")
    click("#start")
    visible(".veil")
    page.keyboard.type("hello")
    assert not page.locator("#typed").inner_text()
    page.clock.fast_forward(1600)
    expect(page.locator("#keys")).to_be_focused()
    page.keyboard.press("Escape")
    click("#quit")
    visit('stats')
    click('a[href^="#weekly/"]')
    expect(page.locator('#level')).to_have_value('expert')
    expect(page.locator('#level')).to_be_disabled()
    # Four additional experiments, including safe custom content and import/export.
    visit("studio")
    page.locator("#packTitle").fill("試作コース")
    page.locator("#lines").fill("<b>星</b> | ほし\nlight!")
    click("#storePack")
    assert state()["pack"]["prompts"][0]["text"] == "<b>星</b>"
    with page.expect_download() as down:
        click("#packOut")
    page.locator("#packFile").set_input_files(down.value.path())
    expect(page.locator("#packMsg")).to_contain_text("読み込みました")
    click('a[href="#studio-garden"]')
    click("#start")
    page.clock.fast_forward(1600)
    for _ in range(2):
        finish_prompt()
        click("#next")
    visible("#replay")
    assert len(state()["sessions"]) == 3
    for lab in ("mystery","boss","rhythm"):
        visit(lab)
        if lab == "rhythm":
            page.locator("#tempo").select_option("120")
            page.locator("#metro").check()
        click("#labStart")
        page.keyboard.press("Escape")
        click("#labResume")
        for _ in range({"mystery":1,"boss":9,"rhythm":6}[lab]):
            page.keyboard.type(page.locator("#left").inner_text())
        visible("#again")
    assert len(state()["letters"]) == 1
    visit("settings")
    with page.expect_download() as down:
        click("#export")
    page.locator("#file").set_input_files(down.value.path())
    expect(page.locator("#status")).to_have_text("読み込みました")
    page.locator("#file").set_input_files({"name":"bad.json","mimeType":"application/json","buffer":b"{}"})
    expect(page.locator("#status")).to_contain_text("読み込めません")
    visit("garden")
    # A new mobile browser, no prefilled records. Also exercise corrupt storage.
    mobile = browser.new_context(viewport={"width":390,"height":844}, is_mobile=True, has_touch=True)
    mp = mobile.new_page()
    mp.goto(BASE)
    mp.evaluate("(k)=>localStorage.setItem(k,'{broken')", STORE)
    mp.reload()
    expect(mp.locator(".world").first).to_be_visible()
    assert mp.evaluate("document.documentElement.scrollWidth <= innerWidth")
    mp.screenshot(path=str(shots / "portal-mobile.png"), full_page=True)
    mp.locator('.world.garden').tap()
    mp.locator("#start").tap()
    mp.wait_for_timeout(1650)
    expect(mp.locator("#keys")).to_be_focused()
    mp.keyboard.type(mp.locator("#remain").inner_text())
    expect(mp.locator("#next")).to_be_visible()
    page.evaluate("navigator.serviceWorker.ready.then(()=>true)")
    ctx.set_offline(True)
    page.reload()
    visible("#start")
    ctx.set_offline(False)
    assert not errors, errors
    print("PASS: four P1 labs, weekly challenge, ghost replay, pack/save transfers, portal, 3 complete runs and replays, input filters, visibility pause, exact expiry, daily, history, settings, mobile, offline, browser console")
    browser.close()
