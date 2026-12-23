// Testes automatizados sem frameworks ou dependências extras.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {monthGrid,clampMonth} from '../js/calendar.js';
import {dayNumber,addDay,workType,occurs} from '../js/schedule.js';
const settings={reference:'2026-12-21',referenceType:'work'};
test('108 meses têm início e fim exatos',()=>{
 for(let year=2027;year<=2035;year++)for(let month=0;month<12;month++){
  const {first,days,cells}=monthGrid(year,month);
  assert.equal(first,new Date(year,month,1).getDay());
  assert.equal(days,new Date(year,month+1,0).getDate());
  assert.equal(cells[first],1);
  assert.equal(cells.at(-1),days);
  assert.equal(cells.filter(x=>x!==null).length,days);
 }
});
test('fevereiro bissexto e limites da navegação',()=>{
 assert.equal(monthGrid(2028,1).days,29);
 assert.equal(monthGrid(2032,1).days,29);
 assert.equal(monthGrid(2027,1).days,28);
 assert.deepEqual(clampMonth(2026,11),{year:2027,month:0});
 assert.deepEqual(clampMonth(2036,0),{year:2035,month:11});
});
test('escala alterna com simetria nos dias negativos',()=>{
 assert.equal(workType('2026-12-21',settings),'work');
 assert.equal(workType('2026-12-22',settings),'off');
 assert.equal(workType('2026-12-23',settings),'work');
 assert.equal(workType('2026-12-20',settings),'off');
 assert.equal(workType('2035-12-31',settings),workType(addDay('2035-12-31',-2),settings));
 assert.equal(dayNumber(addDay('2026-12-21',10000))-dayNumber('2026-12-21'),10000);
});
test('recorrência por escala e semanal',()=>{
 const task={date:'2026-12-21',repeat:'work'};
 assert.equal(occurs(task,'tasks','2026-12-23',settings),true);
 assert.equal(occurs(task,'tasks','2026-12-24',settings),false);
 task.repeat='weekly';
 assert.equal(occurs(task,'tasks','2026-12-28',settings),true);
 assert.equal(occurs(task,'tasks','2026-12-29',settings),false);
});
