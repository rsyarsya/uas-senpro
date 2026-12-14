import {score,answer} from './quiz.mjs'
const $=s=>document.querySelector(s), main=$('main'), dialog=$('dialog')
const paths={
 menu:'M3 5h18M3 12h18M3 19h18',moon:'M20 15A9 9 0 0 1 9 3a9.2 9.2 0 1 0 11 12Z',
 sun:'M16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1',
 right:'M9 5l7 7-7 7',left:'M15 5l-7 7 7 7',down:'M5 9l7 7 7-7',
 mark:'M5 21V5q0-2 2-2h10q2 0 2 2v16l-7-5Z',close:'M6 6l12 12M6 18 18 6',yes:'M4 12l5 5L20 6',
 grid:'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z',
 book:'M6 3h13q2 0 2 2v14q0 2-2 2H6q-2 0-2-2V5q0-2 2-2ZM8 3v18M12 8h5m-5 4h3'
}
const icon=k=>`<svg aria-hidden="true" viewBox="0 0 24 24"><path d="${paths[k]}"/></svg>`
const esc=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const letters='ABCD'
const banks=await fetch('questions.json').then(r=>r.json()).catch(()=>{main.textContent='Soal gagal dimuat. Muat ulang halaman.'})
const state=JSON.parse(localStorage.getItem('senpro-v1')||'null')||{b:0,sections:[0,0,0,0],sessions:{},marks:{}}
const save=()=>localStorage.setItem('senpro-v1',JSON.stringify(state))
function theme(){
 document.body.classList.toggle('dark',!!state.dark)
 $('#theme').innerHTML=icon(state.dark?'sun':'moon')
}
theme()
$('#theme').onclick=()=>{state.dark=!state.dark;theme();save()}
$('#menu').innerHTML=icon('menu')
function drawer(open){
 $('aside').classList.toggle('open',open)
 $('#shade').hidden=!open
}
$('#menu').onclick=()=>drawer(true)
$('#shade').onclick=()=>drawer(false)
dialog.onclick=e=>{if(e.target===dialog)dialog.close()}
let b,s,bank,section,items,session,q,choices,result
const id=(i,j)=>i+'-'+j
function pick(i,j=state.sections[i],n){
 state.b=i
 state.sections[i]=j
 if(n!=null)(state.sessions[id(i,j)]??={choices:{}}).pos=n
 dialog.close();drawer(false);render();window.scrollTo(0,0)
}
function modal(title,body){
 $('#modal').innerHTML=`<div class="line"><h2>${title}</h2><button aria-label="Tutup" data-do="close">${icon('close')}</button></div>${body}`
 dialog.showModal()
}
function render(){
 b=state.b;s=state.sections[b];bank=banks[b];section=bank.sections[s];items=section.items
 session=state.sessions[id(b,s)]??={choices:{},pos:0}
 choices=session.choices;q=items[session.pos];result=score(items,choices)
 save()
 const counts=banks.map((bank,i)=>bank.sections.reduce((a,sec,j)=>a+Object.keys(state.sessions[id(i,j)]?.choices||{}).length,0))
 const total=counts.reduce((a,x)=>a+x,0)
 $('aside').innerHTML=`<div class="line"><h2>Bank soal</h2><button class="mobile" data-do="close" aria-label="Tutup">${icon('close')}</button></div>`+
 banks.map((bank,i)=>`<button class="bank ${b===i?'selected':''}" data-bank="${i}"><i>${icon('book')}</i><span>${bank.name}<small>${counts[i]} / ${i<2?200:100} soal</small></span></button>`).join('')+
 `<div class="overall"><div class="line">Progres total <b>${total} / 600</b></div><progress max="600" value="${total}"></progress></div>
 <button class="saved" data-do="saved">${icon('mark')} Soal ditandai <span>${Object.keys(state.marks).length}</span></button>`
 const top=`<div class="line top"><button data-do="sections" class="section"><small>Bagian ${s+1} dari ${bank.sections.length}</small><span>${section.name} ${icon('down')}</span></button>
 <button data-do="numbers" aria-label="Daftar soal" title="Daftar soal">${icon('grid')}</button></div>`
 if(!q&&result){
  const {wrong,percent}=result
  main.innerHTML=top+`<article><h2>Checkpoint</h2><h1>${percent}%</h1><p>${items.length-wrong.length} benar · ${wrong.length} salah</p>
  ${wrong.length?'<h3>Tinjau jawaban salah</h3>':''}
  ${items.map((x,i)=>wrong.includes(x.n)?`<button class="row" data-pos="${i}"><span>${x.n}. ${esc(x.text)}<small>Jawabanmu ${letters[choices[x.n]]} · Kunci ${letters[x.key]}</small></span>${icon('right')}</button>`:'').join('')}
  <footer><button data-do="reset">Ulangi bagian</button><button class="primary" data-do="nextSection">${s+1<bank.sections.length?'Bagian berikutnya':b<3?'Bank berikutnya':'Pilih bagian'}</button></footer></article>`
  return
 }
 const sel=choices[q.n],done=sel!=null,ok=sel===q.key,marked=state.marks[id(b,q.n)]
 main.innerHTML=top+`<article>
 <div class="line counter"><b>Soal ${session.pos+1} <span>dari ${items.length}</span></b>
 <progress value="${session.pos+1}" max="${items.length}"></progress>
 <button data-do="mark" aria-pressed="${!!marked}" aria-label="Tandai soal" title="Tandai soal">${icon('mark')}</button></div>
 <h1>${esc(q.text)}</h1><div class="options">
 ${q.options.map((a,k)=>{
 const cls=done?(k===q.key?'correct':k===sel?'incorrect':''):''
 return `<button class="option ${cls}" data-choice="${k}" ${done?'disabled':''}><i>${letters[k]}</i><span>${esc(a)}</span>${cls?icon(k===q.key?'yes':'close'):''}</button>`
 }).join('')}</div>
 ${done?`<section role="status"><b class="${ok?'good':'bad'}">${ok?'Benar!':'Belum tepat. Jawaban yang benar '+letters[q.key]+'.'}</b><div>${esc(q.why)}</div></section>`:''}
 <footer><button data-pos="${session.pos-1}" ${session.pos?'':'disabled'}>${icon('left')} Sebelumnya</button>
 <button class="primary" data-do="next" ${done?'':'disabled'}>${result?'Checkpoint':'Selanjutnya'} ${icon('right')}</button></footer></article>`
}
document.addEventListener('click',e=>{
 const btn=e.target.closest('button')
 if(!btn||btn.disabled)return
 const d=btn.dataset
 if(d.bank!=null)return pick(+d.bank)
 if(d.sec!=null)return pick(b,+d.sec)
 if(d.pos!=null)return pick(b,s,+d.pos)
 if(d.jump)return pick(...d.jump.split('-').map(Number))
 if(d.choice!=null){
  answer(choices,q.n,+d.choice);render()
  $('section').scrollIntoView({block:'nearest'})
  return
 }
 switch(d.do){
 case 'close':dialog.close();drawer(false);break
 case 'sections':
  modal(bank.name,bank.sections.map((sec,j)=>{
   const a=state.sessions[id(b,j)]?.choices||{}
   return `<button class="row ${s===j?'selected':''}" data-sec="${j}">${j+1}. ${sec.name}<small>${score(sec.items,a)?.percent!=null?score(sec.items,a).percent+'%':Object.keys(a).length+' / '+sec.items.length}</small></button>`
  }).join(''));break
 case 'numbers':
  modal('Nomor soal di PDF','<div class="numbers">'+items.map((x,i)=>`<button data-pos="${i}" class="${choices[x.n]==null?'':choices[x.n]===x.key?'correct':'incorrect'} ${q===x?'current':''}">${x.n}</button>`).join('')+'</div>'+(result?'<button data-do="next">Checkpoint</button>':''));break
 case 'mark':{
  const k=id(b,q.n)
  if(state.marks[k])delete state.marks[k]
  else state.marks[k]=[b,s,session.pos]
  render();break
 }
 case 'saved':
  drawer(false)
  modal('Soal ditandai',Object.values(state.marks).map(([i,j,n])=>{
   const x=banks[i].sections[j].items[n]
   return `<button class="row" data-jump="${i}-${j}-${n}"><span><small>${banks[i].name} · No. ${x.n}</small>${esc(x.text)}</span></button>`
  }).join('')||'<p>Belum ada soal yang ditandai.</p>');break
 case 'next':pick(b,s,result?items.length:session.pos+1<items.length?session.pos+1:items.findIndex(x=>choices[x.n]==null));break
 case 'reset':if(confirm('Hapus jawaban bagian ini dan mulai lagi?')){delete state.sessions[id(b,s)];pick(b,s)}break
 case 'nextSection':if(s+1<bank.sections.length)pick(b,s+1);else if(b<3)pick(b+1);else $('.section').click()
 }
})
document.addEventListener('keydown',e=>{
 if(e.key==='Escape')drawer(false)
 if(dialog.open||$('aside').classList.contains('open')||e.repeat||e.altKey||e.ctrlKey||e.metaKey)return
 if(/^[a-d]$/i.test(e.key))$('.options')?.children[letters.indexOf(e.key.toUpperCase())].click()
 if(e.key==='ArrowRight')$('[data-do=next]')?.click()
 if(e.key==='ArrowLeft')$('footer [data-pos]')?.click()
})
if(banks)render()
