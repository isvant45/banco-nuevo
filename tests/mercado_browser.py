"""Ensayo aislado. Chromium solo recibe HTML de la copia local."""
from pathlib import Path
import sys
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path='/usr/bin/chromium')
    p=b.new_page()
    p.set_default_timeout(4000)
    errors=[]
    p.on('pageerror',lambda e:errors.append(str(e)))
    p.on('dialog',lambda d:d.accept())
    html=Path(sys.argv[1]).read_text()
    url="https://isvant45.github.io/banco-nuevo/"
    p.route("**/*",lambda route:route.fulfill(status=200,content_type="text/html",body=html))
    ev=p.evaluate
    def click(name):p.get_by_role('button',name=name,exact=True).first.click()
    p.goto(url)
    ev("""var c=enroll({name:'Julia',income:85000,expenses:5000,wealth:400000});
    var base={rate:4,mode:0,ref:2,min:0,max:20,delta:0,every:1,delay:1,speed:100,limit:100,manual:0,minimum:0,top:1e7,base:0,tax:0,renew:0,fee:0,free:1,withdraw:0,penalty:0,currency:0};
    openContract(c.id,{...base,kind:17,balance:20000});openContract(c.id,{...base,kind:26,balance:30000});
    post('Copia');backup();save()""")
    before=ev("[localStorage.getItem(key),localStorage.getItem(key+'-0')]")
    html=Path('dist/index.html').read_text()
    p.reload()
    assert before==ev("[localStorage.getItem(key),localStorage.getItem(key+'-0')]")
    ev('openPage(4)')
    assert ev("accountStats().main===1&&accountStats().fixed===3000000&&reconciled()")
    click("Abrir cuenta");click("Seleccionar")
    assert p.get_by_role('button',name="Cambiar categoría").count()==1
    click("Cerrar")
    ev("openPage(46)")
    click("Campaña independiente")
    p.wait_for_url("**/*campana=1")
    assert ev("!!primaryOf(hub().people[0].id)")
    ev("openPage(4)")
    assert p.get_by_role("button",name="Abrir cuenta",exact=True).count()==1
    assert p.get_by_role("button",name="Agregar producto",exact=True).count()==1
    click("Agregar producto")
    p.fill("#savName","Cuenta educativa nueva")
    click("Guardar producto")
    assert ev("s.retail.plans.at(-1).name==='Cuenta educativa nueva'&&accountStats().rows.length===1")
    click("Abrir cuenta");click("Seleccionar");click("Solicitar tarjeta");click("Confirmar")
    assert ev("s.plastic.accounts.length===1"),ev("document.querySelector('#error')?.innerText")
    ev("""var cardA=s.plastic.accounts[0];atomic('Compra',()=>{creditAction(cardA,1,270);creditAction(cardA,2,270)})""")
    prior=ev("JSON.stringify([s.retail.accounts[0].id,s.retail.accounts[0].balance,cardA.points])")
    click("Abrir cuenta");click("Seleccionar");click("Cambiar categoría")
    ev("var el=document.querySelector('#op_product');el.selectedIndex=[...el.options].findIndex(o=>o.text.startsWith('Élite'))")
    click("Confirmar");click("Cerrar")
    p.reload()
    assert prior==ev("JSON.stringify([s.retail.accounts[0].id,s.retail.accounts[0].balance,s.plastic.accounts[0].points])")
    assert ev("s.retail.accounts[0].p.name==='Élite'&&s.retail.accounts[0].payroll")
    ev("openPage(4)")
    click("Abrir cuenta");click("Seleccionar");click("Contratar cuenta adicional")
    p.select_option("#op_product","5");click("Confirmar");click("Cerrar")
    assert ev("accountStats().rows.length===1&&hub().terms.length===1")
    print('Migración, apertura, certificado, tarjeta, ascenso y recarga OK')
    ev("""var a=s.retail.accounts[0],cc=s.plastic.accounts[0],client=holder(a.client);
    a.age=2;var original=JSON.stringify(a.conditions);reviewLevel(a);acceptLevel(a,false,false);
    cc.age=2;reviewLevel(cc,true);var lim=cc.limit;client.expenses=client.income;""")
    assert ev("original===JSON.stringify(a.conditions)&&a.proposal.state==='Rechazada'")
    assert ev("(()=>{try{acceptLevel(cc,true,true)}catch{return cc.limit===lim}})()")
    assert ev("atomic('Devolución',()=>creditAction(cc,5,270));cc.points===0&&reconciled()")
    ev("client.expenses=5000;var cp={amount:120000,docs:1,committee:0,sales:200000,quality:80,season:0,pledge:10000}")
    assert ev("var cap=creditCeiling(client,cp);cap.max===Math.min(...Object.values(cap.limits))&&cap.reason==='Facultad'")
    print('Rechazo, reevaluación, devolución y límite menor OK')
    ev("""var qp={bank:0,kind:0,amount:10000,days:12,delay:0,expiry:7,rate:9,share:40,client:client.id};
    var offer=quoteMarket(qp),counter=quoteMarket({...qp,rate:8},offer);counter.until=dayNo()-1;
    var transact=(q)=>atomic('Mesa',()=>{decideQuote(q,0);settleQuote(q)});
    """)
    assert ev("(()=>{try{decideQuote(counter,0)}catch{return true}})()")
    ev("var bank0=credit(),syn=quoteMarket({...qp,kind:3});transact(syn)")
    assert ev("credit()===bank0+4000&&syn.partner===6000&&reconciled()")
    assert ev("var journal=s.book.seq;!settleQuote(syn)&&journal===s.book.seq")
    ev("var cash0=s.cash,stockQ=quoteMarket({...qp,kind:6,amount:50});transact(stockQ)")
    assert ev("s.cash<cash0&&reconciled()")
    ev("atomic('Bono',()=>{pay(15000);s.bonds.push({name:'Tesoro',term:24,amount:15000,rate:5})});transact(quoteMarket({...qp,kind:1}))")
    assert ev("(()=>{try{decideQuote(quoteMarket({...qp,kind:1}),0)}catch{return reconciled()}})()")
    print('Contraoferta vencida, sindicación, reintento, compra y repo OK')
    for w in (390,1280):
        p.set_viewport_size({'width':w,'height':820})
        ev('openPage(4)')
        p.locator('.depositBar').first.click()
        assert ev('bankView.filter===0&&document.documentElement.scrollWidth<=innerWidth+1')
        ev('openPage(46)')
        assert ev('document.documentElement.scrollWidth<=innerWidth+1')
    p.goto(url)
    assert before==ev("[localStorage.getItem(key),localStorage.getItem(key+'-0')]")
    ev('slot(0)')
    assert ev('valid(s)&&reconciled()&&productBalance()===50000&&hub().terms.length===1')
    assert not errors,errors
    print('Móvil, escritorio, filtro, partida y respaldo originales intactos y restauración OK')
    b.close()
