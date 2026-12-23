// New sets only reference existing questions. Presets retain their exact IDs, order and scoring.
function blend27(pool,n,seed){
 const next=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
 const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(next()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
 const groups=new Map(),result=[]
 for(const q of pool){if(!groups.has(q.chapter))groups.set(q.chapter,[]);groups.get(q.chapter).push(q.id)}
 for(const a of groups.values())shuffle(a)
 while(result.length<n){
  const bins=shuffle([...groups.values()].filter(a=>a.length))
  if(!bins.length)break
  for(const bin of bins)if(result.length<n)result.push(bin.pop())
 }
 return shuffle(result)
}
function catalog27(g,m,prog,pool){
 const sets=m.sets[g]?.sets||m.mocks[g]?.mocks||[]
 const list=sets.map(s=>({no:s.no,parts:s.qids?[{id:'all',name:'MOCK TEST',ids:s.qids,minutes:prog.duration}]:prog.rounds.map(r=>({id:r.id,name:r.name||r.nameVi,minutes:r.duration,weighted:!!r.weighted,...(r.kind==='case'?{caseId:s.rounds[r.id]}:{ids:s.rounds[r.id]})}))}))
 for(let i=1;i<=24&&pool.length>=45;i++)list.push({no:list.length+1,mix:true,parts:[{id:'mixed',name:'Đề trộn',ids:blend27(pool,45,i*971),minutes:54}]})
 return list
}
async function mockRoute27(){
 const p=fm21Params(),g=p.get('goal'),url=location.hash
 if(!EXAM21.includes(g)){location.replace('#home');return}
 if(p.has('attempt'))return fmPracticePage()
 screenEl.innerHTML='<main class="desk20 fm21" id="shelf27">Đang tải MOCK TEST…</main>'
 const box=$('shelf27'),base='#mock?goal='+g,back='#room?goal='+g,key='fm-ui:mix:'+g
 try{
 const [data,m,b]=await Promise.all([fm21Topics(),fm21json('data/mocks.json'),fm21json('data/programs.json')])
 const topics=data.topics.filter(t=>t.programs.includes(g)),prog=b.programs.find(x=>x.id===g)
 const qs=(await fm21Questions([...new Set(topics.flatMap(t=>t.chapters))],g)).filter(fmValid)
 if(!box.isConnected||location.hash!==url)return
 const list=catalog27(g,m,prog,qs)
 const custom=JSON.parse(localStorage.getItem(key)||'[]')
 for(const c of custom)list.push({no:list.length+1,mix:true,parts:[c]})
 const sessions=fm21Store(g).sessions||[],label=x=>'MOCK TEST '+String(x.no).padStart(2,'0')
 const latest=(s,r)=>sessions.filter(a=>a.kind==='mock'&&a.mockNo===s.no&&(a.roundId||'all')===r.id).sort((a,b)=>b.startedAt-a.startedAt)[0]
 const s=list.find(x=>x.no===Number(p.get('no'))),part=s?.parts.find(r=>r.id===p.get('round'))
 if(part){
  const a=latest(s,part)
  if(a&&!p.has('new')){p.set('attempt',a.id);history.replaceState(null,'','#mock?'+p);return fmPracticePage()}
  return fmPracticePage({programId:g,kind:'mock',title:label(s)+' · '+part.name,minutes:part.minutes,roundId:part.id,mockNo:s.no,weighted:part.weighted||false,lang:['mt','gens','cma'].includes(g)?'en':'vi',qids:part.ids,caseId:part.caseId})
 }
 const top=(title,href,txt)=>'<a href="'+href+'">← '+txt+'</a><div class="head21"><h1>'+title+'</h1><p class="links21"><a href="#progress?goal='+g+'">'+icon27(2)+'Đánh giá</a><a href="'+base+'&make=1">'+icon27(5)+'Tạo đề trộn</a></p></div>'
 if(s){
  box.innerHTML=top(label(s),base,'Kho đề')+s.parts.map((r,i)=>{
   const a=latest(s,r),h=base+'&no='+s.no+'&round='+r.id
   return '<div class="round27">'+icon27(r.caseId?3:1)+'<strong>'+(s.parts.length>1?'Vòng '+(i+1)+' · ':'')+esc(r.name)+'</strong><span>'+(r.ids?r.ids.length+' câu · ':'')+r.minutes+' phút</span><a class="go" href="'+h+'">'+(r.caseId?'Mở Case':!a?'Bắt đầu':a.submittedAt?'Kết quả':'Làm tiếp')+' →</a>'+(a?.submittedAt?'<a href="'+h+'&new=1">Làm lại</a>':'')+'</div>'
  }).join('');return
 }
 if(p.has('make')){
  box.innerHTML=top('Tạo đề trộn',base,'Kho đề')+'<form class="card21 mix27"><div class="grid27">'+topics.map((t,i)=>'<label><input type="checkbox" name="t" value="'+i+'" checked> '+esc(fmDisplay(t,g))+'</label>').join('')+'</div><div class="row"><select name="n" aria-label="Số câu">'+[15,30,45].map(n=>'<option value="'+n+'">'+n+' câu</option>').join('')+'</select><select name="level" aria-label="Độ khó">'+['Mọi độ khó',...fmLevels.slice(1)].map((v,i)=>'<option value="'+i+'">'+v+'</option>').join('')+'</select><button class="go">Lưu vào kho →</button><span role="status"></span></div></form>'
  const form=box.querySelector('form')
  form.onsubmit=e=>{
   e.preventDefault();const f=new FormData(form),n=Number(f.get('n')),ch=new Set(f.getAll('t').flatMap(i=>topics[i].chapters)),level=+f.get('level')
   const pool=qs.filter(q=>ch.has(q.chapter)&&(!level||q.difficulty===level))
   const out=form.querySelector('[role=status]')
   if(pool.length<n||new Set(pool.map(q=>q.chapter)).size<2){out.textContent='Chọn thêm chủ đề hoặc độ khó để trộn đủ '+n+' câu.';return}
   const item={ids:blend27(pool,n,Date.now()),name:'Đề trộn',id:'mixed',minutes:Math.round(n*1.2)}
   try{if((localStorage.getItem(key)||'[]')!==JSON.stringify(custom))throw Error();localStorage.setItem(key,JSON.stringify([...custom,item]));location.hash=base+'&no='+(list.length+1)}catch{out.textContent='Không lưu được. Hãy kiểm tra dung lượng hoặc tải lại kho.'}
  };return
 }
 const filters=[['Tất cả',list],['Đề gốc',list.filter(x=>!x.mix)],['Đề trộn',list.filter(x=>x.mix)],['Đang làm',list.filter(x=>x.parts.some(r=>{const a=latest(x,r);return a&&!a.submittedAt}))]]
 const tab=filters[+p.get('filter')]?+p.get('filter'):0,rows=filters[tab][1],count=Math.ceil(rows.length/9),page=Math.max(0,Math.min(count-1,parseInt(p.get('page'))||0))
 box.innerHTML=top('MOCK TEST',back,esc(roomNames[g]))+'<div class="sub21">'+filters.map(([v,a],i)=>'<a class="'+(i===tab?'on':'')+'" href="'+base+'&filter='+i+'">'+v+' · '+a.length+'</a>').join('')+'</div><div class="grid27">'+rows.slice(page*9,page*9+9).map(x=>{
 const n=x.parts.reduce((a,r)=>a+(r.ids?.length||0),0)
 return '<a class="test27" href="'+base+'&no='+x.no+'"><b>'+icon27(x.mix?5:1)+label(x)+'</b><span>'+n+' câu'+(x.parts.some(r=>r.caseId)?' + Case':'')+'　·　'+(x.mix?'Đề trộn':'Đề gốc')+'　→</span></a>'
 }).join('')+'</div><div class="row pager27">'+(count?Array.from({length:count},(_,i)=>'<a class="'+(i===page?'go':'')+'" href="'+base+'&filter='+tab+'&page='+i+'">'+(i+1)+'</a>').join(''):'Chưa có đề đang làm.')+'</div>'
 }catch(e){if(box.isConnected)box.textContent='Không tải được kho đề. Hãy tải lại trang.';console.error(e)}
}
