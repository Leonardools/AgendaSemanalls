// Busca e filtros de compromissos preservam os registros originais.
import {instances,isoDate,addDay} from './schedule.js';
import {header,entry,empty,esc} from './ui.js';
export function renderTasks(state,view){let items=[];const start=view.taskDate||isoDate();for(let d=0;d<30;d++)items.push(...instances(state,'tasks',addDay(start,d)));
 if(view.taskCategory)items=items.filter(x=>x.category===view.taskCategory);
 if(view.taskQuery)items=items.filter(x=>`${x.title} ${x.description} ${x.notes}`.toLowerCase().includes(view.taskQuery.toLowerCase()));
 if(view.onlyLate) items=items.filter(x=>x.status==='pending'&&(x.date+'T'+x.time)<(isoDate()+'T'+new Date().toTimeString().slice(0,5)));
 return `${header('Seus compromissos','Organize, encontre e acompanhe até 30 dias a partir da data filtrada.','tasks')}<div class="card"><div class="filter-row"><label>Início do período<input id="task-date" type="date" value="${esc(start)}"></label><label>Categoria<select id="task-category"><option value="">Todas</option>${['Pessoal','Trabalho','Estudos','Saúde','Lazer','Outro'].map(c=>`<option ${view.taskCategory===c?'selected':''}>${c}</option>`).join('')}</select></label><label>Pesquisar<input id="task-query" type="search" placeholder="Nome, descrição..." value="${esc(view.taskQuery||'')}"></label><label class="checkline"><input id="task-late" type="checkbox" ${view.onlyLate?'checked':''}> Só atrasados</label></div>${items.length?items.sort((a,b)=>(a.date+a.time).localeCompare(b.date+b.time)).map(x=>entry(x)).join(''):empty('Nenhum compromisso neste filtro.')}</div>`;
}
