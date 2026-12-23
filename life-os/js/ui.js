// Componentes reutilizáveis: toda string fornecida pelo usuário é escapada antes de entrar no HTML.
import {dateLabel,overdue} from './schedule.js';
export const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export const titles={dashboard:'Dashboard',routine:'Minha Rotina',calendar:'Calendário',schedule:'Escala 12x36',tasks:'Compromissos',studies:'Central de Estudos',gym:'Minha Academia',meals:'Minha Alimentação',goals:'Metas e Hábitos',reports:'Relatórios',settings:'Configurações'};
export const icons={dashboard:'layout-dashboard',routine:'list-checks',calendar:'calendar-days',schedule:'calendar-range',tasks:'check-square',studies:'book-open',gym:'dumbbell',meals:'utensils',goals:'target',reports:'chart-no-axes-column',settings:'settings'};
export const collectionNames={tasks:'Compromisso',studies:'Sessão de estudo',gym:'Treino',meals:'Refeição',routine:'Rotina',goals:'Meta'};
export const label=i=>i.title||i.subject||'Sem título';
export const badge=s=>`<span class="badge ${s}">${({done:'Concluído',pending:'Pendente',missed:'Não realizado'})[s]||s}</span>`;
export const icon=n=>`<i data-lucide="${n}"></i>`;
export const button=(text,action,attrs='',kind='btn')=>`<button type="button" class="${kind}" data-action="${action}" ${attrs}>${text}</button>`;
export const header=(title,description,collection)=>`<div class="section-head"><div><h2>${title}</h2><p>${description}</p></div>${collection?button(`${icon('plus')} Novo registro`,'add',`data-collection="${collection}"`,'btn primary'):''}</div>`;
export function entry(item,{compact=false}={}){
  const title=esc(label(item));const hint=[item.time,item.end&&`até ${item.end}`,item.category,item.topic,item.muscles,item.description,item.goal,item.notes].filter(Boolean).map(esc).join(' · ');
  const late=overdue(item,item.date)?'late':'';
  return `<article class="entry ${late}"><div class="entry-main"><div class="entry-time">${esc(item.time||'•')}</div><div class="entry-copy"><h4>${title}</h4><p>${hint||esc(dateLabel(item.date))}</p><div class="small-note">${esc(item.date||'')} ${late?'· Atrasado':''}</div></div></div><div class="entry-actions">${badge(item.status)}<div class="tiny-actions">${button(icon('check'),'status',`data-collection="${item.collection}" data-id="${esc(item.id)}" data-date="${item.date}" data-status="done" title="Concluir"`,'mini success')}${button(icon('clock'),'status',`data-collection="${item.collection}" data-id="${esc(item.id)}" data-date="${item.date}" data-status="pending" title="Pendente"`,'mini')}${button(icon('x'),'status',`data-collection="${item.collection}" data-id="${esc(item.id)}" data-date="${item.date}" data-status="missed" title="Não realizado"`,'mini danger')}${!compact?button(icon('pencil'),'edit',`data-collection="${item.collection}" data-id="${esc(item.id)}"`,'mini'):''}</div></div></article>`;
}
// Esquemas dirigem tanto o formulário quanto a validação dos diversos módulos.
const text=(key,label,required=true)=>({key,label,type:'text',required});
const time=(key,label,required=true)=>({key,label,type:'time',required});
const date=(key,label,required=true)=>({key,label,type:'date',required});
const opts=(key,label,options)=>({key,label,type:'select',options});
const notes={key:'notes',label:'Observações',type:'textarea'};
export const schemas={
 tasks:[text('title','Nome'),text('description','Descrição',false),date('date','Data'),time('time','Início'),time('end','Fim',false),opts('category','Categoria',['Pessoal','Trabalho','Estudos','Saúde','Lazer','Outro']),opts('priority','Prioridade',['Alta','Média','Baixa']),opts('repeat','Recorrência',[['none','Não repetir'],['daily','Diariamente'],['weekly','Semanalmente'],['work','Dias de trabalho'],['off','Dias de folga']]),notes],
 studies:[text('subject','Matéria'),text('topic','Assunto'),date('date','Data específica (opcional)',false),time('time','Início'),time('end','Término'),text('goal','Meta de estudo',false),opts('dayType','Quando não houver data',[['off','Folga'],['work','Trabalho'],['all','Todos os dias']]),notes],
 gym:[text('title','Tipo de treino'),text('weekdays','Dias da semana: 0=dom,1=seg,...6=sáb'),time('time','Horário'),{key:'duration',label:'Duração prevista (min)',type:'number',min:1,max:600,required:true},text('muscles','Grupo muscular',false),notes],
 meals:[text('title','Nome da refeição'),time('time','Horário'),text('description','Descrição',false),opts('dayType','Tipo de dia',[['work','Trabalho'],['off','Folga'],['all','Todos']]),notes],
 routine:[text('title','Atividade'),time('time','Horário'),opts('dayType','Tipo de dia',[['work','Trabalho'],['off','Folga'],['all','Todos']]),notes],
 goals:[text('title','Nome da meta'),text('description','Descrição',false),{key:'target',label:'Meta numérica',type:'number',min:1,max:100000,required:true},opts('period','Periodicidade',['Diária','Semanal','Mensal','Total']),text('unit','Unidade (ex: horas, vezes, páginas)',false),notes]
};
export function form(collection,existing={},selectedDate){
  const inputs=schemas[collection].map(field=>{
    const value=existing[field.key]??(field.key==='date'?selectedDate||'':field.key==='repeat'?'none':field.key==='dayType'?'off':field.key==='priority'?'Média':'');
    const id=`f-${field.key}`;let input='';
    if(field.type==='select')input=`<select name="${field.key}" id="${id}">${field.options.map(o=>{const [v,t]=Array.isArray(o)?o:[o,o];return `<option value="${esc(v)}" ${String(value)===v?'selected':''}>${esc(t)}</option>`;}).join('')}</select>`;
    else if(field.type==='textarea')input=`<textarea id="${id}" name="${field.key}" rows="3">${esc(value)}</textarea>`;
    else input=`<input id="${id}" name="${field.key}" type="${field.type}" ${field.required?'required':''} ${field.min!==undefined?`min="${field.min}" max="${field.max}"`:''} value="${esc(value)}">`;
    return `<label class="field"><span>${field.label}${field.required?' *':''}</span>${input}</label>`;
  }).join('');
  return `<div class="modal-backdrop" data-action="close"><section class="modal" role="dialog" aria-modal="true" aria-labelledby="modal-title"><div class="modal-head"><h2 id="modal-title">${existing.id?'Editar':'Adicionar'} ${collectionNames[collection]}</h2>${button('✕','close','','icon-btn')}</div><form id="entity-form" data-collection="${collection}" data-id="${esc(existing.id||'')}"><div class="form-grid">${inputs}</div><div id="form-error" class="form-error" role="alert"></div><div class="modal-footer">${existing.id?button('Excluir','delete',`data-collection="${collection}" data-id="${esc(existing.id)}"`,'btn danger'):''}<button type="button" class="btn" data-action="close">Cancelar</button><button class="btn primary" type="submit">Salvar alterações</button></div></form></section></div>`;
}
export const empty=(text='Nenhum registro por aqui ainda.')=>`<div class="empty">${icon('inbox')}<p>${text}</p></div>`;
export const stat=(name,value,sub,ico)=>`<div class="stat card"><div class="stat-icon">${icon(ico)}</div><small>${name}</small><strong>${value}</strong><span>${sub}</span></div>`;
