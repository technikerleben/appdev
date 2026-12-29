"""End-to-end tests. Run with python tools/playtest.py [mobil]. CHROME overrides Playwright's browser."""

import os, sys, threading, functools
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[2]
OUT = Path(__file__).resolve().parent / "shots"
OUT.mkdir(exist_ok=True)


class Handler(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def test(browser, mobile, url):
    context = browser.new_context(
        viewport={"width": 844, "height": 390} if mobile else {"width": 1366, "height": 768},
        is_mobile=mobile,
        has_touch=mobile,
    )
    pg = context.new_page()
    pg.set_default_timeout(3700)
    errors = []
    voices = []
    pg.on("pageerror", lambda e: errors.append(str(e)))
    pg.on(
        "console", lambda msg: errors.append((msg.text, msg.location["url"])) if msg.type == "error" else None
    )
    pg.on("request", lambda r: voices.append(r.url) if "/stimmen/" in r.url else None)

    def shot(name):
        pg.wait_for_timeout(240)
        pg.screenshot(path=str(OUT / (("m_" if mobile else "") + name + ".png")))

    def state(expr):
        return pg.evaluate("window.__S." + expr)

    def click(selector):
        el = pg.locator(selector)
        if mobile:
            el.tap()
        else:
            el.click()

    def idle():
        for _ in range(150):
            if pg.locator("#say").is_visible():
                assert pg.evaluate(
                    "()=>!document.querySelector('#uhr').getClientRects().length || getComputedStyle(document.querySelector('#uhr')).visibility==='hidden'"
                )
                pg.mouse.click(410, 225)
            elif pg.locator(".picwrap").is_visible():
                click(".picTools button:last-child")
            elif not state("busy"):
                return
            else:
                pg.wait_for_timeout(55)
        raise AssertionError("Aktion hängt")

    def resume():
        pg.reload()
        pg.evaluate("document.body.classList.remove('debug')")
        click(".startbtn")
        pg.wait_for_selector("#say")
        idle()

    def item(name):
        click('[data-item="' + name + '"]')

    def hs(name):
        return '[data-hs="' + name + '"]:not(.silhouette)'

    def go(name):
        click('.exitbtn:has-text("' + name + '")')
        idle()

    def act(name, label="Nehmen"):
        click(hs(name))
        click('#menu button:has-text("' + label + '")')
        idle()

    def use(name, target):
        item(name)
        click(hs(target))
        idle()

    def look(name):
        item(name)
        click("#invActions [data-a=look]")
        pg.wait_for_selector(".picwrap")
        if pg.locator("#say").is_visible():
            pg.mouse.click(415, 240)
        pg.wait_for_timeout(200)

    try:
        pg.goto(url + "?debug")
        pg.evaluate("document.body.classList.remove('debug')")
        pg.wait_for_selector(".startbtn")
        shot("title")
        click(".settingsButton")
        shot("settings")
        click(".classic")
        assert not pg.locator(".settings input:checked").count()
        click(".defaults")
        assert not pg.locator("[name=discover]").is_checked()
        assert pg.locator("[name=longFireworks]").is_checked()
        click("[name=discover]")
        click("button[value=apply]")
        click(".startbtn")
        pg.wait_for_selector("#say", timeout=8000)
        shot("intro")
        idle()
        shot("start")
        assert pg.locator("#scene.discover").count() == 1
        click("#btnReview")
        idle()
        click(hs("metall"))
        click('#menu button:has-text("Öffnen")')
        pg.wait_for_selector("#say")
        pg.mouse.click(410, 225)
        click('.picTools button:has-text("Umdrehen")')
        pg.wait_for_selector(".backside .wish")
        shot("wish")
        idle()
        for n in ("lampe_hs", "fernglas_hs", "zettel_hs", "kalender_hs", "korken_hs"):
            act(n)
        act("regal", "Öffnen")
        assert len(state("inv")) == 6
        if mobile:
            pg.reload()
            click(".settingsButton")
            click(".classic")
            click("button[value=apply]")
            click(".startbtn")
            pg.wait_for_selector("#say")
            idle()
            assert len(state("inv")) == 6
            assert not pg.locator("#btnReview, #scene.discover").count()
            go("Nach draußen")
            assert not pg.locator(hs("nascher")).count()
            go("Zum Bauwagen")
            click(hs("steuerpult"))
            idle()
            assert pg.locator(".lamps i").count() == 5 and not pg.locator("[data-lamp]").count()
            click("#btnBack")
            idle()
        pg.reload()
        click(".settingsButton")
        click(".defaults")
        assert pg.locator("[name=pictures]").is_checked()
        click("button[value=apply]")
        assert pg.evaluate("JSON.parse(localStorage.getItem('wichtel-alarm-optionen-v1')).pictures")
        resume()
        assert len(state("inv")) == 6
        look("zettel")
        shot("note")
        idle()
        use("fernglas", "fenster")
        assert state("f.fernInfo")
        assert pg.locator(".schild").all_text_contents() == list("GENP")
        assert pg.locator(".hatTip").count() == 0
        assert pg.locator(hs("muetze")).count() == 1
        assert pg.locator("#scene .bg").get_attribute("data-name") == "bg_feld_fernglas_muetze"
        shot("rockets")
        look("zettel")
        click('.picTools button:has-text("Anheften")')
        shot("vergleich")
        click(".pin")
        if not mobile:
            click("#btnBack")
            idle()
            go("Nach draußen")
            act("spuren", "Ansehen")
            assert not state("f.pkGesehen")
            go("Zum Bauwagen")
            use("fernglas", "fenster")
        act("muetze", "Ansehen")
        assert state("f.pkGesehen") and not pg.locator(hs("muetze")).count()
        assert pg.locator("#scene .bg").get_attribute("data-name") == "bg_feld_fernglas"
        click("#btnBack")
        idle()
        go("Nach draußen")
        shot("wald")
        assert not pg.locator(hs("nascher")).count()
        assert not pg.locator(hs("wimmel_hs")).count()
        use("taschenlampe", "hoehle")
        shot("licht")
        assert not pg.locator(hs("nascher")).count()
        assert pg.locator(hs("wimmel_hs")).count() == 1
        act("wimmel_hs")
        assert state("inv").count("wimmelbild") == 1
        assert not pg.locator(hs("wimmel_hs")).count()
        for n in ("hut_hs", "konfetti_hs"):
            act(n)
        look("wimmelbild")
        click('[aria-label="Markieren"]')
        pg.mouse.click(400, 200)
        assert pg.locator(".zoomPaper i").count() == 1
        click('[aria-label="Markieren mit Kleeblatt"]')
        pg.mouse.click(490, 230)
        assert pg.locator(".zoomPaper i").count() == 2
        click("[aria-label=Vergrößern]")
        shot("mark")
        resume()
        look("wimmelbild")
        assert pg.locator(".zoomPaper i").count() == 2
        assert [m[2] for m in state("f.marks")] == [0, 1]
        idle()
        item("partyhut")
        click("#invActions [data-a=use]")
        idle()
        assert pg.locator("#stage.party").count() == 1
        if mobile:
            use("knallerbsen", "pk")
            assert state("inv").count("knallerbsen") == state("inv").count("schluessel") == 1
            resume()
            assert state("inv").count("knallerbsen") == state("inv").count("schluessel") == 1
            assert not pg.locator(hs("pk")).count()
        go("Zum Schuppen")
        shot("dark")
        use("taschenlampe", "kiste")
        shot("shed")
        for n in ("zange_hs", "wachs_hs", "luftschlange_hs"):
            act(n)
        for _ in range(2):
            last = state("f.wachsForm")
            item("wachsgiessen")
            click("#invActions [data-a=use]")
            pg.wait_for_selector(".wax")
            idle()
            assert state("f.wachsForm") != last
        item("korken")
        shot("inv")
        assert pg.evaluate(
            """()=>{const r=document.querySelector('#stage').getBoundingClientRect();return [...document.querySelectorAll('#invActions button,.exitbtn')].every(e=>{let b=e.getBoundingClientRect();return !b.width||b.left>=r.left&&b.right<=r.right})}"""
        )
        item("luftschlange")
        idle()
        assert "spielzeug" not in state("inv") and not state("f.katzeWeg")
        use("luftschlange", "kater")
        assert not state("f.katzeWeg") and not pg.locator(hs("sicherung_hs")).count()
        if mobile:
            use("knallerbsen", "kater")
            assert state("f.katzeWeg") and state("inv").count("knallerbsen") == 1
            resume()
        else:
            item("knallerbsen")
            click(hs("kiste"))
            pg.wait_for_selector(".sprite.run")
            resume()
            assert "knallerbsen" in state("inv") and not state("f.katzeWeg")
            use("knallerbsen", "kiste")
        assert state("f.katzeWeg") and state("inv").count("knallerbsen") == 1
        act("sicherung_hs")
        go("Zum Wald")
        if not mobile:
            click(hs("pk"))
            click('#menu button:has-text("Knallerbsen geben")')
            idle()
        assert state("inv").count("schluessel") == state("inv").count("knallerbsen") == 1
        go("Zum Bauwagen")
        use("zange", "heizung")
        assert "polaroid" in state("inv")
        click(hs("steuerpult"))
        idle()
        shot("panel")
        click("[data-lamp=sicherung]")
        idle()
        assert state("hint.sicherung") == 1
        click("#btnReview")
        click(".replay .switches button")
        pg.wait_for_selector("#say")
        idle()
        assert state("hint.sicherung") == 1
        click("#btnHint")
        idle()
        click("#btnHint")
        pg.wait_for_selector("#say")
        pg.mouse.click(415, 240)
        click('#choices button:has-text("Noch selbst")')
        idle()
        use("sicherung", "fach")
        use("schluessel", "schloss")
        assert state("inv").count("knallerbsen") == 1 and "schluessel" not in state("inv")
        look("wimmelbild")
        click('.picTools button:has-text("Anheften")')
        assert pg.locator(".pin.wimmelbild i").count() == 2
        look("polaroid")
        click('.picTools button:has-text("Anheften")')
        idle()
        shot("pin")
        for i in [0, 1, 2, 2]:
            click(".lever >> nth=" + str(i))
            idle()
        if mobile:
            click(".letterkey >> nth=1")
            shot("pad")
        assert pg.locator(".letterkey").all_text_contents() == ["?"] * 4
        for i in range(4):
            click(".letterkey >> nth=" + str(i))
            idle()
        assert state("f.eingabe") == "AAAA"
        pg.wait_for_selector('#say:has-text("noch nicht")', timeout=6000)
        idle()
        for i, n in enumerate([4, 1, 3, 2]):
            for _ in range(n):
                click(".letterkey >> nth=" + str(i))
                idle()
            shot("letters" + str(i))
        assert state("f.ok_buchstaben")
        for i, n in enumerate([3, 5, 2, 4]):
            for _ in range(n):
                click(".codebtn >> nth=" + str(i))
                idle()
        assert state("f.bereit")
        shot("ready")
        if not mobile:
            click(hs("knopf"))
            pg.wait_for_selector("#say")
            pg.mouse.click(415, 240)
            pg.wait_for_selector(".countnum")
            resume()
            assert state("f.bereit") and pg.inner_text("#uhr") == "23:58"
        click(hs("knopf"))
        pg.wait_for_selector("#say")
        pg.mouse.click(415, 240)
        pg.wait_for_selector(".team")
        pg.wait_for_selector(".countnum")
        shot("team")
        pg.wait_for_selector(".cue", timeout=13000)
        shot("counted")
        assert pg.inner_text("#uhr") == "23:59:59"
        click(hs("knopf"))
        pg.wait_for_selector("video, .fwcanvas", timeout=11000)
        if pg.locator("video").count():
            pg.wait_for_function("document.querySelector('video')?.currentTime > 1", timeout=9000)
            clip = pg.locator("video")
            assert clip.get_attribute("src").endswith("Feuerwerk-2027.mp4")
            assert abs(clip.evaluate("v => v.duration") - 24) < .1 and clip.evaluate("v => v.muted")
            pg.wait_for_function("document.querySelector('video')?.currentTime > 11", timeout=16000)
            shot("symbols")
        pg.wait_for_selector(".endbtn", timeout=41000)
        shot("end")
        assert pg.locator(".friends .endcard.on").is_visible()
        assert {"zahl_10_funki.mp3", "zahl_9_pk.mp3", "zahl_1_funki.mp3", "zahl_1_pk.mp3"} <= {url.rsplit("/", 1)[-1] for url in voices}
        assert pg.evaluate("localStorage.getItem('wichtel-alarm-spielstand-v2')===null")
        loaded = {url.rsplit("/", 1)[-1] for url in voices}
        assert {"intro_1.mp3", "kater_weg.mp3", "pk_3.mp3", "tipp_frage.mp3", "finale.mp3"} <= loaded, loaded
        assert not errors, errors
        print("OK", mobile, pg.inner_text(".endcard"))
    except Exception:
        shot("error")
        print("ERROR", errors, pg.locator("body").inner_text(), pg.evaluate("window.__S"))
        raise
    finally:
        context.close()


if __name__ == "__main__":
    with ThreadingHTTPServer(
        ("127.0.0.1", 0), functools.partial(Handler, directory=str(ROOT))
    ) as server, sync_playwright() as pw:
        threading.Thread(target=server.serve_forever, daemon=True).start()
        b = pw.chromium.launch(
            executable_path=os.getenv("CHROME"),
            args=["--autoplay-policy=no-user-gesture-required", "--disable-gpu"],
        )
        try:
            test(b, "mobil" in sys.argv, "http://127.0.0.1:%s/silvester/" % server.server_port)
        finally:
            b.close()
            server.shutdown()
