// The topic catalogue, the question's own programme list and the preset IDs are authoritative.
const fmLevels=['','Dễ','Trung bình','Khó','Rất khó']
const fmValid=q=>q&&!q.unverifiedAnswer&&q.answer&&q.verification!=='disputed'&&q.options?.some(o=>o.id===q.answer)
function fmMix(qs,count,diffs,attempts,random=Math.random){
 const last=new Map()
 for(const a of attempts)if(a.picked)last.set(a.qid,a.ok)
 const rank=q=>!last.has(q.id)?0:last.get(q.id)?2:1
 function randomize(xs){for(let i=xs.length-1;i>0;i--){let j=Math.floor(random()*(i+1));[xs[i],xs[j]]=[xs[j],xs[i]]}return xs}
 const groups=diffs.map(d=>randomize(qs.filter(q=>q.difficulty===d)).sort((a,b)=>rank(a)-rank(b)))
 const ids=[]
 while(ids.length<count){
  const available=randomize(groups.filter(a=>a.length))
  if(!available.length)break
  for(const a of available)if(ids.length<count)ids.push(a.shift().id)
 }
 return randomize(ids)
}
function fmBuilder(host,t,g,all,st){
 const qs=all.filter(fmValid)
 const lens=[15,30,45],diff=[1,2,3,4].filter(d=>qs.some(q=>q.difficulty===d))
 let levels=diff.filter(d=>[2,3].includes(d)),size=15,timed=true,kind=''
 if(qs.filter(q=>levels.includes(q.difficulty)).length<15)levels=diff.slice()
 const types=[...new Set(qs.map(q=>q.subtopic).filter(Boolean))].sort((a,b)=>a.localeCompare(b,'vi'))
 function draw(){
  const pool=qs.filter(q=>(!kind||q.subtopic===kind)&&levels.includes(q.difficulty))
  const buttons=(title,items)=>'<div><strong>'+title+'</strong><div class="choice26">'+items.map(([text,a,on,disabled])=>'<button type="button" data-c="'+a+'" aria-pressed="'+on+'" '+(disabled?'disabled':'')+'>'+text+'</button>').join('')+'</div></div>'
  if(pool.length<size)size=lens.filter(n=>n<=pool.length).at(-1)||15
  let small=pool.length<size
  host.innerHTML='<div class="fmRow"><h2>Ngân hàng đề</h2><span>'+pool.length+' / '+qs.length+' câu phù hợp</span></div><div class="setup26">'+
  buttons('Số câu hỏi',lens.map(n=>[n+' câu','n'+n,n===size,n>pool.length]))+
  buttons('Độ khó',[1,2,3,4].map(d=>[fmLevels[d],'d'+d,levels.includes(d),!diff.includes(d)]))+
  buttons('Thời gian',[['Tính giờ chuẩn','t1',timed],['Không giới hạn','t0',!timed]])+'</div>'+
  (types.length>1?'<select aria-label="Dạng bài"><option value="">Tất cả dạng bài</option>'+types.map(x=>'<option '+(x===kind?'selected':'')+'>'+esc(x)+'</option>').join('')+'</select>':'')+
  '<div class="fmRow"><span role="status">'+(small?'Có '+pool.length+' câu. Chọn thêm độ khó hoặc làm toàn bộ số câu phù hợp.':(timed?Math.round(size*1.2)+' phút':'Không giới hạn')+' · Ưu tiên câu chưa làm')+'</span><button type="button" class="go" data-c="start" '+(!pool.length?'disabled':'')+'>Làm '+Math.min(size,pool.length)+' câu →</button></div>'
  host.onchange=e=>{kind=e.target.value;draw()}
  host.onclick=e=>{
   const a=e.target.closest('button')?.dataset.c;if(!a)return
   const n=+a.slice(1)
   if(a==='start'){
    const ids=fmMix(pool,Math.min(size,pool.length),levels,st.attempts||[])
    if(ids.length)location.hash=fm21Drill(g,t,{ids})+'&timed='+(timed?1:0)
    return
   }
   if(a[0]==='n')size=n
   if(a[0]==='t')timed=!!n
   if(a[0]==='d'){if(!levels.includes(n))levels.push(n);else if(levels.length>1)levels=levels.filter(d=>d!==n)}
   draw()
  }
 }
 if(!qs.length){host.textContent='Chưa có câu đã xác minh để chấm điểm.';return}
 draw()
}
async function fmPacks(host,g,t){
 const [m,b,types]=await Promise.all(['mocks','programs','types'].map(k=>fm21json('data/'+k+'.json')))
 const ids=b.targets.find(x=>x.id===g)?.typeIds||[]
 const packs=m.packs.filter(p=>ids.includes(p.type))
 const ts=(await fm21Topics()).topics.filter(x=>x.programs.includes(g))
 const qs=await fm21Questions(t?t.chapters:[...new Set(ts.flatMap(x=>x.chapters))],g)
 if(!host.isConnected)return
 const allowed=new Set(qs.filter(fmValid).map(q=>q.id))
 const valid=packs.filter(p=>p.qids.length&&(p.qids.every(id=>allowed.has(id))||(!t&&g==='mt'&&p.type==='english')))
 if(!valid.length)return
 host.innerHTML='<details class="card21"><summary>Bộ đề có sẵn ('+valid.length+')</summary>'+valid.map(p=>{
  const type=types.find(x=>x.id===p.type)
  const title=g==='mt'&&p.type==='english'?'MOCK TEST '+String(p.no).padStart(2,'0'):((g==='mt'?type?.en:'')||type?.name||p.type)+' · Đề '+p.no
  return '<div class="doc17"><span>'+esc(title)+'</span><a class="go" href="'+fm21Drill(g,t||{},{ids:p.qids,title})+'&pack='+encodeURIComponent(p.id)+'">'+p.qids.length+' câu →</a></div>'
 }).join('')+'</details>'
}
async function topicPractice(box,t,g){
 const caseHTML=casePractice27(t,g)
 if(caseHTML){
  box.innerHTML=caseHTML+'<div class="practice27"></div>';drafts27(box)
  if(!t.questions[g]&&!isLab21(t))return
  box=box.querySelector('.practice27')
 }
 if(!t.questions[g]){
  if(isLab21(t))return caseLab(box,t,g)
  box.innerHTML='<p>Chưa có câu luyện cho chủ đề này.</p>';return
 }
 box.innerHTML='<p>Đang tải câu hỏi…</p>'
 let qs
 try{qs=await fm21Questions(t.chapters,g)}catch{box.textContent='Chưa tải được đề. Hãy tải lại trang.';return}
 if(!box.isConnected)return
 const st=fm21Store(g),wrong=qs.filter(q=>fmValid(q)&&st.mistakes?.[q.id]&&!st.mistakes[q.id].resolved).map(q=>q.id)
 box.innerHTML='<section class="card21 custom26"></section><div class="row21">'+(wrong.length?'<a href="'+fm21Drill(g,t,{ids:wrong,title:fmDisplay(t,g)+' · Làm lại câu sai'})+'">Làm lại '+wrong.length+' câu sai →</a>':'')+'</div><div class="packs26"></div><div class="lab26"></div>'
 fmBuilder(box.querySelector('.custom26'),t,g,qs,st)
 fmRecentPractice(box,g,t,st)
 fmPacks(box.querySelector('.packs26'),g,t).catch(()=>{})
 if(isLab21(t))caseLab(box.querySelector('.lab26'),t,g)
}
