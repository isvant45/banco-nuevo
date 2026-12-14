"""Verificación independiente en Chromium. Solo sirve el HTML portátil."""
import os
import gzip
import json
import shutil
import threading
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from tempfile import TemporaryDirectory

from playwright.sync_api import sync_playwright


def verify(pw, url):
    b=pw.chromium.launch(executable_path='/usr/bin/chromium')
    p=b.new_page()
    p.set_default_timeout(5000)
    errors=[]
    p.on("pageerror",lambda e:errors.append(str(e)))
    p.on("dialog",lambda d:d.accept())
    p.goto(url)
    for width in (1280,390):
        p.set_viewport_size({'width':width,'height':840})
        for i in range(p.evaluate("screens.length")):
            p.evaluate("i=>openPage(i)",i)
            assert p.evaluate("""[...document.querySelectorAll('[onclick]')].every(b=>{
                const code=b.getAttribute('onclick');
                new Function(code);
                return !code.startsWith('dispatchValley(')||typeof workflows[code.split("'")[1]]==='function';
            })"""),i
            assert p.locator('h1').inner_text()
            assert p.evaluate('document.documentElement.scrollWidth<=innerWidth+1'), (width,i)
    print("navigation",errors)
    def go(i):p.evaluate("i=>openPage(i)",i)
    def click(name):p.get_by_role('button',name=name,exact=True).first.click()
    go(26)
    click("Calcular")
    assert p.locator("#formulaResults tbody tr").count()==7
    go(22)
    p.fill('#borrower','Julia')
    click('Ver cronograma')
    assert p.locator('dialog tbody tr').count()==24
    click('Cerrar')
    click('Desembolsar')
    assert p.evaluate('s.loans.at(-1).managed')
    click('Gestionar')
    p.fill('#adjust','1000')
    click('Confirmar')
    assert p.evaluate('s.loans.at(-1).amount')==19000
    go(25)
    p.fill('#cover','12000')
    click('Emitir póliza')
    assert p.evaluate('s.loans.at(-1).policy.coverage')==12000
    p.fill('#advisers','3')
    click('Guardar estrategia')
    assert p.evaluate('s.desk.advisers')==3
    go(4)
    for i in range(2):
        p.evaluate("openDeposit(0)")
        p.fill('#firstDeposit','10000')
        click('Confirmar apertura')
    go(21)
    p.select_option('#rail','1')
    click('Liquidar')
    assert p.evaluate('s.desk.operations[0].fee')==2
    click('Comprar USD')
    assert p.evaluate('s.desk.usd')==100
    go(23)
    p.select_option('#scenario','1')
    click('Aplicar desde el próximo cierre')
    go(24)
    click('Guardar')
    click('1 mes')
    assert p.evaluate('s.t')==1
    click('Restaurar')
    assert p.evaluate('s.t')==0
    go(24)
    with p.expect_download() as d:click('Exportar comprimida')
    path=d.value.path()
    assert json.load(gzip.open(path))['desk']['usd']==100
    click('1 mes')
    p.locator('#upload').set_input_files({'name':'valle.json.gz','mimeType':'application/gzip','buffer':path.read_bytes()})
    p.wait_for_function("s.t===0")
    go(24)
    click("Reanudar")
    p.wait_for_function("s.day>1")
    click("Pausar")
    go(20)
    print('book',p.evaluate('s.book.bal.error'),p.locator('#books').inner_text()[:80])
    with p.expect_download() as d:click("Exportar diario CSV")
    assert 'Compra de USD' in d.value.path().read_text()
    assert p.evaluate('!s.book.bal.error')
    go(24)
    click('Fundar otra entidad')
    p.fill('#newName','Valle Norte')
    p.fill('#newCEO','Elisa')
    click('Respaldar y fundar')
    assert p.evaluate('s.name')=='Valle Norte'
    p.reload()
    assert p.evaluate('s.name')=='Valle Norte'
    p.set_viewport_size({'width':1366,'height':900})
    def submit(title, fields=None):
        click(title)
        for k,v in (fields or {}).items():
            loc=p.locator('#op_'+k)
            if loc.evaluate("e=>e.tagName")=='SELECT':loc.select_option(str(v))
            else:loc.fill(str(v))
        click("Confirmar")
        assert not p.locator('dialog[open] #error').count(),(title,p.locator('dialog #error').inner_text(),errors)
        assert not errors,errors
    go(29)
    submit("Registrar cliente",{"name":"Elena"})
    submit("Cuenta",{"balance":50000})
    submit("Cuenta",{"balance":20000})
    submit("Solicitud",{"method":1,"term":12})
    click("Cerrar")
    go(33)
    click("Resolver")
    click("Confirmar")
    assert "Verificá" in p.locator('dialog #error').inner_text()
    assert p.evaluate("hub().queue[0].state==='Pendiente'")
    p.select_option('#op_document','1')
    click("Confirmar")
    assert p.evaluate("hub().queue[0].state==='Autorizada'")
    # El reintento tiene que apuntar al expediente restaurado.
    click("Desembolsar")
    click("Confirmar")
    go(37)
    click("Plan")
    assert p.locator('dialog tbody tr').count()>=12
    click("Cerrar")
    go(35)
    click("Nueva orden")
    p.fill("#op_amount","90000")
    assert p.locator("#corePreview").get_attribute("data-error")=="true"
    assert p.get_by_role("button",name="Confirmar",exact=True).first.is_disabled()
    click("Usar máximo disponible")
    assert "Disponible tras reservar" in p.locator("#corePreview").inner_text()
    click("Cerrar")
    submit("Nueva orden",{"b":2,"amount":2500,"delay":1})
    go(34)
    submit("Negociar",{"days":7,"face":15000})
    go(36)
    submit("Comprar o vender",{"currency":2})
    go(38)
    submit("Afiliar comercio",{"name":"Farmacia Valle"})
    submit("Emitir débito")
    submit("Operar",{"v":50})
    submit("Emitir a cliente",{"limit":10000})
    p.get_by_role("button",name="Operar",exact=True).last.click()
    p.select_option("#op_op","1")
    p.fill("#op_v","10000.01")
    assert p.get_by_role("button",name="Confirmar operación").is_disabled()
    click("Usar máximo disponible")
    assert p.locator("#op_v").input_value()=="10000"
    p.fill("#op_v","250")
    click("Confirmar operación")
    assert p.evaluate("cardCapacity(s.plastic.accounts[0])===9750")

    go(40)
    submit("Instalar")
    submit("Lanzar campaña")
    submit("Invertir")
    go(41)
    submit("Constituir filial",{"name":"Valle Digital"})
    submit("Fideicomiso",{"owner":"Consorcio"})
    submit("Emitir póliza",{"name":"Luz","payer":"Luz","to":"Rosa"})
    go(42)
    submit("Crear regla")
    submit("Configurar autonomía",{"r2":1,"r3":1,"budget":700})
    submit("Ejecutar Mercadeo · CMO")
    assert "Propuesta" in p.locator("main").inner_text()
    p.reload()
    assert p.evaluate("coreDesk().budget===700&&coreDesk().enabled.includes(2)")
    print("Vistas previas, autorización de tarjeta y responsables OK")
    go(24)
    click('1 mes')
    assert p.evaluate("valid(s)&&!s.book.bal.error")
    assert p.evaluate("hub().orders[0].state==='Liquidada'")
    assert p.evaluate("hub().decisions.length>0&&hub().merchants[0].sales>0")
    p.reload()
    assert p.evaluate("hub().subs.length===1&&s.name==='Valle Norte'")
    go(44)
    click('Simular pérdidas')
    p.wait_for_selector('#distribution tbody td')
    assert 'NaN' not in p.locator('#distribution').inner_text()
    with p.expect_download() as d:click('PNG')
    assert d.value.path().read_bytes().startswith(b'\x89PNG')
    click("Cambiar tema")
    assert p.evaluate("document.body.classList.contains('night')")
    go(29)
    p.locator("main .tools summary").first.click()
    p.get_by_placeholder("Buscar",exact=True).first.fill("Elena")
    with p.expect_download() as d:click('Excel')
    assert 'Elena' in d.value.path().read_text()
    go(24)
    submit("Configurar pausas",{"p3":1})
    click("24 meses")
    p.wait_for_function("hub().run?.stop===pauseLabels[3]")
    assert p.evaluate("timer===null&&valid(s)&&!s.book.bal.error")
    # Repetir la cadena de oro en un banco independiente y con datos ficticios.
    click("Fundar otra entidad")
    p.fill('#newName','Banco de prueba')
    p.fill('#newCEO','Directora')
    click('Respaldar y fundar')
    go(29)
    submit("Registrar cliente",{"name":"Prueba interna"})
    submit("Cuenta",{"balance":100000})
    submit("Solicitud",{"rate":12,"destination":1,"term":24,"amount":20000})
    click("Cerrar")
    go(33)
    submit("Resolver",{"document":1})
    submit("Desembolsar")
    assert p.evaluate("s.retail.accounts[0].balance===120000")
    go(35)
    submit("Nueva orden",{"b":0,"kind":24,"amount":1000,"delay":0})
    assert p.evaluate("s.book.bal.settling===-100000")
    p.reload()
    go(24)
    click("7 días")
    go(35)
    assert p.evaluate("hub().orders[0].state==='En procesamiento'")
    submit("Respuesta de red",{"receipt":"SIM-1"})
    money=p.evaluate("s.cash")
    go(37)
    submit("Pagar cuota")
    assert p.evaluate("s.loans[0].amount===19258.53&&s.book.rows[0].lines.interest===-20000")
    assert p.evaluate("s.cash")==money
    go(24)
    with p.expect_download() as d:click("Copia completa con historial")
    data=d.value.path().read_bytes()
    original=json.loads(data)["payload"]
    assert len(original["records"])>0
    click("1 mes")
    p.locator("#upload").set_input_files({"name":"Valle-completa.json","mimeType":"application/json","buffer":data})
    p.wait_for_function("s.t===0&&s.loans[0].amount===19258.53")
    p.reload()
    assert p.evaluate("valid(s)&&reconciled()&&s.t===0&&s.loans[0].amount===19258.53")
    go(24)
    with p.expect_download() as d:click("Copia completa con historial")
    restored=json.loads(d.value.path().read_bytes())["payload"]
    assert restored["state"]["valle"].pop("origin")!=original["state"]["valle"].pop("origin")
    assert restored==original
    go(35)
    submit("Solicitar devolución")
    assert p.evaluate("s.cash")==money
    submit("Respuesta de red",{"receipt":"SIM-2"})
    assert p.evaluate("s.cash")==money+1000
    assert p.evaluate("valid(s)&&reconciled()")
    assert not errors,errors
    print("OK")
    b.close()


if __name__ == "__main__":
    if os.getenv("VALLE_OFFLINE"):
        with sync_playwright() as playwright:
            verify(playwright,Path(os.environ["VALLE_HTML"]).resolve().as_uri())
        raise SystemExit()
    with TemporaryDirectory() as folder, sync_playwright() as playwright:
        shutil.copy(os.getenv("VALLE_HTML",Path(__file__).resolve().parents[1]/"banca-del-valle"/"index.html"), Path(folder)/"index.html")
        handler = partial(SimpleHTTPRequestHandler, directory=folder)
        with ThreadingHTTPServer(("127.0.0.1", 0), handler) as server:
            threading.Thread(target=server.serve_forever, daemon=True).start()
            try:
                verify(playwright, f"http://127.0.0.1:{server.server_port}/index.html")
            finally:
                server.shutdown()
