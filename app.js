const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const GROUPS=['Ранние яровые','Поздние яровые','Зимующие','Корнеотпрысковые','Корневищные','Стержнекорневые','Прочие'];
const defaultCritical=[
 {day:10,clean:77.66,weedy:96.90},{day:20,clean:85.32,weedy:85.96},
 {day:30,clean:89.23,weedy:77.13},{day:40,clean:93.62,weedy:72.00},
 {day:50,clean:97.13,weedy:66.34},{day:60,clean:100,weedy:56.14}
];
const defaultWeeds=[
 ['Galeopsis tetrahit (L.)',6.25,'Ранние яровые'],
 ['Chenopodium album (L.)',0,'Ранние яровые'],
 ['Matricaria discoidea (L.)',0,'Ранние яровые'],
 ['Amaranthus spp.',0,'Поздние яровые'],
 ['Echinochloa crus-galli (L.)',0,'Поздние яровые'],
 ['Setaria viridis (L.)',0,'Поздние яровые'],
 ['Ambrosia spp.',0,'Поздние яровые'],
 ['Galinsoga parviflora (Cav.)',0,'Поздние яровые'],
 ['Setaria pumila (L.)',0,'Поздние яровые'],
 ['Abutilon theophrasti Medik.',0,'Поздние яровые'],
 ['Solanum nigrum (L.)',0,'Поздние яровые'],
 ['Portulaca oleracea (L.)',0,'Поздние яровые'],
 ['Stellaria media (L.)',2.95,'Зимующие'],
 ['Galium aparine (L.)',0,'Зимующие'],
 ['Papaver rhoeas (L.)',0,'Зимующие'],
 ['Cirsium arvense (L.)',13.80,'Корнеотпрысковые'],
 ['Sonchus arvensis (L.)',0,'Корнеотпрысковые'],
 ['Convolvulus arvensis (L.)',0,'Корнеотпрысковые'],
 ['Coronilla varia (L.)',0,'Корнеотпрысковые'],
 ['Cynodon dactylon (L.)',5.28,'Корневищные'],
 ['Sorghum halepense (L.)',0,'Корневищные'],
 ['Asclepias syriaca (L.)',0,'Корневищные'],
 ['Melandrium dioicum (Mill.)',5.70,'Стержнекорневые'],
 ['Plantago major (L.)',0,'Стержнекорневые'],
 ['Rumex confertus Willd.',0,'Стержнекорневые']
];
let criticalData=load('aa_critical',defaultCritical), weedData=load('aa_weeds',defaultWeeds), manualData=load('aa_manual',[
 ['Поздние яровые',63.55],['Корнеотпрысковые',13.80],['Ранние яровые',6.25],['Стержнекорневые',5.70],['Корневищные',5.28],['Зимующие',2.95],['Прочие',2.47]
]);
let dictionary=load('aa_dictionary',Object.fromEntries(defaultWeeds.map(x=>[normalize(x[0]),x[2]])));
let criticalChart=null,weedChart=null,manualChart=null;
function load(k,f){try{return JSON.parse(localStorage.getItem(k))??structuredClone(f)}catch{return structuredClone(f)}}
function save(){localStorage.setItem('aa_critical',JSON.stringify(criticalData));localStorage.setItem('aa_weeds',JSON.stringify(weedData));localStorage.setItem('aa_manual',JSON.stringify(manualData));localStorage.setItem('aa_dictionary',JSON.stringify(dictionary))}
function toast(s){let t=$('#toast');t.textContent=s;t.classList.add('show');clearTimeout(toast.timer);toast.timer=setTimeout(()=>t.classList.remove('show'),2500)}
function normalize(s){return String(s||'').toLowerCase().replace(/[.,()]/g,'').replace(/\s+/g,' ').trim()}
function go(page){$$('.page').forEach(p=>p.classList.toggle('active',p.id==='page-'+page));$$('.nav-item').forEach(b=>b.classList.toggle('active',b.dataset.page===page));$('#crumb').textContent=({overview:'Обзор',critical:'Критический период',weeds:'Биологические группы'})[page];$('#sidebar').classList.remove('open');if(page==='critical')renderCritical();if(page==='weeds'){renderWeeds();renderDictionary()};window.scrollTo(0,0)}
$$('[data-page]').forEach(b=>b.addEventListener('click',()=>go(b.dataset.page)));
$$('[data-go]').forEach(b=>b.addEventListener('click',()=>go(b.dataset.go)));
$$('.module-card').forEach(b=>b.addEventListener('click',()=>go(b.dataset.go)));
$('#mobileMenu').onclick=()=>$('#sidebar').classList.toggle('open');

