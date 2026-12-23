// Camada única de persistência. Todo registro é serializável em JSON.
export const KEY = 'life-os:v1';
const id = () => globalThis.crypto?.randomUUID?.() || `id-${Date.now()}-${Math.random().toString(36).slice(2)}`;
export { id };
const routineWork = [['05:30','Acordar'],['05:45','Higiene pessoal'],['06:00','Café da manhã'],['06:30','Preparação para o trabalho'],['07:00','Início do expediente'],['10:00','Pequena pausa'],['12:00','Almoço'],['15:30','Lanche'],['19:00','Fim do expediente'],['19:30','Chegada em casa e descanso'],['20:00','Jantar'],['21:00','Organização pessoal e descanso'],['22:00','Dormir']];
const routineFree = [['07:00','Acordar'],['07:30','Café da manhã'],['08:00','Organização pessoal'],['09:00','Estudos'],['10:30','Pausa'],['11:00','Estudos'],['12:30','Almoço'],['14:00','Projetos pessoais'],['16:00','Academia'],['17:30','Banho e descanso'],['19:00','Jantar'],['20:00','Tempo livre'],['21:00','Planejamento do próximo dia'],['22:00','Dormir']];
export function defaults(){
  // Sugestões não contam como atividades concluídas: todos os estados começam pendentes.
  const seed = (rows,dayType) => rows.map(([time,title])=>({id:id(),title,time,dayType,notes:''}));
  const meal = (title,time,dayType) => ({id:id(),title,time,dayType,description:'',notes:''});
  return {version:1,settings:{name:'Você',reference:'2026-12-21',referenceType:'work',workStart:'07:00',workEnd:'19:00',theme:'dark',accent:'#8b5cf6',studyDaily:2,studyWeekly:10},tasks:[],studies:[{id:id(),subject:'Estudo livre',topic:'Revisão e prática',date:'',time:'09:00',end:'10:30',goal:'90 minutos de foco',dayType:'off',notes:''},{id:id(),subject:'Estudo livre',topic:'Exercícios',date:'',time:'11:00',end:'12:00',goal:'Resolver exercícios',dayType:'off',notes:''}],gym:[{id:id(),title:'Treino de força',weekdays:'1,3,5',time:'16:00',duration:60,muscles:'Corpo todo',notes:''}],meals:[...['Café da manhã|06:00','Lanche da manhã|10:00','Almoço|12:00','Lanche da tarde|15:30','Jantar|20:00','Ceia|21:30'].map(s=>meal(...s.split('|'),'work')),...['Café da manhã|07:30','Lanche da manhã|10:30','Almoço|12:30','Lanche da tarde|16:00','Jantar|19:00','Ceia|21:30'].map(s=>meal(...s.split('|'),'off'))],routine:[...seed(routineWork,'work'),...seed(routineFree,'off')],goals:[],logs:{}};
}
export function load(){try {const raw=localStorage.getItem(KEY);if(!raw)return defaults();return validate(JSON.parse(raw));}catch(err){console.error('Falha ao carregar dados:',err);return defaults();}}
export function validate(v){
  // Validar o formato antes de substituir informações locais por um backup.
  if(!v||typeof v!=='object'||!v.settings||typeof v.settings!=='object'||!v.logs||typeof v.logs!=='object'||Array.isArray(v.logs))throw Error('Backup inválido: configurações ou histórico ausentes.');
  for(const name of ['tasks','studies','gym','meals','routine','goals']) if(!Array.isArray(v[name])||v[name].length>50000||v[name].some(x=>!x||typeof x!=='object'||typeof x.id!=='string'))throw Error(`Coleção inválida: ${name}.`);
  const fact=defaults();const settings={...fact.settings,...v.settings};
  if(!/^\d{4}-\d{2}-\d{2}$/.test(settings.reference)||!['work','off'].includes(settings.referenceType))throw Error('Data de referência inválida.');
  return {...fact,...v,version:1,settings};
}
export function save(state){try{localStorage.setItem(KEY,JSON.stringify(state));return true;}catch(err){console.error(err);return false;}}
export function downloadBackup(state){const blob=new Blob([JSON.stringify(state,null,2)],{type:'application/json'});const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download=`life-os-backup-${new Date().toISOString().slice(0,10)}.json`;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
