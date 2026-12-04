from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    browser=p.chromium.launch(channel='msedge',args=['--enable-unsafe-swiftshader'])
    for preview in (True,False):
        page=browser.new_page(viewport={'width':900,'height':650})
        errors=[]
        page.on('pageerror',lambda e:errors.append(str(e)))
        page.goto('http://127.0.0.1:8000/'+('' if preview else '?den_v1=1'),wait_until='domcontentloaded')
        page.locator('#play').click()
        page.locator('#offline').click()
        page.wait_for_function("window.debug3d?.hero && mode==='play'",timeout=60000)
        if preview:
            assert page.evaluate("debug3d.hero.isDenV2Prev && debug3d.hero.idleT.image.width===96 && debug3d.hero.idleT.image.height===256")
            assert page.evaluate("flies.filter(f=>f.state==='orbit').length===6")
            assert page.evaluate("launchFly();flies.some(f=>f.state==='out')")
            page.evaluate("recall()")
            page.wait_for_function("flies.every(f=>f.state==='orbit')",timeout=30000)
            page.keyboard.down('d')
            page.wait_for_timeout(500)
            page.keyboard.up('d')
            page.screenshot(path='.ai-team/staging/den24/game.png')
        else:
            assert page.evaluate("debug3d.hero.volumetric")
        assert not errors,errors
        print('OK',page.url,flush=True)
        page.close()

