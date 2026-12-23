// Giai đoạn 1: trang chương trình, trang topic 4 tab và mục Lưu trữ, đọc từ data/topics.json.
// Dùng các biến chung của study.html (screenEl, target, esc, roomNames, books, handbook20, personalDB, readPDF, officeView).
const FM21={topics:null,manifest:null,files:{}}
const TABS21=[['theory','Lý thuyết'],['practice','Ngân hàng đề'],['solutions','Lời giải'],['analysis','Đánh giá']]
const EXAM21=['mt','gens','vcb','bidv','cma']
const fm21json=u=>fetch(u).then(r=>{if(!r.ok)throw Error(u+' '+r.status);return r.json()})
function fm21Topics(){return FM21.topics||(FM21.topics=fm21json('data/topics.json'))}
function fm21Params(){return new URLSearchParams(location.hash.split('?')[1]||'')}
async function fm21Questions(chapters,goal){
 if(!FM21.manifest)FM21.manifest=fm21json('data/questions_manifest.json')
 const man=await FM21.manifest,files=man.filter(m=>m.chapters.some(c=>chapters.includes(c))).map(m=>m.file)
 const real='data/questions/vcb-2026-real.json';if(goal==='vcb'&&chapters.some(c=>c.startsWith('bank.')||c==='verbal.english')){files.push(real);if(!FM21.files[real])FM21.files[real]=Promise.all([fm21json(real),fm21json('data/vcb-2026-solutions.json').catch(()=>({}))]).then(([qs,sol])=>qs.map(q=>{const s=sol[q.id];if(!s)return q;const {answer,status,...ex}=s;return {...q,answer:q.answer||(status==='suggest'?answer:q.answer),explanation:ex}}))}
 const lists=await Promise.all(files.map(f=>FM21.files[f]||(FM21.files[f]=fm21json(f))))
 const seen=new Set()
 return lists.flat().filter(q=>q&&!seen.has(q.id)&&seen.add(q.id)&&chapters.includes(q.chapter)&&q.verification!=='disputed'&&(q.programs||[]).includes(goal))
}
function fm21Store(goal){try{return JSON.parse(localStorage.mt_bank_studio_v1||'{}').byProgram?.[goal]||{attempts:[],mistakes:{}}}catch{return {attempts:[],mistakes:{}}}}
function fm21Unverified(q){return !!q.unverifiedAnswer||q.verification==='unverified'}
function fm21Drill(goal,t,opt={}){
 const p=new URLSearchParams({goal,fromTopic:t.id||'',title:opt.title||fmDisplay(t,goal)});if(opt.ids)p.set('ids',opt.ids.join(','));else{p.set('ch',(opt.ch||t.chapters).join(','));p.set('n',opt.n||15)}
 return '#drill?'+p.toString()
}
function fm21Read(t){
 const b=t.handbook&&Object.values(handbook20).find(x=>x.path===t.handbook)
 if(!b)return {pages:0,label:t.status==='planned'?'Đang soạn':'Chưa có handbook'}
 const k='page23:'+b.path,p=localStorage[k+'@29:']||localStorage[k]
 return {pages:b.pages,scope:b.scope,done:localStorage[k+'done20']==='1',label:localStorage[k+'done20']==='1'?'Hoàn thành':p?'Đang đọc trang '+p:'Chưa học'}
}
function fm21Head(goal,active,extra=''){
 return '<nav class="tabs21 trio26" role="tablist" aria-label="Chế độ học">'+TABS21.filter(([k])=>k!=="solutions").map(([k,v])=>'<a role="tab" aria-selected="'+(k===active)+'" class="'+(k===active?'on':'')+'" href="'+extra.replace('{tab}',k)+'">'+(fm21Params().get('goal')==='case-mastery'&&k==='practice'?'Thực hành':v)+'</a>').join('')+'</nav>'
}
async function programPage(){
 const goal=target.value,tab=fm21Params().get('tab')||'theory'
 screenEl.innerHTML='<main class="desk20 fm21"><p>Đang tải lộ trình…</p></main>'
 let data;try{data=await fm21Topics()}catch(e){screenEl.innerHTML='<main class="desk20 fm21"><p>Không tải được bảng chủ đề. '+esc(e.message)+'</p></main>';return}
 if(!/^#(room|legacyRoom)/.test(location.hash)||target.value!==goal)return
 const prog=data.programs.find(p=>p.id===goal),list=data.topics.filter(t=>t.programs.includes(goal))
 const links=EXAM21.includes(goal)?[['#mock?goal='+goal,'MOCK TEST']]:[]


 screenEl.innerHTML='<main class="desk20 fm21"><a href="#home" class="lobby29"><span aria-hidden="true">←</span><i aria-hidden="true"></i>Góc học tập</a><div class="head21"><div><h1>'+esc(goal==='cma'?'FP&A':roomNames[goal]||prog?.name||goal)+'</h1></div><p class="links21">'+links.map(([h,v])=>'<a href="'+h+'">'+icon27(1)+v+'</a>').join('')+'</p></div>'
  +'<nav class="tabs21 big21 trio26" role="tablist" aria-label="Chế độ học">'+TABS21.filter(([k])=>k!=="solutions").map(([k,v])=>'<a role="tab" aria-selected="'+(k===tab)+'" class="'+(k===tab?'on':'')+'" href="#room?goal='+goal+'&tab='+k+'"><b>'+(goal==='case-mastery'&&k==='practice'?'Thực hành':v)+'</b></a>').join('')+'</nav><div id="pg21"></div></main>'
 decorate27(screenEl);const box=document.getElementById('pg21');if(EXAM21.includes(goal)&&tab!=='analysis')fm22Card(goal,list,box,tab)
 if(tab==='analysis'){screenEl.querySelector('.head21')?.remove();fmEvaluation26(box,null,goal);return}
 if(tab==='practice'&&EXAM21.includes(goal)&&!fm21Params().has('group')){
  const packs=document.createElement('div');box.after(packs);fmPacks(packs,goal).catch(()=>{})
 }
 if(!list.length){box.innerHTML='<p>Chưa có chủ đề cho lộ trình này.</p>';return}
 const areas=new Map();for(const t of list){const k=section27(t);if(!areas.has(k))areas.set(k,[]);areas.get(k).push(t)}
 let seriesCount=0
 if(tab!=='theory'&&['mt','gens'].includes(goal)){
  try{seriesCount=(await fm21Questions(['logic.series'],goal)).length}catch{box.textContent='Chưa tải được ngân hàng đề.';return}
  if(!box.isConnected)return
 }
 let n=0
 const row=t=>{
  n++;const q=t.id==='logic.series'&&['mt','gens'].includes(goal)?seriesCount:t.questions[goal]||0,r=fm21Read(t),planned=t.status==='planned',href='#topic?goal='+goal+'&id='+encodeURIComponent(t.id)+'&tab='+tab
  let right=''
  if(tab==='theory')right=(r.pages?r.pages+' trang':'')+'<small>'+r.label+'</small>'
  else if(tab==='practice')right=q?q+' câu<small>Chọn bộ câu →</small>':'<small>'+(caseIds27(goal,t.id).length?'Đề PDF':CASELAB21.includes(t.id)?'Bài có chấm':isLab21(t)?'Bài luyện cuối sách':'Chưa có câu')+'</small>'
  else if(tab==='solutions')right=q?q+' lời giải<small>Xem →</small>':'<small>Chưa có câu</small>'
  else right=''
  const lead=href
  const name=fmDisplay(t,goal)
  return '<a class="module20'+(planned?' planned21':'')+'" href="'+lead+'"><i>'+icon27([11,7,5,3,6,9,12,2,11,9][(n-1)%10])+'</i><span><strong>'+esc(name)+'</strong></span><span class="state20">'+right+'</span></a>'
 }
 box.innerHTML=fmGroups(areas,row,goal,tab)
}
async function topicPage(){
 const p=fm21Params(),goal=p.get('goal')||target.value,id=p.get('id'),tab=p.get('tab')||'theory'
 screenEl.innerHTML='<main class="desk20 fm21"><p>Đang tải chủ đề…</p></main>'
 const data=await fm21Topics(),t=data.topics.find(x=>x.id===id&&x.programs.includes(goal))
 if(!location.hash.startsWith('#topic'))return
 if(!t){screenEl.innerHTML='<main class="desk20 fm21"><a href="#room?goal='+goal+'">← Lộ trình</a><p>Không tìm thấy chủ đề.</p></main>';return}
 if(p.get('advance')==='1'){
  const list=data.topics.filter(x=>x.programs.includes(goal)),j=list.findIndex(x=>x.id===id),next=j>=0&&list[j+1]
  location.replace(next?'#topic?goal='+encodeURIComponent(goal)+'&id='+encodeURIComponent(next.id)+'&tab=theory':'#room?goal='+encodeURIComponent(goal))
  return
 }
 const base='#topic?goal='+goal+'&id='+encodeURIComponent(id)+'&tab={tab}'
 screenEl.innerHTML='<main class="desk20 fm21"><a href="#room?goal='+goal+'&tab='+tab+'">← '+esc(goal==='cma'?'FP&A':roomNames[goal]||goal)+'</a>　<small>'+esc(area27(goal,section27(t)))+'</small><h1 class="title21">'+esc(fmDisplay(t,goal))+'</h1>'+fm21Head(goal,tab,base)+'<div id="tp21"></div></main>'
 const box=document.getElementById('tp21');decorate27(screenEl);
 try{localStorage['fm-ui:recent']=JSON.stringify({goal,id,title:fmDisplay(t,goal),tab})}catch{}
 fmSteps(box,data,goal,t,tab);
 ({theory:topicTheory,practice:topicPractice,solutions:topicSolutions,analysis:fmEvaluation26}[tab]||topicTheory)(box,t,goal,p)
}
function fm21Docs(t,goal){return personalDB().then(db=>new Promise(ok=>{const r=db.transaction('docs').objectStore('docs').getAll();r.onsuccess=()=>{db.close();ok(r.result.filter(d=>(d.topic===t.id||d.lesson===t.id)&&(!d.goal||d.goal===goal)))};r.onerror=()=>{db.close();ok([])}})).catch(()=>[])}
function topicTheory(box,t,goal,p){
 const sub=p.get('sub')||'handbook',base='#topic?goal='+goal+'&id='+encodeURIComponent(t.id)+'&tab=theory&sub='
 box.innerHTML='<div class="sub21"><a class="'+(sub==='handbook'?'on':'')+'" href="'+base+'handbook">Handbook</a><a class="'+(sub==='extra'?'on':'')+'" href="'+base+'extra">Tài liệu chuyên đề</a><a class="'+(sub==='mine'?'on':'')+'" href="'+base+'mine">Sách tự nạp</a></div><div id="th21"></div>'
 const el=document.getElementById('th21')
 decorate27(box)
 if(sub==='extra'){
  el.innerHTML='<div class="extras27">'+specials27(t,goal)+'</div>'
  bindChecks27(el);return
 }
 if(sub==='handbook'){
  const r=fm21Read(t)
  el.innerHTML=t.handbook?'<section class="card21"><p><b>'+r.pages+' trang</b> · '+r.label+'</p><p><a class="go" href="'+encodeURI(t.handbook)+'" data-title="'+esc(fmDisplay(t,goal))+'">'+(r.done?'Đọc lại':'Đọc handbook')+'</a></p></section>'
   :'<section class="card21"><h2>Handbook</h2><p>'+(t.status==='planned'?'Topic này thuộc lộ trình đang soạn.':'Handbook cho topic này đang được soạn.')+'</p>'+(t.source?'<p><small>Nguồn dự kiến: '+esc(t.source)+'</small></p>':'')+'</section>'
  if(t.handbook){
   const b=document.createElement('button');b.type='button';b.textContent='Bản đọc dễ nhìn';b.className='readBtn26'
   b.onclick=()=>fmReadText26(t,goal)
   el.querySelector('.go').after(b)
  }
  el.insertAdjacentHTML('beforeend','<p class="note21"><a href="#archive?goal='+goal+'">Sách gốc & dữ liệu</a>　·　<a href="#mine?goal='+goal+'&topic='+encodeURIComponent(t.id)+'">＋ Nạp tài liệu</a></p>')
  return
 }
 el.innerHTML='<p>Đang đọc tài liệu đã nạp…</p>'
 fm21Docs(t,goal).then(docs=>{if(!el.isConnected)return;
  el.innerHTML='<section class="card21"><h2>Sách tự nạp</h2>'+(docs.length?'':'<p>Chưa có tài liệu nào gắn với bài này trong trình duyệt.</p>')+'<div id="my21"></div><p><a href="#mine?goal='+goal+'&topic='+encodeURIComponent(t.id)+'">＋ Nạp tài liệu vào bài này</a></p></section>'
  const list=document.getElementById('my21')
  for(const d of docs){const row=document.createElement('div');row.className='doc17';const b=document.createElement('button');b.innerHTML='<small>'+esc(d.file.name.split('.').pop().toUpperCase())+'</small><span>'+esc(d.title)+'</span>';b.onclick=()=>/\.pdf$/i.test(d.file.name)?readPDF(d.file,d.title,'personal'+d.id):officeView(d.file,d.title);row.append(b);list.append(row)}
   khoTopic(t,el)
 })
}
const CASELAB21=['case.11','case.21','cma.01','cma.02','cma.03','cma.04','cma.05','cma.06','cma.07'],isLab21=t=>/^(case|cma)\./.test(t.id)&&!!t.handbook
function caseNum(s){
 s=String(s).trim().replace(/[−–]/g,'-').replace(/[\s%]/g,'')
 if(s.includes(','))s=s.replace(/\./g,'').replace(',','.')
 else if(/^[-+]?[1-9]\d{0,2}(\.\d{3})+$/.test(s))s=s.replace(/\./g,'')
 return /^[-+]?\d+(\.\d+)?$/.test(s)?Number(s):NaN
}
async function caseLab(box,t,goal){
 const book='<section class="card21"><h2>Bài luyện trong handbook</h2><p>Phần cuối handbook có bài luyện kèm lời giải và một Master Case về Mộc Lam.</p><p><a class="go" href="'+encodeURI(t.handbook)+'" data-title="'+esc(t.title)+'">Mở handbook</a></p></section>'
 if(!CASELAB21.includes(t.id)){box.innerHTML=book;return}
 box.innerHTML='<p>Đang tải bài thực hành…</p>'
 let lab;try{lab=(await fm21json('data/case/labs.json'))[t.id]}catch{if(box.isConnected)box.innerHTML='<section class="card21"><p>Không tải được bài thực hành. Hãy tải lại trang.</p></section>'+book;return}
 if(!box.isConnected)return
 const key='caselab:'+t.id;let saved={};try{saved=JSON.parse(localStorage[key]||'{}')}catch{}
 const val=saved.values||[]
 box.innerHTML='<section class="card21"><h2>'+esc(lab.title)+'</h2>'+lab.brief.map(x=>'<p>'+esc(x)+'</p>').join('')+'<p class="row21">'+lab.files.map(([f,n])=>'<a href="data/case/'+f+'" download>'+esc(n)+' (CSV)</a>').join('')+'</p></section>'
  +'<form class="card21" id="lab21"><h2>Bài làm</h2>'+lab.items.map((it,i)=>'<div style="margin:0 0 16px"><label for="lab21-'+i+'">'+(i+1)+'. '+esc(it.q)+(it.unit?' ('+esc(it.unit)+')':'')+'</label><br>'+(it.options?'<select required id="lab21-'+i+'" style="width:100%;max-width:640px;padding:9px"><option value="">Chọn phương án</option>'+it.options.map((o,k)=>'<option value="'+k+'"'+(val[i]===String(k)?' selected':'')+'>'+esc(o)+'</option>').join('')+'</select>':'<input required id="lab21-'+i+'" inputmode="text" autocomplete="off" style="width:220px;max-width:100%;padding:9px" value="'+esc(val[i]||'')+'">')+'<div data-r="'+i+'" aria-live="polite"></div></div>').join('')+'<p class="row21"><button class="go">Chấm bài</button><button type="button" id="labreset21">Làm lại</button><b id="labscore21" role="status"></b></p></form>'+book
 const f=document.getElementById('lab21'),get=i=>document.getElementById('lab21-'+i).value
 f.onsubmit=e=>{e.preventDefault();let ok=0,done=0
  const missing=lab.items.findIndex((it,i)=>!get(i).trim()||!Number.isFinite(it.options?Number(get(i)):caseNum(get(i))))
  if(missing>=0){document.getElementById('labscore21').textContent='Hãy điền hợp lệ câu '+(missing+1);document.getElementById('lab21-'+missing).focus();return}
  lab.items.forEach((it,i)=>{const v=get(i),r=f.querySelector('[data-r="'+i+'"]');if(!v.trim()){r.innerHTML='<small>Chưa trả lời</small>';return}
   const n=it.options?Number(v):caseNum(v);if(Number.isNaN(n)){r.innerHTML='<small>Chưa đọc được số này. Ví dụ cách ghi: 1.250 hoặc -8,1</small>';return}
   done++;const good=it.options?n===it.a:Math.abs(n-it.a)<=it.tol+1e-9;if(good)ok++
   r.innerHTML='<p><i class="'+(good?'good21':'bad21')+'" style="padding:2px 8px;border-radius:6px;font-style:normal">'+(good?'Đúng':'Sai')+'</i> '+esc(it.why)+'</p>'})
  document.getElementById('labscore21').textContent=ok+'/'+lab.items.length+' đúng'+(done<lab.items.length?', còn '+(lab.items.length-done)+' câu chưa chấm':'')
  try{const item={values:lab.items.map((_,i)=>get(i)),ok,n:lab.items.length,at:Date.now()}
  localStorage[key]=JSON.stringify(item)
  const log='fm-labs:'+t.id,old=JSON.parse(localStorage[log]||'[]')
  if(saved.at&&!old.some(v=>v.at===saved.at))old.push(saved)
  old.push(item);localStorage[log]=JSON.stringify(old)}catch{}}
 document.getElementById('labreset21').onclick=()=>{localStorage.removeItem(key);caseLab(box,t,goal)}
}
function fmInline(s){
 if(typeof s!=='string'||!/[=×÷≈≥≤±√∑Σ^_+−$]/.test(s))return esc(s)
 try{return tokens13(s).map(([part,m])=>m?mathType(part,m!=='inline'):esc(part)).join('')}catch{return esc(s)}
}
function fm21Text(s){
 if(s==null)return ''
 if(typeof s!=='string')s=Array.isArray(s)?s.join('\n'):JSON.stringify(s)
 const lines=fmNumbers26(s).split('\n').map(fmInline),out=[];let ul=false
 for(const l of lines){if(/^\s*[-•]\s+/.test(l)){if(!ul){out.push('<ul>');ul=true}out.push('<li>'+l.replace(/^\s*[-•]\s+/,'')+'</li>')}else{if(ul){out.push('</ul>');ul=false}if(l.trim())out.push('<p>'+l+'</p>')}}
 if(ul)out.push('</ul>');return out.join('')
}
function fm21Table(tb){
 if(!tb)return ''
 const rows=Array.isArray(tb)?tb:Array.isArray(tb.rows)?[tb.columns||tb.headers||tb.header||[],...tb.rows]:null
 if(!rows)return '<p class="note21">Câu này có bảng dữ liệu. Mở trong phòng luyện để xem đầy đủ.</p>'
 return '<div class="tbl21">'+(tb.title?'<strong>'+esc(tb.title)+'</strong>':'')+'<table>'+rows.filter(r=>Array.isArray(r)&&r.length).map((r,i)=>'<tr>'+r.map(c=>i?'<td>'+esc(c)+'</td>':'<th>'+esc(c)+'</th>').join('')+'</tr>').join('')+'</table>'+(tb.note?'<p>'+esc(tb.note)+'</p>':'')+'</div>'
}
const EXPL21=[['answer','Đáp án'],['brief','Tóm tắt'],['note','Lưu ý về đáp án'],['foundation','Cơ sở lý thuyết'],['analysis','Đánh giá'],['method','Phương pháp'],['steps','Các bước'],['trap','Bẫy thường gặp'],['traps','Bẫy thường gặp'],['tip','Mẹo'],['source','Nguồn']]
function fm21Solution(q,docs){
 const ex=q.explanation||{},why=ex.why||(ex.options&&!Array.isArray(ex.options)?ex.options:null),unv=fm21Unverified(q),label=['A','B','C','D','E','F']
 const opts=(q.options||[]).map((o,i)=>'<li class="'+(o.id===q.answer?'ok21':'')+'"><b>'+label[i]+'.</b> '+(o.fig?fmVisuals.cell(o.fig,72,label[i]):'')+fmInline(o.text||'')+(o.id===q.answer?' <em>'+(unv?'Đáp án gợi ý':'Đáp án')+'</em>':'')+(why&&why[o.id]?'<div class="why21">'+fm21Text(why[o.id])+'</div>':'')+'</li>').join('')
 let body=''
 if(typeof ex==='string')body=fm21Text(ex)
 else for(const [k,v] of EXPL21)if(ex[k]&&(!Array.isArray(ex[k])||ex[k].length))body+='<h4>'+v+'</h4>'+(Array.isArray(ex[k])?'<ol>'+ex[k].map(s=>'<li>'+fmInline(s)+'</li>').join('')+'</ol>':fm21Text(typeof ex[k]==='string'?fmProse26(ex[k]):ex[k]))
 let saved={};try{saved=JSON.parse(localStorage['sol:'+q.id]||'{}')}catch{}
 const srcOpts='<option value="">Chọn tài liệu nguồn</option>'+docs.map(d=>'<option'+(saved.src===d.title?' selected':'')+'>'+esc(d.title)+'</option>').join('')+(saved.src&&!docs.some(d=>d.title===saved.src)?'<option selected>'+esc(saved.src)+'</option>':'')
 return (q.passage&&typeof q.passage==='string'?'<div class="pass21">'+fm21Text(q.passage)+'</div>':'')+'<div class="stem21">'+fmStem(q.id,fm21Text(q.stem))+'</div>'+(q.module==='cma'&&q.vi?'<details><summary>Bản dịch tiếng Việt</summary>'+fm21Text(q.vi.stem)+'</details>':'')+fm21Table(q.table)+((q.chart||q.figure)?'<div class="fmVisual">'+(q.figure?fmVisuals.figure(q.figure):'')+(q.chart?fmVisuals.chart(q.chart,'vi-VN',false,q.id):'')+'</div>':'')
  +'<ol class="opts21" type="A">'+opts+'</ol>'+(unv?'<p class="unv21">CHƯA XÁC MINH</p>':'')+(body?'<div class="ex21">'+body+'</div>':'<p class="note21">Câu này chưa có lời giải chi tiết.</p>')
  +'<form class="add21" data-q="'+esc(q.id)+'"><h4>Cập nhật bổ sung theo tài liệu được nạp</h4>'+(saved.text?'<div class="saved21">'+fm21Text(saved.text)+'<p class="src21">'+esc([saved.src,saved.page&&'tr. '+saved.page].filter(Boolean).join(', ').toUpperCase())+'</p></div>':'')
  +'<textarea rows="3" placeholder="Ghi phần bổ sung, trích từ tài liệu bạn đã nạp">'+esc(saved.text||'')+'</textarea><div class="row21"><select aria-label="Tài liệu nguồn">'+srcOpts+'</select><input aria-label="Trang" placeholder="Trang" value="'+esc(saved.page||'')+'" size="6"><button>Lưu bổ sung</button></div></form>'
}
async function topicSolutions(box,t,goal,p){
 box.innerHTML='<p>Đang tải lời giải…</p>'
 const [qs,docs]=await Promise.all([fm21Questions(t.chapters,goal),fm21Docs(t,goal)]);if(!box.isConnected)return;const st=fm21Store(goal),last=new Map()
 for(const a of st.attempts||[])if(a.picked)last.set(a.qid,a.ok)
 if(!qs.length){box.innerHTML='<section class="card21"><p>'+(isLab21(t)?'Đáp án của các bài luyện nằm ở phần cuối <a href="'+encodeURI(t.handbook)+'" data-title="'+esc(t.title)+'">handbook</a>.'+(CASELAB21.includes(t.id)?' Bài thực hành có dữ liệu hiện cách tính sau khi bấm Chấm bài.':''):'Topic này chưa có câu hỏi.')+'</p></section>';return}
 box.innerHTML='<div class="filters21"><select id="f21" aria-label="Lọc câu"><option value="all">Tất cả ('+qs.length+')</option><option value="wrong">Làm sai lần gần nhất ('+qs.filter(q=>last.get(q.id)===false).length+')</option><option value="todo">Chưa làm ('+qs.filter(q=>!last.has(q.id)).length+')</option><option value="unv">CHƯA XÁC MINH ('+qs.filter(fm21Unverified).length+')</option><option value="added">Có bổ sung</option></select><input id="s21" placeholder="Tìm trong đề bài…" aria-label="Tìm câu"></div><div id="ql21"></div><p><button id="more21" hidden>Xem thêm</button></p>'
 const f=document.getElementById('f21'),s=document.getElementById('s21'),ql=document.getElementById('ql21'),more=document.getElementById('more21'),focus=p.get('q')
 let shown=0,pool=[]
 const tag=q=>last.get(q.id)===false?'<i class="bad21">Sai</i>':last.get(q.id)?'<i class="good21">Đúng</i>':''
 function page(){const part=pool.slice(shown,shown+20);shown+=part.length
  ql.insertAdjacentHTML('beforeend',part.map(q=>'<details class="q21" id="q21-'+esc(q.id)+'"'+(q.id===focus?' open':'')+'><summary><span>'+esc(String(q.stem||'').replace(/\s+/g,' ').slice(0,150))+'</span>'+tag(q)+(fm21Unverified(q)?'<i class="unvTag21">CHƯA XÁC MINH</i>':'')+'</summary><div class="qb21" data-q="'+esc(q.id)+'"></div></details>').join(''))
  more.hidden=shown>=pool.length}
 function run(){const term=norm(s.value.trim())
  pool=qs.filter(q=>({all:1,wrong:last.get(q.id)===false,todo:!last.has(q.id),unv:fm21Unverified(q),added:!!localStorage['sol:'+q.id]}[f.value])&&(!term||norm(String(q.stem)).includes(term)))
  if(focus){const i=pool.findIndex(q=>q.id===focus);if(i>0)pool.unshift(...pool.splice(i,1))}
  ql.innerHTML=pool.length?'':'<p>Không có câu phù hợp.</p>';shown=0;page()}
 ql.addEventListener('toggle',e=>{const d=e.target;if(!d.open)return;const b=d.querySelector('.qb21');if(!b.innerHTML)b.innerHTML=fm21Solution(qs.find(q=>q.id===b.dataset.q),docs)},true)
 ql.addEventListener('submit',e=>{e.preventDefault();const fm=e.target,id=fm.dataset.q,text=fm.querySelector('textarea').value.trim(),src=fm.querySelector('select').value,pg=fm.querySelector('input').value.trim()
  if(!text){localStorage.removeItem('sol:'+id)}else if(!src){alert('Hãy chọn tài liệu nguồn cho phần bổ sung.');return}else localStorage['sol:'+id]=JSON.stringify({text,src,page:pg,at:new Date().toISOString().slice(0,10)})
  const b=fm.closest('.qb21');b.innerHTML=fm21Solution(qs.find(q=>q.id===id),docs)})
 f.onchange=s.oninput=run;more.onclick=page;run()
 if(focus){const d=document.getElementById('q21-'+focus);if(d){d.open=true;d.scrollIntoView({block:'start'})}}
}
function archivePage(){
 const goal=fm21Params().get('goal')||target.value
 screenEl.innerHTML='<main class="desk20 fm21"><p>Đang tải Lưu trữ…</p></main>'
 fm21Topics().then(data=>{
  if(!location.hash.startsWith('#archive')||target.value!==goal)return
  const ts=data.topics.filter(t=>t.programs.includes(goal)),seen=new Set(),groups=new Map()
  const add=(g,file,title)=>{if(!file||seen.has(file))return;seen.add(file);if(!groups.has(g))groups.set(g,[]);groups.get(g).push([file,title])}
  for(const t of ts)add('Sách gốc theo topic',t.legacyBook,t.title)
  for(const a of books)if(a[3]?.includes(goal)&&a[6]!=='Giáo trình mới'&&!String(a[4]).startsWith('Handbook20/'))add(a[6]||'Giáo trình',a[4],a[1])
  const body=[...groups].map(([g,items])=>'<details class="shelf19"'+(groups.size<3?' open':'')+'><summary>'+esc(g)+'<small>'+items.length+' tài liệu</small></summary><div>'+items.map(([f,title])=>'<div class="doc17"><a href="'+encodeURI(f)+'" data-title="'+esc(title)+'" target="_blank"><small>'+esc(f.split('.').pop().toUpperCase())+'</small><span>'+esc(title)+'</span></a></div>').join('')+'</div></details>').join('')
  screenEl.innerHTML='<main class="desk20 fm21"><a href="#room?goal='+goal+'">← '+esc(roomNames[goal]||goal)+'</a><h1>Sách gốc & dữ liệu</h1>'+(['case-mastery','cma'].includes(goal)?'<section class="card21"><h2>Dữ liệu thực hành</h2>'+(goal==='cma'?[['cma-microsoft.csv','Microsoft: doanh thu và lợi nhuận, năm tài chính 2025–2026'],['cma-forecast.csv','Số thực tế và hai bộ dự báo']]:[['promo-users.csv','Khuyến mãi: khách và nhóm thử'],['promo-orders.csv','Khuyến mãi: đơn hàng'],['promo-refunds.csv','Khuyến mãi: khoản hoàn'],['capacity-sensitivity.csv','Mở rộng công suất: bảng đối chiếu']]).map(([f,n])=>'<div class="doc17"><a href="data/case/'+f+'" download><small>CSV</small><span>'+n+'</span></a></div>').join('')+'</section>':'')+(body||(['case-mastery','cma'].includes(goal)?'':'<p>Chưa có tài liệu lưu trữ.</p>'))+'<section id="kho21"></section></main>'
  if(['mt','gens','bidv','vcb'].includes(goal))document.getElementById('kho21').insertAdjacentHTML('beforebegin','<a class="pdf27" href="#lab?goal='+goal+'">'+icon27(5)+'Mục lục chuyên đề gốc →</a>')
  khoArchive(goal,document.getElementById('kho21'))
 })
}

function fmDisplay(t,g){
 return ['mt','gens','case-mastery','cma'].includes(g)&&t.titleEn?t.titleEn:t.title
}
function fmGroups(areas,row,goal,tab){
 const entries=Array.from(areas), p=fm21Params(), group=p.get('group')
 if(entries.length<2)return '<div class="modules20">'+entries.flatMap(([,ts])=>ts).map(row).join('')+'</div>'
 const link='#room?goal='+encodeURIComponent(goal)+'&tab='+tab
 if(group!==null&&/^\d+$/.test(group)&&entries[group]){
  const [name,items]=entries[group]
  return '<div class="fmRow"><h2>'+esc(area27(goal,name))+'</h2><a href="'+link+'">Tất cả nhóm ↑</a></div><div class="modules20">'+items.map(row).join('')+'</div>'
 }
 return '<div class="fmAreas">'+entries.map(([name,items],n)=>
 '<a href="'+link+'&group='+n+'"><div><b>'+icon27([6,12,3,5,7,11][n]||0)+String(n+1).padStart(2,'0')+'</b><strong>'+esc(area27(goal,name))+'</strong><span>'+items.length+(tab==='practice'?' gói':' bài')+'　→</span></div><img alt="" src="fm-ui/art/'+encodeURIComponent(goal)+'-'+n+'.webp"></a>').join('')+'</div>'
}
function fmSteps(box,data,goal,t,tab){
 const items=data.topics.filter(v=>v.programs.includes(goal)),index=items.findIndex(x=>x.id===t.id)
 if(index<0)return
 const group=Array.from(new Set(items.map(section27))).indexOf(section27(t))
 const room='#room?goal='+encodeURIComponent(goal)+'&tab='+(tab==='practice'?'practice':'theory')
 const path=(id,mode)=>'#topic?goal='+encodeURIComponent(goal)+'&id='+encodeURIComponent(id)+'&tab='+mode
 const parent=box.closest('main'),back=parent.querySelector('a')
 back.href=room+'&group='+group
 const next=items[index+1]
 const jump=next?'<a class="go" href="'+path(next.id,'theory')+'">Bài tiếp theo　→</a>':'<a class="go" href="'+room+'">Về chương trình →</a>'
 const practice=goal==='case-mastery'?'Thực hành':'Ngân hàng đề'
 const actions={
  theory:'<a class="go" href="'+path(t.id,'practice')+'">'+practice+'　→</a>',
  practice:goal==='case-mastery'?'<a href="'+path(t.id,'solutions')+'">Lời giải</a>'+jump:'<a href="'+path(t.id,'theory')+'">← Đọc lại</a>',
  solutions:'<a href="'+path(t.id,'practice')+'">Luyện lại</a>'+jump,
  analysis:'<a href="'+path(t.id,'practice')+'">Luyện lại</a><a href="'+path(t.id,'solutions')+'">Lời giải</a>'+jump
 }
 box.insertAdjacentHTML('afterend','<nav class="fmRow fmNext" aria-label="Điều hướng bài học">'+(actions[tab]||'')+'</nav>')
}

function section27(t){
 const id=t.id,n=Number(id.split('.')[1])
 if(id.startsWith('case.'))return n<=3?'Case Foundations':n<=7?'Market & Strategy':n<=13?'Marketing & Sales':n<=18?'Finance & M&A':n<=21?'Operations':'Execution & Presentation'
 if(id.startsWith('cma.'))return n<=2?'Finance Foundations':[3,4,6].includes(n)?'Analytics & Forecasting':'Business Partnering'
 if(/^(bidv|vcb)-/.test(id)){
  const k=id.split('-')[1]
  return ({product:'Sản phẩm và dịch vụ',pay:'Sản phẩm và dịch vụ',econ:'Kinh tế và tài chính',corpfin:'Kinh tế và tài chính',acct:'Kinh tế và tài chính',calc:'Tín dụng và thẩm định',credit:'Tín dụng và thẩm định',appraisal:'Tín dụng và thẩm định',security:'Tín dụng và thẩm định',law:'Pháp luật và tuân thủ',ethics:'Pháp luật và tuân thủ',reading:'Đọc hiểu và tiếng Anh',eng:'Đọc hiểu và tiếng Anh',sjt:'Tình huống và làm việc nhóm',team:'Tình huống và làm việc nhóm'})[k]||t.area
 }
 return t.area
}