function renderCritical(){
 const body=$('#criticalTable tbody');body.innerHTML='';
 criticalData.forEach((r,i)=>{let tr=document.createElement('tr');tr.innerHTML=`<td><input type="number" step="1" min="0" value="${r.day}" data-i="${i}" data-k="day"></td><td><input type="number" step="0.01" value="${r.clean}" data-i="${i}" data-k="clean"></td><td><input type="number" step="0.01" value="${r.weedy}" data-i="${i}" data-k="weedy"></td><td><button class="remove-row" data-remove="${i}" title="Удалить">×</button></td>`;body.append(tr)});
 body.querySelectorAll('input').forEach(inp=>inp.onchange=()=>{criticalData[+inp.dataset.i][inp.dataset.k]=Number(inp.value);save();calculateCritical()});
 body.querySelectorAll('[data-remove]').forEach(b=>b.onclick=()=>{criticalData.splice(+b.dataset.remove,1);save();renderCritical()});
 calculateCritical();
}
function intersectionPoint(data){let d=[...data].filter(x=>Number.isFinite(+x.day)&&Number.isFinite(+x.clean)&&Number.isFinite(+x.weedy)).sort((a,b)=>a.day-b.day);for(let i=0;i<d.length-1;i++){let a=d[i],b=d[i+1],da=a.clean-a.weedy,db=b.clean-b.weedy;if(da===0)return a.day;if(da*db<0){let f=da/(da-db);return a.day+f*(b.day-a.day)}}if(d.length&&d[d.length-1].clean===d[d.length-1].weedy)return d[d.length-1].day;return null}
function calculateCritical(){
 let data=[...criticalData].sort((a,b)=>a.day-b.day),x=intersectionPoint(data);
 $('#intersection').textContent=x===null?'Не обнаружена':`${x.toFixed(1).replace('.',',')} дн.`;
 $('#intersectionNote').textContent=x===null?'Линии не пересекаются в заданном диапазоне':'Линейная интерполяция между соседними сроками';
 $('#cleanLast').textContent=data.length?`${Number(data[data.length-1].clean).toFixed(2)}%`:'—';
 $('#weedyLast').textContent=data.length?`${Number(data[data.length-1].weedy).toFixed(2)}%`:'—';
 $('#criticalExplanation').textContent=x===null?'В текущем диапазоне экспериментальных значений смена взаимного положения линий не обнаружена. Проверьте исходные данные или добавьте дополнительные сроки наблюдений.':'Расчётная точка пересечения получена линейной интерполяцией. Для научной интерпретации учитывайте методику эксперимента и фактические сроки наблюдений.';
 const labels=data.map(r=>r.day),ctx=$('#criticalChart');
 if(criticalChart)criticalChart.destroy();
 criticalChart=new Chart(ctx,{type:'line',data:{labels,datasets:[
 {label:'Чистый агроценоз',data:data.map(r=>r.clean),borderColor:'#367e55',backgroundColor:'#367e55',borderWidth:2.5,tension:.22,pointRadius:4,pointHoverRadius:6},
 {label:'Засорённый агроценоз',data:data.map(r=>r.weedy),borderColor:'#d28a43',backgroundColor:'#d28a43',borderWidth:2.5,tension:.22,pointRadius:4,pointHoverRadius:6}
 ]},options:{responsive:true,maintainAspectRatio:false,interaction:{mode:'index',intersect:false},plugins:{legend:{display:false},tooltip:{callbacks:{label:c=>`${c.dataset.label}: ${Number(c.raw).toFixed(2)}%`}}},scales:{x:{title:{display:true,text:$('#periodUnit').value},grid:{color:'#edf1ed'}},y:{beginAtZero:true,max:110,title:{display:true,text:'Урожайность, %'},grid:{color:'#edf1ed'}}}}});
 if(x!==null){criticalChart.options.plugins.annotation={};}
 $('#criticalChartSubtitle').textContent=`${$('#cropName').value} · сорт ${$('#varietyName').value}`;
}
$('#addCriticalRow').onclick=()=>{let max=Math.max(0,...criticalData.map(r=>+r.day));criticalData.push({day:max+10,clean:100,weedy:100});save();renderCritical()};
$('#updateCritical').onclick=()=>{criticalData.sort((a,b)=>a.day-b.day);save();calculateCritical();toast('Расчёт обновлён')};
$('#cropName').onchange=$('#varietyName').onchange=$('#periodUnit').onchange=calculateCritical;
$('#resetCritical').onclick=()=>{criticalData=structuredClone(defaultCritical);$('#cropName').value='Мята перечная';$('#varietyName').value='Розовская Арома';save();renderCritical();toast('Исходный пример восстановлен')};

