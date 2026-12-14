// Banco sintético en memoria. Cada horizonte restaura exactamente el mismo origen.
import {readFileSync} from 'node:fs';
import {createContext,runInContext} from 'node:vm';
import {execFileSync} from 'node:child_process';
const script=readFileSync(new URL('../banca-del-valle/index.html',import.meta.url),'utf8').split('<script>')[1].split('</script>')[0];
const element={close(){},setAttribute(){}};
let data=null;
const vm=createContext({document:{getElementById:id=>id==='messages'?null:element,querySelectorAll:()=>[],querySelector:()=>element,addEventListener(){}},
 localStorage:{getItem:()=>data,setItem:(_,v)=>{data=v}},structuredClone,setInterval(){},clearInterval(){},clearTimeout(){},setTimeout(){},confirm:()=>true});
const run=js=>runInContext(js,vm);
run('Math.random=()=>.32');
run(script);
run('s.desk.seed=3200;s.desk.marketSeed=3200;coreDesk().enabled=[0,1,2,3,4];const initialScenario=structuredClone(s)');
const commit=execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8'}).trim();
for(const gestion of [false,true])for(const meses of [12,24,60,120,180]){
 run('s=structuredClone(initialScenario)');
 let fallo='',acciones=0;
 try{
  for(let i=0;i<meses;i++){
   if(run('s.ended||hub().unsettled'))break;
   if(gestion&&run("s.trust<55&&s.cash>=95000")){run("act('charity')");acciones++}
   run('walk(monthDays()+1-s.day);ensure(valid(s)&&reconciled()&&trial().every(([k,d,c,v])=>d-c===v),"Descuadre o estado inválido")');
  }
 }catch(e){fallo=e.message}
 console.log(JSON.stringify({commit,gestion,acciones,coste:acciones*95000,semilla:3200,meses,esperado:'Cierres conciliados hasta el horizonte o fin natural',
  observado:run('s.t'),motivo:fallo||run("s.ended||(hub().unsettled?'Pausa por obligaciones':'Horizonte alcanzado')"),diario:run('s.book.seq'),saldo:run('s.cash'),conciliado:run('reconciled()')}));
 if(fallo)process.exitCode=1;
}
