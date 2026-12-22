// Phân tích ôn tập: thời gian từng câu, thống kê theo dạng, lịch ôn câu sai, topic yếu.
// Mọi số liệu tính lại từ lịch sử làm bài (attempts), không lưu thêm dữ liệu riêng.
const STEP22=[1,3,7,14],DAY22=864e5
const day22=ms=>{const d=new Date(ms);return Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/DAY22}
const date22=n=>{const d=new Date(n*DAY22);return String(d.getUTCDate()).padStart(2,'0')+'/'+String(d.getUTCMonth()+1).padStart(2,'0')}
const clock22=s=>{s=Math.round(s);return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')}
const pct22=(a,b)=>b?Math.round(100*a/b)+'%':'–'
// Câu sai: ôn sau 1 ngày. Mỗi lần đúng khi đã đến hạn thì giãn 3, 7, 14 ngày; đúng tiếp là xong. Sai lại thì về đầu.
function fm22Review(attempts){
 const m=new Map()
 for(const a of [...attempts].sort((x,y)=>x.at-y.at)){
  if(!a.picked)continue
  const d=day22(a.at),r=m.get(a.qid)
  if(!a.ok)m.set(a.qid,{step:0,due:d+STEP22[0]})
  else if(r&&d>=r.due){if(++r.step>=STEP22.length)m.delete(a.qid);else r.due=d+STEP22[r.step]}
 }
 return m
}
function fm22Stats(qs,attempts){
 const byId=new Map(qs.map(q=>[q.id,q])),att=attempts.filter(a=>a.picked&&byId.has(a.qid)),last=new Map(),time=new Map()
 for(const a of att){last.set(a.qid,a);if(a.ms>0){const t=time.get(a.qid)||{n:0,ms:0};t.n++;t.ms+=a.ms;t.last=a.ms;time.set(a.qid,t)}}
 const sum=list=>{const r={n:list.length,d:0,ok:0,tn:0,ms:0,est:0};for(const q of list){const a=last.get(q.id),t=time.get(q.id);if(a){r.d++;if(a.ok)r.ok++}if(t){r.tn+=t.n;r.ms+=t.ms;r.est+=t.n*(q.estTime||75)}}return r}
 return {byId,att,last,time,sum,review:fm22Review(att)}
}
const time22=r=>r.tn?clock22(r.ms/1000/r.tn)+' / '+clock22(r.est/r.tn):'–'
async function fm22Kind(goal){
 if(goal==='cma')return q=>q.subtopic
 let names=new Map();try{names=new Map((await (FM21.subtypes||(FM21.subtypes=fm21json('data/subtypes.json')))).map(s=>[s.id,s.name]))}catch{}
 return q=>names.get(q.pattern)||q.subtopic||q.chapter
}
async function fm22Card(goal,list,box,tab){
 const att=fm21Store(goal).attempts||[];if(!att.some(a=>a.picked))return
 let qs;try{qs=await fm21Questions([...new Set(list.flatMap(t=>t.chapters))],goal)}catch{return}
 if(!box.isConnected||document.getElementById('rv22'))return
 const S=fm22Stats(qs,att),today=day22(Date.now()),due=[...S.review].filter(([,r])=>r.due<=today).sort((a,b)=>a[1].due-b[1].due).map(([id])=>id)
 const next=[...S.review.values()].filter(r=>r.due>today).map(r=>r.due).sort((a,b)=>a-b)[0]
 const seen=new Set(),weak=list.filter(t=>t.chapters.length).map(t=>({t,r:S.sum(qs.filter(q=>t.chapters.includes(q.chapter)))})).filter(x=>x.r.d>=5&&x.r.ok/x.r.d<.8)
  .sort((a,b)=>a.r.ok/a.r.d-b.r.ok/b.r.d||b.r.d-a.r.d).filter(x=>{const k=x.t.chapters.join();return !seen.has(k)&&seen.add(k)}).slice(0,3)
 const enough=list.some(t=>S.sum(qs.filter(q=>t.chapters.includes(q.chapter))).d>=5)
 const name=t=>goal==='mt'&&typeof mtName==='function'&&t.titleEn?mtName(t.id,t.titleEn):t.title
 let h='<section class="card21" id="rv22"><h2>Nên ôn hôm nay</h2>'
 h+='<div class="doc17"><span>'+(due.length?due.length+' câu sai đến lịch ôn':'Không có câu sai nào đến lịch ôn'+(next?'. Lượt tiếp theo: '+date22(next):''))+'</span>'+(due.length?'<a class="go" href="'+fm21Drill(goal,{chapters:[]},{ids:due.slice(0,20),title:'Ôn câu sai đến lịch'})+'">Ôn '+Math.min(20,due.length)+' câu</a>':'')+'</div>'
 h+=weak.map(({t,r})=>'<div class="doc17 rv22"><a href="#topic?goal='+goal+'&id='+encodeURIComponent(t.id)+'&tab=analysis"><span><strong>'+esc(name(t))+'</strong><small>'+pct22(r.ok,r.d)+' đúng · '+r.d+'/'+r.n+' câu đã làm</small></span></a><a class="go" href="'+fm21Drill(goal,t,{n:15})+'">Luyện 15 câu</a></div>').join('')
 h+='<p class="note21">'+(weak.length?'Topic yếu nhất, tính theo lần làm gần nhất của mỗi câu.':enough?'Chưa có topic nào dưới 80% đúng.':'Làm từ 5 câu trong một topic để có gợi ý topic yếu.')+'</p>'
 if(tab==='analysis'){
  const all=S.sum(qs),days=Array.from({length:14},(_,i)=>[today+i,[...S.review.values()].filter(r=>i?r.due===today+i:r.due<=today).length]).filter(x=>x[1])
  h+='<div class="kpi21"><div><b>'+all.d+'/'+all.n+'</b><small>Câu đã làm</small></div><div><b>'+pct22(all.ok,all.d)+'</b><small>Tỷ lệ đúng</small></div><div><b>'+time22(all)+'</b><small>Thời gian mỗi câu / chuẩn</small></div><div><b>'+S.review.size+'</b><small>Câu đang trong lịch ôn</small></div></div>'
  if(days.length)h+='<h2>Lịch ôn 14 ngày tới</h2><div class="tbl21"><table><tr><th>Ngày</th><th>Số câu</th></tr>'+days.map(([d,n])=>'<tr><td>'+(d===today?'Hôm nay':date22(d))+'</td><td>'+n+'</td></tr>').join('')+'</table></div>'
 }
 box.insertAdjacentHTML('beforebegin',h+'</section>')
}
async function topicAnalysis(box,t,goal){
 box.innerHTML='<p>Đang tổng hợp…</p>'
 const [qs,kind]=await Promise.all([fm21Questions(t.chapters,goal),fm22Kind(goal)]);if(!box.isConnected)return
 if(!qs.length){box.innerHTML='<section class="card21"><p>Topic này không có câu trắc nghiệm nên chưa có thống kê.'+(CASELAB21.includes(t.id)?' Bài có chấm nằm ở mục <a href="#topic?goal='+goal+'&id='+encodeURIComponent(t.id)+'&tab=practice">Luyện tập</a>.':'')+'</p></section>';return}
 const S=fm22Stats(qs,fm21Store(goal).attempts||[]),all=S.sum(qs),today=day22(Date.now()),exam=EXAM21.includes(goal)
 const by=new Map();for(const q of qs){const k=kind(q);if(!by.has(k))by.set(k,[]);by.get(k).push(q)}
 const rows=[...by].map(([k,l])=>({k,l,r:S.sum(l)})),done=rows.filter(x=>x.r.d).sort((a,b)=>a.r.ok/a.r.d-b.r.ok/b.r.d||b.r.d-a.r.d),todo=rows.filter(x=>!x.r.d)
 const drill=(ids,title)=>fm21Drill(goal,t,{ids:ids.slice(0,20),title:t.title+' · '+title}),href=x=>drill(x.l.map(q=>q.id).sort((a,b)=>rank(a)-rank(b)),x.k),go=x=>exam?'<a class="go" href="'+href(x)+'">Luyện</a>':''
 const rank=id=>{const a=S.last.get(id);return !a?1:a.ok?2:0}
 const qlink=(id,extra)=>'<div class="doc17 rv22"><a href="#topic?goal='+goal+'&id='+encodeURIComponent(t.id)+'&tab=solutions&q='+encodeURIComponent(id)+'"><span>'+esc(String(S.byId.get(id).stem).replace(/\s+/g,' ').slice(0,140))+'<small>'+extra+'</small></span></a></div>'
 const rev=[...S.review].sort((a,b)=>a[1].due-b[1].due),due=rev.filter(([,r])=>r.due<=today).map(([id])=>id)
 const slow=[...S.time].map(([id,x])=>({id,s:x.last/1000,e:S.byId.get(id).estTime||75})).filter(x=>x.s>1.5*x.e).sort((a,b)=>b.s/b.e-a.s/a.e).slice(0,5)
 const lastAt=S.att.length?new Date(Math.max(...S.att.map(a=>a.at))).toLocaleDateString('vi-VN'):'–'
 box.innerHTML='<div class="kpi21"><div><b>'+all.d+'/'+all.n+'</b><small>Câu đã làm</small></div><div><b>'+pct22(all.ok,all.d)+'</b><small>Tỷ lệ đúng (lần gần nhất)</small></div><div><b>'+time22(all)+'</b><small>Thời gian mỗi câu / chuẩn</small></div><div><b>'+lastAt+'</b><small>Lần làm gần nhất</small></div></div>'
  +'<section class="card21"><h2>Câu sai và lịch ôn</h2>'+(rev.length?(due.length&&exam?'<p><a class="go" href="'+drill(due,'câu sai đến lịch')+'">Ôn '+Math.min(20,due.length)+' câu đến lịch</a></p>':'')+rev.slice(0,30).map(([id,r])=>qlink(id,(r.due<=today?'Ôn hôm nay':'Ôn ngày '+date22(r.due))+' · đã đúng '+r.step+'/'+STEP22.length+' lượt')).join('')+(rev.length>30?'<p class="note21">Còn '+(rev.length-30)+' câu nữa.</p>':'')+'<p class="note21">Ôn lại sau 1, 3, 7 rồi 14 ngày. Sai lại thì bắt đầu từ đầu.</p>':'<p>Không có câu sai nào đang chờ ôn trong topic này.</p>')+'</section>'
  +'<section class="card21"><h2>Theo dạng câu</h2>'+(done.length?'<div class="tbl21"><table><tr><th>Dạng câu</th><th>Đã làm</th><th>Đúng</th><th>Thời gian / chuẩn</th></tr>'+done.map(x=>'<tr><td>'+(exam?'<a href="'+href(x)+'">'+esc(x.k)+'</a>':esc(x.k))+'</td><td>'+x.r.d+'/'+x.r.n+'</td><td>'+pct22(x.r.ok,x.r.d)+'</td><td>'+time22(x.r)+'</td></tr>').join('')+'</table></div>'+(exam?'<p class="note21">Bấm tên dạng câu để luyện, câu sai và câu chưa làm ra trước.</p>':''):'<p>Chưa làm câu nào trong topic này.</p>')
  +(todo.length?'<details'+(done.length?'':' open')+'><summary>'+todo.length+' dạng chưa làm</summary>'+todo.map(x=>'<div class="doc17"><span>'+esc(x.k)+' · '+x.r.n+' câu</span>'+go(x)+'</div>').join('')+'</details>':'')+'</section>'
  +(slow.length?'<section class="card21"><h2>Câu làm chậm</h2>'+slow.map(x=>qlink(x.id,clock22(x.s)+' / chuẩn '+clock22(x.e))).join('')+'</section>':'')
  +'<p class="note21">Thời gian chỉ có ở những bài nộp từ khi phòng thi ghi giờ từng câu. Rời trang hoặc không thao tác quá 5 phút thì không tính.</p>'
}