function addTableRow(data,table,cols){let tr=document.createElement('tr');cols.forEach((c,j)=>{let td=document.createElement('td'),el;if(c.type==='select'){el=document.createElement('select');c.options.forEach(o=>{let op=document.createElement('option');op.textContent=o;op.value=o;el.append(op)});el.value=data[j]||c.options[0]}else{el=document.createElement('input');el.value=data[j]??'';el.type=c.type||'text';if(c.type==='number')el.step='0.01';if(c.className)el.className=c.className}td.append(el);tr.append(td)});let td=document.createElement('td'),rm=document.createElement('button');rm.className='remove-row';rm.textContent='×';rm.onclick=()=>{tr.remove();table.dispatchEvent(new Event('input',{bubbles:true}))};td.append(rm);tr.append(td);table.append(tr);return tr}
function renderWeeds(){
 let body=$('#weedsTable tbody');body.innerHTML='';
 weedData.forEach((r,i)=>{let tr=document.createElement('tr');tr.innerHTML=`<td><input class="name-input" value="${esc(r[0])}" data-i="${i}" data-k="0"></td><td><input type="number" min="0" step="0.01" value="${r[1]}" data-i="${i}" data-k="1"></td><td><select data-i="${i}" data-k="2">${GROUPS.map(g=>`<option ${g===r[2]?'selected':''}>${g}</option>`).join('')}</select></td><td><button class="remove-row" data-remove="${i}">×</button></td>`;body.append(tr)});
 body.querySelectorAll('input,select').forEach(el=>el.onchange=()=>{weedData[+el.dataset.i][+el.dataset.k]=el.dataset.k==='1'?Number(el.value):el.value;save()});
 body.querySelectorAll('[data-remove]').forEach(b=>b.onclick=()=>{weedData.splice(+b.dataset.remove,1);save();renderWeeds()});
}
function aggregate(rows){let sums={};rows.forEach(r=>{let g=r[2]||'Прочие';sums[g]=(sums[g]||0)+(Number(r[1])||0)});return Object.entries(sums).filter(x=>x[1]>0).sort((a,b)=>b[1]-a[1])}
function renderPatternLegend(target,entries){target.innerHTML=entries.map(([name,val],i)=>`<div class="legend-item"><span class="pattern p${i%7}"></span><span>${esc(name)}</span><b>${Number(val).toFixed(2).replace('.',',')}%</b></div>`).join('')}
function chartOptions(){return {responsive:true,maintainAspectRatio:false,plugins:{legend:{display:false},tooltip:{callbacks:{label:c=>`${c.label}: ${Number(c.raw).toFixed(2)}%`}}}}}
function buildWeedChart(){
 let entries=aggregate(weedData);if(!entries.length){toast('Нет значений для построения диаграммы');return}
 if(weedChart)weedChart.destroy();
 weedChart=new Chart($('#weedChart'),{type:'pie',data:{labels:entries.map(x=>x[0]),datasets:[{data:entries.map(x=>x[1]),backgroundColor:['#222','#555','#888','#aaa','#ccc','#eee','#777'],borderColor:'#fff',borderWidth:2,offset:2}]},options:chartOptions()});
 renderPatternLegend($('#weedLegend'),entries);toast('Группировка выполнена');
}
$('#addWeed').onclick=()=>{weedData.push(['Новое растение',0,'Прочие']);save();renderWeeds()};
$('#classifyWeeds').onclick=()=>{weedData.forEach(r=>{let g=dictionary[normalize(r[0])];if(g)r[2]=g});save();buildWeedChart()};
$('#resetWeeds').onclick=()=>{weedData=structuredClone(defaultWeeds);manualData=[['Поздние яровые',63.55],['Корнеотпрысковые',13.80],['Ранние яровые',6.25],['Стержнекорневые',5.70],['Корневищные',5.28],['Зимующие',2.95],['Прочие',2.47]];dictionary=Object.fromEntries(defaultWeeds.map(x=>[normalize(x[0]),x[2]]));save();renderWeeds();renderManual();renderDictionary();buildWeedChart();toast('Пример из документа загружен')};
function renderManual(){let body=$('#groupsTable tbody');body.innerHTML='';manualData.forEach((r,i)=>{let tr=document.createElement('tr');tr.innerHTML=`<td><input class="name-input" value="${esc(r[0])}" data-i="${i}" data-k="0"></td><td><input type="number" min="0" step="0.01" value="${r[1]}" data-i="${i}" data-k="1"></td><td><button class="remove-row" data-remove="${i}">×</button></td>`;body.append(tr)});body.querySelectorAll('input').forEach(el=>el.onchange=()=>{manualData[+el.dataset.i][+el.dataset.k]=el.dataset.k==='1'?Number(el.value):el.value;save();updateTotal()});body.querySelectorAll('[data-remove]').forEach(b=>b.onclick=()=>{manualData.splice(+b.dataset.remove,1);save();renderManual()});updateTotal()}
function updateTotal(){let total=manualData.reduce((s,r)=>s+(Number(r[1])||0),0);$('#manualTotal').textContent=total.toFixed(2).replace('.',',')+'%';let ok=Math.abs(total-100)<=0.5;$('#manualWarning').textContent=ok?'Сумма близка к 100%':`Отклонение от 100%: ${(total-100).toFixed(2).replace('.',',')} п.п.`;$('#manualWarning').className=ok?'total-ok':'total-warn'}
function buildManualChart(){let entries=manualData.map(r=>[r[0],Number(r[1])||0]).filter(r=>r[1]>0);if(!entries.length){toast('Добавьте значения для диаграммы');return}if(manualChart)manualChart.destroy();manualChart=new Chart($('#manualChart'),{type:'pie',data:{labels:entries.map(x=>x[0]),datasets:[{data:entries.map(x=>x[1]),backgroundColor:['#222','#555','#888','#aaa','#ccc','#eee','#777'],borderColor:'#fff',borderWidth:2,offset:2}]},options:chartOptions()});renderPatternLegend($('#manualLegend'),entries);toast('Диаграмма построена')}
$('#addGroup').onclick=()=>{manualData.push(['Новая группа',0]);save();renderManual()};
$('#buildManualChart').onclick=buildManualChart;
$$('.tab').forEach(b=>b.onclick=()=>{$$('.tab').forEach(t=>t.classList.toggle('active',t===b));$$('.tab-content').forEach(t=>t.classList.toggle('active',t.id==='tab-'+b.dataset.tab));if(b.dataset.tab==='manual'){renderManual();buildManualChart()}else buildWeedChart()});

