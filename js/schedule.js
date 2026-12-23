// Datas civis em UTC evitam desvios provocados por horário de verão.
export function dayNumber(iso){const [y,m,d]=iso.split('-').map(Number);return Math.floor(Date.UTC(y,m-1,d)/86400000);}
export function isoDate(date=new Date()){return `${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,'0')}-${String(date.getDate()).padStart(2,'0')}`;}
export function addDay(iso,n){return new Date((dayNumber(iso)+n)*86400000).toISOString().slice(0,10);}
export function dayOfWeek(iso){const [y,m,d]=iso.split('-').map(Number);return new Date(Date.UTC(y,m-1,d)).getUTCDay();}
export function dateLabel(iso,opts={day:'2-digit',month:'long',year:'numeric'}){return new Date(dayNumber(iso)*86400000).toLocaleDateString('pt-BR',{...opts,timeZone:'UTC'});}
export function workType(iso,settings){const delta=dayNumber(iso)-dayNumber(settings.reference);const parity=((delta%2)+2)%2;return (parity===0)===(settings.referenceType==='work')?'work':'off';}
export function workLabel(iso,settings){return workType(iso,settings)==='work'?'Trabalho':'Folga';}
export const timeNow=()=>new Date().toTimeString().slice(0,5);
export function occurs(item,collection,date,settings){
  if(collection==='tasks'){
    if(item.repeat==='daily')return date>=item.date;
    if(item.repeat==='weekly')return date>=item.date&&dayOfWeek(date)===dayOfWeek(item.date);
    if(item.repeat==='work'||item.repeat==='off')return date>=item.date&&workType(date,settings)===item.repeat;
    return item.date===date;
  }
  if(collection==='gym')return String(item.weekdays||'').split(',').includes(String(dayOfWeek(date)));
  if(item.date)return item.date===date;
  return item.dayType==='all'||item.dayType===workType(date,settings);
}
export function status(state,collection,item,date){return state.logs[`${collection}:${item.id}:${date}`]||'pending';}
export function instances(state,collection,date){return state[collection].filter(item=>occurs(item,collection,date,state.settings)).map(item=>({...item,collection,date,status:status(state,collection,item,date)}));}
export function allInstances(state,date,collections=['tasks','studies','gym','meals','routine']){return collections.flatMap(c=>instances(state,c,date));}
export function getTime(item){return item.time||'00:00';}
export function overdue(item,date){const today=isoDate();return item.status==='pending'&&(date<today||(date===today&&getTime(item)<timeNow()));}
export function nextOccurrence(state,collection,item,from=isoDate()){
  for(let i=0;i<367;i++){const d=addDay(from,i);if(occurs(item,collection,d,state.settings)){if((i>0||getTime(item)>=timeNow())&&status(state,collection,item,d)==='pending')return {...item,date:d,collection,status:'pending'};}}
  return null;
}
