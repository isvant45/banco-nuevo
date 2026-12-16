function stressTests(){
 const gross=credit(),dp=totalDeposits(),largest=Math.max(0,...s.loans.map(a=>a.amount)),top=Math.max(...s.dep,...s.retail.accounts.map(a=>a.balance),0);
 const fxExposure=foreign()+ledgerExtension().currencies+totalOf(s.loans.filter(x=>x.currency),x=>x.amount)-totalOf(s.retail.accounts.filter(x=>x.conditions?.currency),x=>x.balance);
 const forecast=liquidityPlan(),earnings=Math.max(0,s.reports[0]?.net||0);
 const impacts=[[0,.08*gross],[.05*dp,.035*gross],[0,-.2*fxExposure],[0,dp*.02],[0,.25*totalOf(s.loans,x=>Math.min(x.amount,x.pledge||0))],[0,largest*.68],[top,0],[0,.4*earnings],[0,0],[.3*dp,.12*gross],[.12*dp,.015*assets()],[dp*.03,earnings*.25+50000]];
 const list=[10,20,30,50,70].map(k=>['Retiro '+k+' %',dp*k/100,0]);
 catalogues.stress.slice(1).forEach((name,i)=>list.push([name,...impacts[i]]));
 return list.map(([title,w,l])=>{
  const available=forecast.end30-w,net=capital()-l;
  const low=forecast.min30-w,first=forecast.days.slice(0,30).find(x=>x.cash<w);
  return [title,L(w),L(l),L(available),L(low),first?'+'+first.d:'—',L(net),ratioText(net,gross+1.5*stocks()),net<0?'Recapitalizar':low<0?'Solicitar línea y liquidar títulos':'Mantener colchón'];
 });
}
function indicators(){
 const h=hub(),r=s.reports[0]||{},a=assets(),c=capital(),d=liabilities(),g=credit(),m=economy();
 const inv=stocks()+bonds()+ledgerExtension().invested,net=(r.net||0)*12,margin=(r.interest||0)-(r.paid||0),dp=totalDeposits();
 const cashOut=totalOf(s.debts.filter(x=>x.term<=1),x=>x.amount)+dp*.2+totalOf(h.instruments.filter(x=>x.borrow&&x.due-dayNo()<=30),x=>x.value);
 const hq=s.cash+h.cb+.85*bonds(),stable=c+.8*dp+totalOf(s.debts.filter(x=>x.term>12),x=>x.amount),required=g*.85+inv*.5;
 const costDebt=d?(r.paid||0)*12/d:0,wacc=a?(c*.15+d*costDebt*.75)/a:0;
 const duration=xs=>totalOf(xs,x=>x.amount*x.term/12)/Math.max(1,totalOf(xs,x=>x.amount));
 const da=duration([...s.loans,...s.bonds]),dl=duration(s.debts),gap=da-d/Math.max(a,1)*dl;
 const employer=h.staff.length+s.staff.filter(Boolean).length;
 const creditLoss=totalOf(s.loans,x=>impairment(x).el);
 const riskCapital=Math.sqrt(totalOf(s.loans,x=>{const z=impairment(x);return x.amount**2*z.lgd**2*z.pd*(1-z.pd)}))*2.33;
 const shares=s.desk.shares||1e6;
 const returns=h.stats.slice(-60).map(x=>x.net);
 const mean=sum(returns)/Math.max(returns.length,1),sigma=Math.sqrt(totalOf(returns,x=>(x-mean)**2)/Math.max(returns.length-1,1));
 const avg=i=>(s.history.at(-1)[i]+s.history.at(-2)[i])/2;
 const fixed=r.operating||0,contribution=margin+(r.fees||0)+(r.other||0);
 const rows=[];
 const add=(name,result,formula,why)=>rows.push([name,result,formula,why]);
 const div=(name,n,b,formula,why)=>add(name,ratioText(n,b),formula+' · '+L(n)+' / '+L(b),why);
 div('NIM',12*margin,avg(3)+inv,'Margen anualizado / cartera media e inversiones','Rendimiento financiero neto');
 div('ROA',net,avg(1),'Resultado anualizado / activo medio','Rendimiento de los activos');
 div('ROE',net,avg(0),'Resultado anualizado / capital medio','Rentabilidad del propietario');
 div('LCR',hq,cashOut,'Activos líquidos / salidas a 30 días','Cobertura bajo retiro del 20 %');
 div('NSFR',stable,required,'Financiamiento estable / requerido','Ponderaciones simuladas de depósitos 80 %, cartera 85 % e inversiones 50 %');
 div('Coste de fondos',12*(r.paid||0),d,'Interés pagado anualizado / pasivos','Coste aproximado de la financiación');
 div('RAROC',net-creditLoss,riskCapital,'Resultado menos pérdida esperada / capital económico','Capital económico aproximado a 2.33 desviaciones');
 div('Coste de riesgo',12*(r.loss||0),avg(3),'Pérdidas anualizadas / cartera media','Incluye pérdidas operativas registradas en el cierre');
 add('WACC',pct(100*wacc),'(0.15 × '+L(c)+' + 0.75 × '+L(d)+' × '+num(costDebt,5)+') / '+L(a),'Supuestos de coste propio del 15 % y escudo del 25 %');
 add('EVA',L(net-a*wacc),L(net)+' − '+L(a)+' × '+num(wacc,4),'Beneficio económico anual aproximado');
 add('Duración y brecha',num(gap,2)+' años',num(da,2)+' − pasivo / activo × '+num(dl,2),'Vencimiento ponderado de préstamos, bonos y deuda');
 add('Valor económico +100 pb',L(c-gap*a*.01/(1+s.base/100)),L(c)+' − brecha × '+L(a)+' × 1 % / (1 + tasa)','Sensibilidad aproximada de patrimonio');
 add('VaR mensual 99 %',returns.length<2?'Faltan cierres':L(Math.max(0,2.33*sigma-mean)),'2.33 × '+L(sigma)+' − '+L(mean),'Aproximación normal sobre resultados mensuales, hasta 60 meses');
 add('Contribución',L(contribution),'Margen + comisiones + convenios','Antes de gastos operativos y deterioro');
 add('Punto de equilibrio',contribution>0?num(Math.ceil(fixed*s.clients/contribution))+' clientes':'Sin base',L(fixed)+' / contribución por cliente','Sin cambios en estructura de costes');
 for(const [name,k] of [['Cliente',s.clients],['Sucursal',s.branches.length+h.sites.length],['Empleado contratado',employer],['Acción',shares]]){
  add('Resultado anual por '+name.toLowerCase(),k?L(net/k):'Sin base',L(net)+' / '+num(k),'Promedio sobre unidades actuales');
 }
 add('Valor contable por acción',L(c/shares),L(c)+' / '+num(shares),'Capital por título');
 const activated=totalOf(h.ads,x=>x.clients),spent=totalOf(h.ads,x=>x.spent);
 add('Adquisición',activated?L(spent/activated):'Sin campañas',L(spent)+' / '+num(activated),'Coste por alta atribuida');
 add('Vida del cliente',s.clients?L(contribution/s.clients*36):'Sin cartera',L(contribution)+' × 36 / '+num(s.clients),'Contribución a tres años sin descuento');
 div('Servicio de deuda',contribution,Math.max(0,cashOut-dp*.2)+(r.paid||0),'Contribución / capital exigible e interés','Cobertura del mes');
 return rows;
}
function riskBoard(){
 const h=hub(),m=economy(),top=Math.max(0,...s.loans.map(x=>x.amount)),cap=Math.max(1,capital());
 const values=[totalOf(s.loans,x=>impairment(x).el)/cap,100/Math.max(1,liquidity()),stocks()/cap,Math.abs(foreign()+ledgerExtension().currencies)/cap,Math.abs(credit()-totalDeposits())*.01/cap,
  1/s.security,top/cap,ledgerExtension().invested/cap,bonds()/cap,m.risk/10,1-s.trust/100,h.findings.filter(x=>!x.closed).length/5,1/s.tech,
  totalOf(s.loans.filter(x=>x.kind>=60),x=>x.amount)/cap,Math.max(0,-(s.reports[0]?.net||0))/cap,Math.abs(s.book.bal.error||0)/100,m.inflation/20];
 return table(['Factor','Índice de vigilancia','Prioridad'],values.map((v,i)=>[catalogues.risks[i],pct(100*v),v>.6?'Alta':v>.2?'Media':'Seguimiento']));
}
function graphData(){
 const history=hub().stats,fields=['assets','deposit','credit','net','capital','income','expense','cash','late','base','rate'];
 const f=fields[+$('seriesKey').value],n=+$('seriesRange').value;
 const days=[1,7,30][n],period=[0,0,0,3,6,12,24,60,120,Infinity][n];
 let points;
 if(days){
  const keyMap={credit:'loans',deposit:'dep',net:'margin',cash:'flow',income:'earned',expense:'cost'};
  points=hub().daily.slice(0,days).reverse().map(x=>[when(x.id),x[keyMap[f]||f]]);
 }else points=history.filter(x=>n!==10||x.t+1>=value('chartFrom')&&x.t+1<=value('chartTo')).slice(-(period||Infinity)).map(x=>[date(x.t),x[f]]);
 return points.filter(([,v])=>Number.isFinite(v));
}
function plot(){
 const data=graphData();if(!data.length){$('plot').innerHTML=empty('Sin observaciones en el período.');return}
 const values=data.map(x=>x[1]),min=Math.min(...values),max=Math.max(...values);
 const coords=data.map(([d,v],i)=>[45+710*i/Math.max(1,data.length-1),190-150*(v-min)/(max-min||1),d,v]);
 $('plot').innerHTML='<svg xmlns="http://www.w3.org/2000/svg" width="800" height="235" viewBox="0 0 800 235" style="width:100%;height:auto"><rect width="800" height="235" rx="16" fill="#0e3042"/><polyline fill="none" stroke="#55e5c0" stroke-width="3" points="'+coords.map(a=>a.slice(0,2).join(',')).join(' ')+'"/>'+
 coords.map(([x,y,d,v])=>'<circle cx="'+x+'" cy="'+y+'" r="4" fill="#fbd388"><title>'+d+' · '+num(v,2)+'</title></circle>').join('')+
 '<g fill="white" font-size="14"><text x="35" y="23">Máx. '+num(max,2)+' · Mín. '+num(min,2)+'</text><text x="35" y="219">'+data[0][0]+'</text><text x="760" y="219" text-anchor="end">'+data.at(-1)[0]+'</text></g></svg>';
}
function saveChart(){
 const svg=$('plot').querySelector('svg');if(!svg)return notify('Generá un gráfico con datos.');
 const image=new Image(),canvas=document.createElement('canvas');canvas.width=1600;canvas.height=470;
 image.onload=()=>{canvas.getContext('2d').drawImage(image,0,0,1600,470);canvas.toBlob(b=>fileOut(b,'Grafico-Valle.png'));URL.revokeObjectURL(image.src)};
 image.src=URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(svg)],{type:'image/svg+xml'}));
}
function reportsPage(){
 return panel('Series financieras · HNL',group([select('Indicador','seriesKey',['Activos','Depósitos','Créditos','Resultado','Patrimonio','Ingresos','Gastos','Caja · flujo en vista diaria','Mora','Política %','Plazo fijo %'],0),
 select('Rango','seriesRange',['Último día','7 días','30 días','Trimestre','Semestre','Año','Dos años','Cinco años','Diez años','Histórico','Personalizado'],5),
 field('Desde mes de mandato','chartFrom',1,1,100000),field('Hasta','chartTo',Math.max(1,s.t),1,100000)])+
 btn('Graficar','plot()','primary')+btn('PNG','saveChart()')+'<div id="plot"></div>')+
 panel('Análisis de cartera',select('Agrupar por','byPortfolio',dimensions,0)+btn('Desglosar','analyzePortfolio()')+'<div id="portfolio"></div>')+boardReport()+
 panel('Indicadores explicados',table(['Indicador','Valor','Cálculo','Interpretación'],indicators()))+
 panel('Distribución de pérdidas crediticias',empty('10,000 escenarios con impagos independientes y exposición neta de garantías. Se usa la probabilidad de deterioro por etapa de cada contrato. El cálculo no modifica la partida.')+btn('Simular pérdidas','runDistribution()')+btn('Detener cálculo','stopDistribution()')+'<div role="status" id="distribution"></div>')+
 panel('Vigilancia · índices de exposición simulados',riskBoard())+
 panel('Contingencias · simulación sin afectar saldos',table(['Evento','Salidas','Pérdida','Caja día 30','Mínimo','Primer déficit','Patrimonio','Solvencia','Acción'],stressTests()))+
 panel('Archivo del dispositivo',btn('Descargar historial local','archiveExport()')+btn('Cambiar tema','toggleTheme()')+link('Copias y partidas',24));
}
function toggleTheme(){hub().dark=!hub().dark;paintTheme();save()}
function paintTheme(){
 if(!document.body)return;
 document.body.classList.toggle('night',!!hub().dark);
 const p=hub().profile;
 if(/^#[0-9a-f]{6}$/i.test(p.color))document.body.style.setProperty('--brand',p.color);
}
function tableFeatures(root){
 for(const node of root.querySelectorAll('table:not([data-valle])')){
  node.dataset.valle='1';
  const head=node.tHead?.rows[0];if(!head||!node.tBodies.length)continue;
  const body=node.tBodies[0],tr=[...body.rows],heads=[...head.cells];
  const bar=document.createElement('details');bar.className='tools';
  bar.innerHTML='<summary>Buscar, filtrar o exportar · '+tr.length+'</summary><div class="row"><input type="search" aria-label="Buscar en tabla" placeholder="Buscar"><select aria-label="Filtrar por columna"><option value="-1">Todas</option>'+heads.map((x,i)=>'<option value="'+i+'">'+esc(x.textContent)+'</option>').join('')+'</select><button>Anterior</button><span></span><button>Siguiente</button><button>CSV</button><button>Excel</button></div><div class="row">'+heads.map(x=>'<label><input type="checkbox" checked> '+esc(x.textContent)+'</label>').join('')+'</div>';
  node.parentNode.before(bar);
  const search=bar.querySelector('input'),filter=bar.querySelector('select'),boxes=[...bar.querySelectorAll('[type=checkbox]')];
  const [prev,next,csv,xls]=bar.querySelectorAll('button');
  let n=0,order=1,selected=tr;
  const refresh=()=>{
   const q=search.value.toLowerCase(),column=+filter.value;
   selected=tr.filter(r=>(column<0?r:r.cells[column])?.textContent.toLowerCase().includes(q));
   const pages=Math.max(1,Math.ceil(selected.length/25));n=clamp(n,0,pages-1);
   bar.querySelector('span').textContent=(n+1)+' / '+pages;
   prev.disabled=!n;next.disabled=n===pages-1;
   const visible=new Set(selected.slice(n*25,n*25+25));
   for(const row of tr)row.hidden=!visible.has(row);
   for(const row of [head,...tr])for(let k=0;k<boxes.length;k++)if(row.cells[k])row.cells[k].hidden=!boxes[k].checked;
  };
  const exportRows=()=>[head,...selected].map(r=>[...r.cells].filter((_,i)=>boxes[i]?.checked).map(c=>c.textContent.trim()));
  csv.onclick=()=>fileOut(new Blob(['\ufeff'+exportRows().map(a=>a.map(x=>'"'+x.replace(/^[=+@-]/,"'$&").replaceAll('"','""')+'"').join(',')).join('\r\n')]),'Tabla.csv');
  xls.onclick=()=>fileOut(new Blob(['<?xml version="1.0"?><Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet" xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet"><Worksheet ss:Name="Valle"><Table>'+exportRows().map(a=>'<Row>'+a.map(x=>'<Cell><Data ss:Type="String">'+x.replaceAll('&','&amp;').replaceAll('<','&lt;')+'</Data></Cell>').join('')+'</Row>').join('')+'</Table></Worksheet></Workbook>'],{type:'application/vnd.ms-excel'}),'Tabla-Excel.xml');
  prev.onclick=()=>{n--;refresh()};next.onclick=()=>{n++;refresh()};
  search.oninput=filter.onchange=()=>{n=0;refresh()};boxes.forEach(x=>x.onchange=refresh);
  heads.forEach((cell,i)=>{
   cell.tabIndex=0;cell.title='Ordenar';
   cell.onclick=()=>{
    tr.sort((a,b)=>{
     const left=a.cells[i]?.textContent||'',right=b.cells[i]?.textContent||'';
     const parse=v=>Number(v.replace(/^[A-Z]{1,3} |,| %$/g,''));
     return order*(Number.isFinite(parse(left))&&Number.isFinite(parse(right))?parse(left)-parse(right):left.localeCompare(right,'es',{numeric:true}));
    });
    order*=-1;body.append(...tr);refresh();
   };
   cell.onkeydown=e=>{if(e.key==='Enter')cell.click()};
  });
  refresh();
 }
}
function executivePanel(){
 const h=hub(),r=s.reports[0],d=h.daily[0],late=totalOf(s.loans,x=>x.arrears?x.amount:0),rank=h.rivals.filter(x=>x.equity>capital()&&x.status==='Activo').length+1;
 const fiscal=h.stats.filter(a=>Math.floor(a.t/12)===Math.floor((s.t-1)/12));
 const stats=[
 ['Disponible',cash(s.cash),34],['Pasivos',cash(liabilities()),20],['Resultado mensual',r?cash(r.net):'Sin cierre',26],['Utilidad anual',cash(totalOf(fiscal,x=>x.net)),26],
 ['Liquidez',pct(liquidity()),23],['Solvencia',pct(ratio()),12],['Cartera vencida',cash(late),37],['Inversiones',cash(stocks()+bonds()+ledgerExtension().invested),34],
 ['Ingresos del día cerrado',d?cash(d.earned):'—',44],['Gastos del día cerrado',d?cash(d.cost):'—',44],['Resultado diario',d?cash(d.margin):'—',44],['Variación de caja',d?cash(d.flow):'—',44],
 ['Resultado acumulado',cash(totalOf(h.stats,x=>x.net)),44],['Empleados contratados',num(h.staff.length+s.staff.filter(Boolean).length),39],
 ['Oficinas',s.branches.length+h.sites.length,40],['Clientes',num(s.clients),29],['Reputación',pct(s.trust),40],['Lugar por capital','#'+rank,28],
 ['Participación',ratioText(s.clients,s.clients+totalOf(h.rivals,x=>x.clients)),28],['Mora',ratioText(late,credit()),37]];
 const alerts=[[33,'Solicitudes',h.queue.filter(x=>x.state==='Pendiente'||x.state==='Autorizada').length],[42,'Por autorizar',h.decisions.filter(a=>a.state==='Propuesta').length],[41,'Hallazgos',h.findings.filter(a=>!a.closed).length],[35,'Órdenes',h.orders.filter(a=>a.state==='Pendiente').length]];
 return '<section class="briefing"><div class="spread"><strong>Centro de decisiones</strong>'+link('Abrir automatización',42)+'</div><div class="row">'+alerts.map(([id,title,n])=>link(title+' · '+n,id)).join('')+link('Alta de cliente',29)+link('Fundar o cargar',24)+'</div></section>'+
 '<details><summary>Indicadores, resultados y exposición</summary><div class="tiles">'+stats.map(([label,v,i])=>'<button onclick="openPage('+i+')"><small>'+label+'</small><strong>'+v+'</strong></button>').join('')+'</div>'+link('ROA, ROE, NIM y eficiencia',44)+'</details>';
}
const dimensions=['Producto','Segmento','Sucursal','Autoridad','Mes de desembolso','Sector','Vencimiento'];
function analyzePortfolio(){
 const k=value('byPortfolio'),groups=new Map();
 for(const x of s.loans){
  const c=x.client?holder(x.client):null;
  const label=[catalogues.loans[x.kind]||productName(x),c?catalogues.segments[c.segment]:'Sin ficha',zones[x.site]||'Cartera general',catalogues.levels[x.officer]||'Cartera general',x.asOf!=null?date(x.asOf):'Inicial',c?catalogues.sectors[c.sector]:'Sin clasificación',date(s.t+x.term-1)][k];
  const a=groups.get(label)||{n:0,b:0,late:0,interest:0,provision:0};
  a.n++;a.b+=x.amount;a.late+=x.arrears?x.amount:0;a.interest+=x.amount*x.rate/1200;a.provision+=x.provision||0;
  groups.set(label,a);
 }
 $('portfolio').innerHTML=rowsOf('Grupo|Contratos|Saldo|Peso|Vencida|Estimación|Interés mensual teórico|Margen tras fondeo',Array.from(groups),([label,x])=>
 [esc(label),x.n,L(x.b),ratioText(x.b,credit()),L(x.late),L(x.provision),L(x.interest),L(x.interest-x.b*refRate(2)/1200)])+
 Array.from(groups,([name,a])=>'<div>'+esc(name)+' <progress max="'+Math.max(1,credit())+'" value="'+a.b+'"></progress></div>').join('');
 tableFeatures($('portfolio'));
}
function boardReport(){
 const h=hub(),r=s.reports[0],v=h.stats.at(-1);
 const projected=[1,7,30,90].map(n=>{
 const due=totalOf(s.debts.filter(x=>30*x.term<=n),x=>x.amount)+totalOf(h.terms.filter(x=>x.until-dayNo()<=n),x=>bankAccount(x.account).balance+x.interest);
 const expected=totalOf(s.loans.filter(x=>!x.arrears),x=>x.amount*Math.min(1,Math.floor(n/30)/x.term));
 const balance=s.cash+expected-due-(r?.operating||0)*n/30;
 return [n,L(expected),L(due),L(balance),balance<0?'Buscar financiación':'Revisar excedente'];
 });
 return panel('Presupuesto y proyección de caja',line('Presupuesto operativo',h.budget?L(h.budget):s.desk.budget==null?'Sin presupuesto':L(s.desk.budget))+
 line('Ejecución último cierre',L(r?.operating||0))+line('Último flujo mensual',L(v?v.cash-s.history.at(-2)[4]:0))+
 table(['Días','Amortización estimada','Deuda y plazos','Caja tras operación','Recomendación'],projected)+empty('Proyección lineal de principal sin nuevas operaciones y con el último coste operativo. El detalle por moneda está en Dinero e inversiones.'));
}

// Se ejecuta con datos de solo lectura, sin avanzar la semilla de la partida.
function creditDistribution({loans,seed,trials,buffer}){
 const losses=new Float64Array(trials);
 let sum=0,breaches=0;
 for(let n=0;n<trials;n++){
  let loss=0;
  for(const [pd,exposure] of loans){
   seed=(Math.imul(1664525,seed)+1013904223)>>>0;
   if(seed/4294967296<pd)loss+=exposure;
  }
  if(loss>buffer)breaches++;
  losses[n]=loss;sum+=loss;
 }
 losses.sort();
 const start=Math.ceil(.99*trials)-1;
 let tail=0;
 for(let i=start;i<trials;i++)tail+=losses[i];
 return {mean:sum/trials,var99:losses[start],es:tail/(trials-start),breach:breaches/trials};
}
let portfolioJob;
function stopDistribution(){
 portfolioJob?.terminate();portfolioJob=null;
 if($('distribution'))$('distribution').textContent='Análisis detenido.';
}
function runDistribution(){
 stopDistribution();
 const box=$('distribution');
 const loans=s.loans.map(x=>{
  const risk=impairment(x);
  return [risk.pd,x.amount*risk.lgd];
 });
 if(!loans.length){box.textContent='Sin créditos vigentes.';return}
 const url=URL.createObjectURL(new Blob(['onmessage=e=>postMessage(('+creditDistribution.toString()+')(e.data))'],{type:'text/javascript'}));
 try{
  const task=portfolioJob=new Worker(url);
  box.textContent='Calculando 10,000 escenarios…';
  task.onmessage=({data:r})=>{
   if(task!==portfolioJob)return;
   stopDistribution();
   box.innerHTML=table(['Pérdida media','VaR 99 %','Media de cola','Riesgo de agotar capital'],[[L(r.mean),L(r.var99),L(r.es),pct(100*r.breach)]]);
   tableFeatures(box);
  };
  task.onerror=()=>{stopDistribution();box.textContent='El navegador bloqueó el cálculo en segundo plano.'};
  task.postMessage({loans,buffer:capital(),seed:s.desk.marketSeed,trials:10000});
 }catch(e){box.textContent=e.message}finally{URL.revokeObjectURL(url)}
}
