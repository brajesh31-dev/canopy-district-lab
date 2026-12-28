export const interventions=Object.freeze({
  trees:{name:'Street canopy',cost:30,canopy:15,impervious:0,heat:0},
  roofs:{name:'Reflective roofs',cost:20,canopy:0,impervious:0,heat:10},
  rain:{name:'Rain gardens',cost:25,canopy:5,impervious:-18,heat:0}
});
export const defaults={heat:40,canopy:30,impervious:20,residents:10};
export const sample=[
 ['A1','North Market',39.1,12,82,760],['A2','Mill Lane',36.6,27,63,530],['A3','Cedar School',34.7,35,42,410],['A4','Riverside',31.2,62,25,220],
 ['B1','Foundry',42.2,8,91,670],['B2','Station Square',40.4,16,83,910],['B3','Library Walk',35.8,31,52,480],['B4','Marsh Park',30.7,72,18,120],
 ['C1','Brick Courts',38.5,20,74,600],['C2','Town Hall',37.2,23,66,720],['C3','Garden Quarter',33.1,53,35,390],['C4','Harbor Green',32.6,58,29,260]
].map(([id,name,temp,canopy,impervious,residents])=>({id,name,temp,canopy,impervious,residents}));
const clamp=x=>Math.max(0,Math.min(100,x));
const round=x=>Math.round((x+Number.EPSILON)*100)/100;
export function validateRows(rows){
 if(!Array.isArray(rows)||!rows.length||rows.length>60)throw Error('Provide between 1 and 60 district rows.');
 const seen=new Set();
 return rows.map((r,i)=>{
  if(!r||typeof r!=='object')throw Error('Invalid row '+(i+1));
  const id=String(r.id??'').trim(),name=String(r.name??'').trim();
  if(!/^[A-Za-z0-9_-]{1,16}$/.test(id)||seen.has(id))throw Error('Invalid or duplicate district ID: '+id);
  if(!name||name.length>70)throw Error('Invalid district name at '+id);
  seen.add(id);
  const num=(key,lo,hi,integer=false)=>{if(r[key]===null||r[key]===undefined||String(r[key]).trim()==='')throw Error('Missing '+key+' for '+id);const n=Number(r[key]);if(!Number.isFinite(n)||n<lo||n>hi||(integer&&!Number.isInteger(n)))throw Error('Invalid '+key+' for '+id);return n};
  return {id,name,temp:num('temp',0,70),canopy:num('canopy',0,100),impervious:num('impervious',0,100),residents:num('residents',0,10000,true)};
 });
}
export function index(row,weights=defaults,intervention=null){
 const mod=Object.hasOwn(interventions,intervention)?interventions[intervention]:null,values={heat:clamp((row.temp-20)*100/30-(mod?.heat||0)),canopy:100-clamp(row.canopy+(mod?.canopy||0)),impervious:clamp(row.impervious+(mod?.impervious||0)),residents:clamp(row.residents/10)};
 const keys=Object.keys(defaults);
 if(!keys.every(k=>Number.isFinite(weights[k])&&weights[k]>=0))throw Error('Invalid weights');
 const denom=keys.reduce((s,k)=>s+weights[k],0);if(!denom)throw Error('At least one weight must be positive.');
 return round(keys.reduce((s,k)=>s+values[k]*weights[k],0)/denom);
}
export function summarize(rows,weights,plan){
 let cost=0,base=0,after=0,people=0;const detail=rows.map(r=>{
  const action=Object.hasOwn(plan,r.id)?plan[r.id]:null;if(action&&!Object.hasOwn(interventions,action))throw Error('Unknown intervention');
  const first=index(r,weights),second=index(r,weights,action),delta=round(first-second);
  if(action){cost+=interventions[action].cost;people+=r.residents}
  base+=first;after+=second;return {...r,action,base:first,after:second,delta};
 });
 return {cost,base:round(base/rows.length),after:round(after/rows.length),reduction:round((base-after)/rows.length),people,detail};
}
export function suggest(rows,weights,budget){
 if(!Number.isInteger(budget)||budget<0)throw Error('Invalid budget');
 const candidates=rows.flatMap(r=>Object.entries(interventions).map(([key,v])=>({id:r.id,key,cost:v.cost,benefit:round(index(r,weights)-index(r,weights,key))}))).filter(x=>x.benefit>0);
 candidates.sort((a,b)=>b.benefit/b.cost-a.benefit/a.cost||b.benefit-a.benefit||a.id.localeCompare(b.id)||a.key.localeCompare(b.key));
 const plan=Object.create(null);let spent=0;
 for(const c of candidates)if(!Object.hasOwn(plan,c.id)&&spent+c.cost<=budget){plan[c.id]=c.key;spent+=c.cost}
 return plan;
}
export function parseCSV(text){
 if(typeof text!=='string'||text.length>100000)throw Error('CSV must be at most 100 KB.');
 const table=[];let row=[],field='',quoted=false,closed=false;
 const push=()=>{row.push(field);field='';closed=false};const finish=()=>{push();if(row.some(x=>x.trim()))table.push(row);row=[]};
 for(let i=0;i<text.length;i++){let c=text[i];if(quoted){if(c==='"'&&text[i+1]==='"'){field+='"';i++}else if(c==='"'){quoted=false;closed=true}else field+=c;continue}
 if(c===','){push();continue}if(c==='\n'){finish();continue}if(c==='\r'){if(text[i+1]==='\n')i++;finish();continue}if(closed)throw Error('Unexpected character after quoted cell');
 if(c==='"'){if(field)throw Error('Unexpected quote');quoted=true}else field+=c}
 if(quoted)throw Error('Unclosed quoted cell');finish();const header=table.shift()?.map(x=>x.trim().toLowerCase());const keys=['id','name','temp','canopy','impervious','residents'];
 if(!header||header.length!==keys.length||!keys.every(k=>header.includes(k)))throw Error('CSV header must contain id,name,temp,canopy,impervious,residents.');
 if(table.some(r=>r.length!==header.length))throw Error('A row has the wrong number of columns.');
 return validateRows(table.map(row=>Object.fromEntries(header.map((key,i)=>[key,row[i]]))));
}
