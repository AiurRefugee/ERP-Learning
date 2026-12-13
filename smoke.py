from pathlib import Path
import sys,shutil
from playwright.sync_api import sync_playwright,expect
url=sys.argv[1] if len(sys.argv)>1 else Path('output/index.html').resolve().as_uri()
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=shutil.which('google-chrome') or None)
    for w in (1440,390):
        tab=browser.new_page(viewport=dict(width=w,height=870))
        tab.set_default_timeout(6000)
        errors=[]
        tab.on('pageerror',lambda e:errors.append(str(e)))
        if url.startswith('file:'):tab.context.set_offline(True)
        tab.goto(url)
        L=tab.locator
        def go(h):
            if w<960:L('header button').first.click()
            L('nav a[href="#'+h+'"]').first.click()
            expect(L('#where')).to_contain_text(h[1] if h!='map' else '全书')
        def lab(name):return tab.frame_locator('#'+name+' iframe')
        def width():
            assert tab.evaluate('document.documentElement.scrollWidth<=innerWidth')
            for f in tab.frames[1:]:
                assert f.evaluate('document.documentElement.scrollWidth<=innerWidth'),f.url
        expect(L('h1')).to_have_text('初识 ERP')
        lab('wheel').locator('#f').press('Home')
        expect(lab('wheel').locator('#view')).to_contain_text('能装 50')
        L('#s1-1 .tools button').first.click()
        L('#s1-1 .tools button').nth(1).click()
        L('#note').fill('复核配套数量')
        L('#store').click()
        tab.keyboard.press('Escape')
        expect(L('#s1-1 .notes')).to_contain_text('复核配套数量')
        L('#q_spoke button').nth(0).click()
        L('#q_spoke button').nth(1).click()
        expect(L('#status')).to_contain_text('答对 1')
        tab.reload()
        expect(L('#status')).to_contain_text('答对 1')
        width()
        go('c2')
        m=lab('net')
        m.locator('#due').select_option('5')
        expect(m.locator('#view')).to_contain_text('第 0 周')
        m.locator('#reset').click()
        expect(m.locator('#view')).to_contain_text('第 2 周下达')
        width()
        go('c3')
        lab('returns').locator('#year').select_option('2')
        expect(lab('returns').locator('strong')).to_contain_text('31.25')
        width()
        go('c4')
        lab('tree').locator('#flip').click()
        expect(lab('tree').locator('#view')).to_contain_text('向上查')
        lab('route').locator('#wait').press('Home')
        expect(lab('route').locator('strong')).to_contain_text('4 天')
        width()
        go('map')
        L('[data-node="m"]').click()
        L('#graphInfo a').first.click()
        expect(L('h1')).to_contain_text('管理需求')
        assert not errors, errors
        print('Smoke checks OK',w)
        tab.close()
    browser.close()
