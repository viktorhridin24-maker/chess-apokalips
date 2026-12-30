# Прогон расширения в настоящем Chromium на макете: python3 test/run.py [папка для снимков]
import sys, tempfile, pathlib
from playwright.sync_api import sync_playwright
root = pathlib.Path(__file__).resolve().parent.parent
out = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else tempfile.mkdtemp()); out.mkdir(exist_ok=True, parents=True)
html = (root / 'test/fixture.html').read_text()
ok = True
def check(name, v):
    global ok; ok &= bool(v); print('ok  ' if v else 'FAIL', name)
with sync_playwright() as p:
    c = p.chromium.launch_persistent_context(tempfile.mkdtemp(), channel='chromium', headless=True, viewport={'width': 1280, 'height': 800},
        args=[f'--disable-extensions-except={root}', f'--load-extension={root}'])
    c.route('**/*', lambda r: r.fulfill(body=html, content_type='text/html; charset=utf-8') if 'www.chess.com' in r.request.url else r.continue_())
    pg = c.new_page(); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' else None)
    pg.goto('https://www.chess.com/play/online'); pg.wait_for_selector('#chess-apokalips', state='attached'); pg.wait_for_timeout(900)
    snap = lambda n: pg.screenshot(path=str(out / f'{n}.png'))
    J = lambda s: pg.evaluate("s=>{const r=document.querySelector('#chess-apokalips').shadowRoot;return eval(s)}", s)
    kills = lambda: J("r.querySelectorAll('.kill').length")
    bg = lambda q: pg.evaluate("q=>getComputedStyle(document.querySelector(q)).backgroundImage", q)
    check('раскраска моих белых', 'svg' in bg('.piece.wn')); check('чужие фигуры нетронуты', bg('.piece.bn') == 'none'); check('кот на месте', J("r.querySelectorAll('.cat').length") == 1)
    snap('1-start')
    pg.evaluate("setup(true)"); pg.wait_for_timeout(300)
    check('при игре чёрными красятся чёрные', 'svg' in bg('.piece.bn') and bg('.piece.wn') == 'none'); snap('1b-black')
    pg.evaluate("setup(false)"); pg.wait_for_timeout(200)
    def mv(*a): pg.evaluate("a=>move(...a)", list(a)); pg.wait_for_timeout(330)
    mv('52', '54'); mv('47', '45'); check('тихие ходы без взятий', kills() == 0)
    mv('54', '45'); check('взятие замечено', kills() == 1); check('взял я', J("!!r.querySelector('.kill.me')"))
    mv('48', '45'); check('взял соперник', J("!!r.querySelector('.kill.foe')"))
    mv('21', '33'); mv('87', '86')
    pg.evaluate("move('33','45')"); pg.wait_for_timeout(230); snap('2-queen'); pg.wait_for_timeout(700); snap('2b-horde')
    check('взятие ферзя, коты набежали', J("r.querySelectorAll('.cat').length") > 1)
    mv('72', '74'); mv('86', '85'); mv('74', '75'); mv('67', '65'); n = kills(); mv('75', '66', '65'); check('взятие на проходе', kills() == n + 1)
    mv('28', '36'); mv('45', '36'); mv('27', '36')
    for i in range(130, 28, -1):
        if i % 10 in (0, 5) or i < 45: pg.evaluate("t=>document.querySelector('#my').textContent=t", f'0:{i/10:04.1f}'); pg.wait_for_timeout(130)
    check('отсчёт включён', J("r.querySelector('#root').classList.contains('doom')")); snap('3-fire')
    pg.evaluate("over('White Won by checkmate')"); pg.wait_for_timeout(700); check('победа', J("r.querySelector('#verdict').className") == 'show win'); check('пожар потушен', not J("r.querySelector('#root').classList.contains('doom')")); snap('4-win')
    pg.wait_for_timeout(3600); check('сундук явился', J("r.querySelector('#chest').classList.contains('show')")); snap('5-chest')
    J("r.querySelector('.go').click()"); pg.wait_for_timeout(1500); snap('6-reel'); pg.wait_for_timeout(5000); snap('7-prize')
    check('добыча показана', J("!!r.querySelector('.prize')")); J("r.querySelector('.go').click()"); pg.wait_for_timeout(300); check('сундук закрыт', not J("r.querySelector('#chest').classList.contains('show')"))
    pg.evaluate("document.querySelector('.game-over-modal-shell-container').remove();setup(false)"); pg.wait_for_timeout(300)
    J("r.querySelector('[data-do=piano]').click()"); pg.keyboard.press('q'); J("r.querySelector('[data-do=note]').click()"); pg.wait_for_timeout(100); pg.keyboard.type('ну всё, конец'); snap('8-toys')
    check('надпись набрана', J("r.querySelector('.note span').textContent") == 'ну всё, конец'); pg.keyboard.press('Escape')
    b = J("(()=>{const q=r.querySelector('.cat').getBoundingClientRect();return [q.x+50,q.y+60]})()"); pg.mouse.move(*b); pg.mouse.down(); pg.mouse.move(b[0] + 90, b[1] - 260, steps=8); snap('9-drag'); pg.mouse.up(); pg.wait_for_timeout(5500)
    d = J("(()=>{const q=r.querySelector('.cat').getBoundingClientRect();return [q.x+50,q.y+60]})()"); check('кот вернулся', abs(d[0]-b[0]) < 12 and abs(d[1]-b[1]) < 12)
    check('доска кликабельна', pg.evaluate("!!document.elementFromPoint(300,300).closest('wc-chess-board')"))
    # проигрыш: ферзя забрали — пробоина
    mv('52','54'); mv('57','55'); mv('41','85'); mv('87','86'); mv('12','13'); pg.evaluate("move('86','75')"); pg.wait_for_timeout(200)
    pg.evaluate("setup(false)"); pg.wait_for_timeout(200); mv('41','45'); pg.evaluate("move('47','45')"); pg.wait_for_timeout(900); snap('10-hole')
    check('без ошибок', not errs); print(errs[:5])
    # всплывающее окно
    q = c.new_page(); q.goto('chrome://extensions'); i = q.evaluate("document.querySelector('extensions-manager').shadowRoot.querySelector('extensions-item-list').shadowRoot.querySelector('extensions-item').id")
    q.set_viewport_size({'width': 360, 'height': 640}); q.goto(f'chrome-extension://{i}/popup/popup.html'); q.wait_for_timeout(300); check('окно: шесть фигур', q.locator('#slots button').count() == 6); q.locator('#slots button').nth(1).click(); q.screenshot(path=str(out / '11-popup.png'))
    q.locator('[data-k=cat]').uncheck(); pg.wait_for_timeout(300); check('кота можно выключить', J("r.querySelectorAll('.cat').length") == 0)
    c.close()
sys.exit(0 if ok else 1)
