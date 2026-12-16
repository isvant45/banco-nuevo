"""Verificación local del botón en Chromium con almacenamiento aislado."""
from pathlib import Path
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path='/usr/bin/chromium')
    p=b.new_page()
    p.set_default_timeout(5000)
    errors=[]
    p.on('pageerror',lambda err: errors.append(str(err)))
    html=Path('dist/index.html').read_text()
    p.route('**/*',lambda route:route.fulfill(content_type='text/html',body=html))
    p.goto('http://localhost/')
    def click(label):
        p.get_by_role('button',name=label,exact=True).first.click()
    click('Dios')
    click('Cerrar')
    assert not p.evaluate('!!s.dios')
    click('Dios')
    click('Confirmar')
    assert p.evaluate('s.dios&&s.plastic.accounts.length>0&&!s.plastic.queue.length&&reconciled()')
    p.select_option('#time','2')
    click('Avanzar')
    assert p.evaluate('s.t===1&&s.plastic.accounts.filter(x=>x.age).every(x=>x.lastSpend===round2(.7*x.limit)&&x.balance===0)&&reconciled()')
    p.reload()
    assert p.evaluate('s.dios&&s.t===1&&valid(s)')
    for width in (1280,390):
        p.set_viewport_size({'width':width,'height':860})
        for n in (0,3,18,33):
            p.evaluate('n=>openPage(n)',n)
            assert p.evaluate('document.documentElement.scrollWidth<=innerWidth+1'),(width,n)
    click('Dios · activo')
    click('Confirmar')
    p.reload()
    assert p.evaluate('s.dios===false&&valid(s)&&reconciled()')
    assert not errors,errors
    print('OK · cancelar, activar, cierre al 70 %, pago total, recarga, escritorio, móvil y desactivar')
    b.close()
