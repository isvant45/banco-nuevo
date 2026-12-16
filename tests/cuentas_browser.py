"""Prueba de la pantalla de cuentas sobre una copia temporal de la entrega."""
from pathlib import Path
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path='/usr/bin/chromium')
    page=browser.new_page(viewport={'width':1440,'height':1200})
    page.set_default_timeout(6000)
    html=Path("dist/index.html").read_text()
    page.route('**/*',lambda route:route.fulfill(content_type='text/html',body=html))
    page.goto('http://localhost/')
    ev=page.evaluate
    ev("""for(let i=0;i<360;i++){
        const client=enroll({name:'Cliente '+i,income:50000,expenses:5000,division:i%5});
        modelAccount(client.id,i<100?10:8,100000+i);
    }openPage(4)""")
    def bars():return page.locator('.depositBar strong').all_text_contents()
    assert bars()==['100','260'],bars()
    total=ev("totalDeposits()")
    page.locator('.depositBar').first.click()
    assert '100 de 360' in page.locator('#app').inner_text()
    page.locator("button[onclick^='ownerSheet']").first.click()
    page.get_by_role('button',name='Cambiar categoría').click()
    ev("var selectModel=document.getElementById('op_product');selectModel.selectedIndex=[...selectModel.options].findIndex(o=>o.text.startsWith('Élite'))")
    page.get_by_role('button',name='Confirmar',exact=True).click()
    page.get_by_role('button',name='Cerrar',exact=True).click()
    page.reload()
    ev('openPage(4)')
    assert sorted(bars())==['261','99'],bars()
    assert ev('totalDeposits()')==total
    assert ev("accountStats().main===360&&valid(s)&&reconciled()")
    page.select_option('#viewgroup','1')
    assert bars()==['72']*5
    page.select_option('#viewmetric','1')
    assert all('HNL' in x for x in bars())
    page.select_option('#viewunit','2')
    assert bars()==[]
    print('100 + 260 → 99 + 261. Total intacto', total, '· filtro 100 de 360 · 5 divisiones de 72 · HNL y USD OK')
    browser.close()
