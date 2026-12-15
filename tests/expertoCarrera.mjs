// Banco sintético en memoria. Cada horizonte restaura exactamente el mismo origen.
import {readFileSync} from 'node:fs';
import {createContext,runInContext} from 'node:vm';
const script=readFileSync(new URL('../banca-del-valle/index.html',import.meta.url),'utf8').split('<script>')[1].split('</script>')[0];
const element={close(){},setAttribute(){}};
let data=null;
const vm=createContext({document:{getElementById:id=>id==='messages'?null:element,querySelectorAll:()=>[],querySelector:()=>element,addEventListener(){}},
 localStorage:{getItem:()=>data,setItem:(_,v)=>{data=v}},structuredClone,setInterval(){},clearInterval(){},clearTimeout(){},setTimeout(){},confirm:()=>true});
const run=js=>runInContext(js,vm);
run('Math.random=()=>.32');
run(script);
run('s.desk.seed=3200;s.desk.marketSeed=3200;coreDesk().enabled=[0,1,2,3,4];const initialScenario=structuredClone(s)');
run('startExpert().pause=0;openPage=()=>{}');
for(let i=0;i<252;i++){
 if(run('s.ended||hub().unsettled')||i%48===47){
  run("if(!s.career.offers.length)recruit();takeJob(0);expert().pause=0");
 }
 if(run("s.trust<65&&s.cash>=95000"))run("act('charity')");
 run('walk(monthDays()+1-s.day);ensure(valid(s)&&reconciled()&&!expert().error&&!s.book.bal.error,expert().error||"Descuadre")');
 if(run('s.t')!==i+1)throw Error("Se interrumpió en "+i);
 if([12,24,60,120,180,240,252].includes(i+1))console.log(run('JSON.stringify({mes:s.t,entidad:s.name,pasados:s.career.past.length,capital:capital(),patrimonio:s.personal,conciliado:reconciled()})'));
}
