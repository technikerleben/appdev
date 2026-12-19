# Automatischer Durchlauf des ganzen Spiels (Playwright + Chrome).
# Aufruf: python3 tools/playtest.py [mobil]   (Screenshots landen in tools/shots/)
# Der Server läuft im Repo-Wurzelordner, weil das Spiel unter /silvester/ erwartet wird.
import asyncio, subprocess, time, sys, os
HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ROOT = os.path.dirname(HERE)
OUT = os.path.join(HERE, 'tools', 'shots'); os.makedirs(OUT, exist_ok=True)
CHROME = os.environ.get('CHROME', '/usr/bin/google-chrome')
MOBIL = 'mobil' in sys.argv
from playwright.async_api import async_playwright
srv = subprocess.Popen([sys.executable, '-m', 'http.server', '8765'], cwd=ROOT, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
time.sleep(1)

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path=CHROME, args=['--autoplay-policy=no-user-gesture-required'])
        if MOBIL:
            ctx = await b.new_context(viewport={'width': 844, 'height': 390}, device_scale_factor=3, is_mobile=True, has_touch=True)
        else:
            ctx = await b.new_context(viewport={'width': 1672, 'height': 941})
        pg = await ctx.new_page()
        logs = []
        pg.on('console', lambda m: logs.append(f'{m.type}: {m.text}') if m.type in ('error', 'warning') else None)
        pg.on('pageerror', lambda e: logs.append(f'PAGEERROR: {e}'))
        await pg.add_init_script('delete window.speechSynthesis; localStorage.clear()')
        await pg.goto('http://localhost:8765/silvester/?debug')
        await pg.wait_for_timeout(1500)
        pre = 'm_' if MOBIL else ''
        shot = lambda n: pg.screenshot(path=f'{OUT}/{pre}{n}.png')

        # Bühnenkoordinaten -> Bildschirm
        async def pos(x, y):
            r = await pg.evaluate("(() => { const r = document.querySelector('#stage').getBoundingClientRect(); return [r.left, r.top, r.width/1672]; })()")
            return r[0] + x * r[2], r[1] + y * r[2]
        async def tap(x, y):
            sx, sy = await pos(x, y); await pg.mouse.click(sx, sy)
        texts = []
        async def skip():
            for _ in range(80):
                st = await pg.evaluate("({say: getComputedStyle(document.querySelector('#say')).display!=='none', pic: !!document.querySelector('.picwrap'), ch: getComputedStyle(document.querySelector('#choices')).display!=='none', busy: window.__S.busy, talking: window.__S.talking})")
                if st['say']:
                    await tap(1500, 600); await pg.wait_for_timeout(250)
                elif st['pic'] and not st['talking']:
                    await pg.click('.picwrap'); await pg.wait_for_timeout(250)
                elif st['ch'] or not st['busy']:
                    await pg.wait_for_timeout(200)
                    st2 = await pg.evaluate("window.__S.busy || window.__S.talking")
                    if not st2 or st['ch']: return
                else:
                    await pg.wait_for_timeout(200)
        async def say_text():
            return await pg.evaluate("document.querySelector('#say .txt span').textContent")
        async def act(x, y, verb=None):
            await tap(x, y); await pg.wait_for_timeout(250)
            if verb:
                await pg.click(f'#menu button:has-text("{verb}")')
            await pg.wait_for_timeout(350)
            texts.append(await say_text())
            await skip()
        async def item(name, action=None):
            await pg.click(f'#invItems .item[title="{name}"]'); await pg.wait_for_timeout(200)
            if action:
                await pg.click(f'#invActions button:has-text("{action}")'); await pg.wait_for_timeout(400)
                texts.append(await say_text()); await skip()
        async def exitbtn(label):
            await pg.click(f'.exitbtn:has-text("{label}")'); await pg.wait_for_timeout(500); await skip()
        async def scene():
            return await pg.evaluate('window.__S.scene')

        await shot('01_titel')
        await pg.click('.startbtn')
        await pg.wait_for_timeout(4500)
        await skip()
        await shot('02_bauwagen')
        # Bauwagen: Gegenstände einsammeln
        await act(1330, 525, 'Nehmen')    # Taschenlampe
        await act(1500, 525, 'Nehmen')    # Fernglas
        await act(268, 420, 'Nehmen')     # Zettel
        await act(1095, 182, 'Nehmen')    # Korken
        await act(85, 560, 'Nehmen')      # Kalender
        await act(880, 170, 'Nehmen')     # Knallerbsen aus der Kiste im Regal
        await act(272, 538, 'Nehmen')     # Foto: Ofen zu heiß
        await shot('02b_bauwagen_leer')
        await item('Raketen-Zettel', 'Ansehen')
        await item('Kalender 2026', 'Benutzen')
        # Pult: Buchstaben
        await act(780, 420); await pg.wait_for_timeout(400); await skip()
        assert await scene() == 'pult', await scene()
        await shot('03_pult')
        for i in [3, 2, 0, 1]:   # P E N G
            await tap([234, 294, 354, 415][i], 686); await pg.wait_for_timeout(300)
        await skip()
        await pg.click('#btnBack'); await pg.wait_for_timeout(500)
        # Fernglas
        await item('Fernglas'); await act(1400, 250)
        assert await scene() == 'fernglas', await scene()
        await skip(); await shot('04_fernglas')
        await act(1478, 470, 'Ansehen')   # Mütze -> Wichtel gesehen
        await shot('04b_fernglas_ohne_muetze')
        await pg.click('#btnBack'); await pg.wait_for_timeout(500)
        # Wald
        await act(80, 300); await pg.wait_for_timeout(400); await skip()
        assert await scene() == 'lager', await scene()
        await shot('05_lager')
        await act(1035, 535, 'Nehmen'); await act(1160, 560, 'Nehmen')
        await item('Taschenlampe'); await act(470, 420)
        await act(470, 545, 'Nehmen')     # Wimmelbild
        await item('Glücksbringer-Bild', 'Ansehen')
        await act(735, 650, 'Reden')
        await pg.click('#choices button:has-text("Wer bist")'); await pg.wait_for_timeout(300); await skip()
        await pg.click('#choices button:has-text("Tschüss")'); await pg.wait_for_timeout(300); await skip()
        await item('Knallerbsen'); await act(735, 650)   # Tausch
        await shot('06_lager_nach_tausch')
        await item('Partyhut', 'Benutzen')
        # Schuppen
        await exitbtn('Zum Schuppen')
        assert await scene() == 'schuppen', await scene()
        await shot('07_schuppen_dunkel')
        await act(900, 600, 'Nehmen')     # zu dunkel
        await item('Taschenlampe', 'Benutzen')
        await shot('07b_schuppen_schalter')
        await act(716, 450, 'Benutzen')   # Lichtschalter
        await shot('08_schuppen_hell')
        await act(340, 500, 'Nehmen'); await act(130, 495, 'Nehmen')
        await act(1214, 480, 'Nehmen')   # Kaminzange
        await item('Wachsgieß-Set', 'Benutzen')
        await act(937, 400, 'Ansehen')
        await item('Knallerbsen'); await act(937, 400)
        await pg.wait_for_timeout(300)
        await act(937, 430, 'Nehmen')     # Sicherung
        # zurück zum Bauwagen
        await exitbtn('Zum Wald'); await exitbtn('Zum Bauwagen')
        assert await scene() == 'bauwagen', await scene()
        await item('Luftschlange'); await act(272, 538)   # verbrennt
        await item('Kaminzange'); await act(272, 538)
        # Pult
        await act(780, 420); await pg.wait_for_timeout(400); await skip()
        await item('Sicherung'); await act(393, 440)
        await item('Zündschlüssel'); await act(1204, 430)
        for x, n in ((697, 1), (856, 1), (1016, 2)):   # Start Mitte/oben/unten -> oben/unten/oben
            for _ in range(n):
                await tap(x, 380); await pg.wait_for_timeout(400)
        await skip()
        for i, n in enumerate([3, 5, 2, 4]):
            for _ in range(n):
                await tap([635, 781, 931, 1082][i], 713); await pg.wait_for_timeout(120)
        await pg.wait_for_timeout(500); await skip()
        await shot('09_pult_fertig')
        st = await pg.evaluate('window.__S.f')
        print('Rätsel:', {k: v for k, v in st.items() if k.startswith('ok_') or k == 'bereit'})
        await tap(1393, 640); await pg.wait_for_timeout(250); await pg.click('#menu button:has-text("Benutzen")')
        await pg.wait_for_timeout(2500); await shot('10_countdown'); await skip()
        await tap(1393, 640); await pg.wait_for_timeout(250); await pg.click('#menu button:has-text("Benutzen")')
        await pg.wait_for_timeout(9000); await shot('11_feuerwerk')
        await pg.wait_for_timeout(9500); await skip(); await pg.wait_for_timeout(1500)
        await shot('12_ende')
        print('Ende erreicht:', await pg.evaluate("!!document.querySelector('.endcard.on')"))
        print('\n'.join(t for t in texts if t))
        print('LOGS:', *logs, sep='\n')
        await b.close()

try:
    asyncio.run(main())
finally:
    srv.terminate()