function renderDictionary(){let list=$('#dictionaryList');list.innerHTML='';Object.entries(dictionary).sort((a,b)=>a[0].localeCompare(b[0])).forEach(([name,g])=>{let div=document.createElement('div');div.className='dictionary-entry';div.innerHTML=`<span>${esc(name)}</span><b>${esc(g)}</b>`;list.append(div)})}
$('#addDictionary').onclick=()=>{let name=prompt('Введите название сорного растения:');if(!name)return;let group=prompt('Введите биологическую группу:\n'+GROUPS.join('\n'),'Прочие');if(!group)return;dictionary[normalize(name)]=GROUPS.includes(group)?group:'Прочие';save();renderDictionary();toast('Соответствие добавлено')};

function esc(s){return String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function downloadBlob(blob,name){let a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)}
function exportXlsx(rows,name){if(!window.XLSX){toast('Библиотека Excel недоступна: проверьте интернет');return}let ws=XLSX.utils.aoa_to_sheet(rows),wb=XLSX.utils.book_new();XLSX.utils.book_append_sheet(wb,ws,'Данные');XLSX.writeFile(wb,name)}
function readFile(file,cb){let reader=new FileReader();reader.onload=e=>{try{let wb=XLSX.read(e.target.result,{type:'array'});cb(XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]],{header:1}).slice(1));}catch(err){toast('Не удалось прочитать файл')}};reader.readAsArrayBuffer(file)}
$('#importCritical').onclick=()=>$('#criticalFile').click();
$('#criticalFile').onchange=e=>{let f=e.target.files[0];if(!f)return;readFile(f,rows=>{criticalData=rows.filter(r=>r.length>=3).map(r=>({day:+r[0],clean:+r[1],weedy:+r[2]}));save();renderCritical();toast('Данные импортированы')})};
$('#exportCritical').onclick=()=>exportXlsx([['Срок, дни','Чистый агроценоз, %','Засорённый агроценоз, %'],...criticalData.map(r=>[r.day,r.clean,r.weedy])],'critical-period.xlsx');
$('#importWeeds').onclick=()=>$('#weedsFile').click();
$('#weedsFile').onchange=e=>{let f=e.target.files[0];if(!f)return;readFile(f,rows=>{weedData=rows.filter(r=>r[0]).map(r=>[String(r[0]),Number(r[1])||0,GROUPS.includes(r[2])?r[2]:(dictionary[normalize(r[0])]||'Прочие')]);save();renderWeeds();toast('Список импортирован')})};
$('#exportWeeds').onclick=()=>exportXlsx([['Вид растения','Частота встречаемости, %','Биологическая группа'],...weedData],'weed-species.xlsx');
$('#exportGroups').onclick=()=>exportXlsx([['Биологическая группа','Частота встречаемости, %'],...manualData],'weed-groups.xlsx');
function png(chart,name){if(!chart){toast('Сначала постройте график');return}chart.canvas.toBlob(b=>downloadBlob(b,name))}
$('#downloadCriticalPng').onclick=()=>png(criticalChart,'critical-period.png');
$('#downloadWeedPng').onclick=()=>png(weedChart,'weed-groups.png');
$('#downloadManualPng').onclick=()=>png(manualChart,'weed-groups-manual.png');
$('#downloadWeedSvg').onclick=()=>window.print();

renderCritical();renderWeeds();renderManual();renderDictionary();buildWeedChart();
