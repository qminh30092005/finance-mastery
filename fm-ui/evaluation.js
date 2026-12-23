// Use saved outcomes, never regrade an old attempt against a newer answer key.
function fmRows26(g,ts,qs,store,only){
 const topics=new Map(ts.flatMap(t=>t.chapters.map(ch=>[ch,t])))
 const byId=new Map(qs.map(q=>[q.id,q])),rows=[]
 const sessions=new Map()
 for(const s of store.sessions||[]){
  if(!s.submittedAt)continue
  const key=s.submittedAt+'|'+s.kind
  sessions.set(key,s)
 }
 for(const a of store.attempts||[]){
  const q=byId.get(a.qid)
  if(!a.picked||!q||q.unverifiedAnswer||q.verification==='disputed')continue
  const t=topics.get(q.chapter),s=sessions.get(a.at+'|'+a.kind)
  if(!t)continue
  if(only){
   if(t.id!==only.id||!['practice','review'].includes(a.kind)||!s)continue
   const origin=s.fmTopic||sessionStorage.getItem('fm-ui:origin:'+g+':'+s.id)
   if(origin?origin!==only.id:!s.qids.every(id=>topics.get(byId.get(id)?.chapter)?.id===only.id))continue
  }
  rows.push({sid:s?.id||String(a.at),at:a.at,topic:fmDisplay(t,g),tid:t.id,level:fmLevels[q.difficulty],type:q.subtopic||'Khác',kind:a.kind,pack:s?.fmPack?s.title:'Đề tự trộn',session:s,ok:a.ok?'right':'wrong',qid:a.qid,ms:a.ms||0})
 }
 return rows.sort((a,b)=>a.at-b.at)
}
function fmCount26(list){
 let n=list.length,r=0,w=0
 for(const a of list){if(a.ok==='right')r++;if(a.ok==='wrong')w++}
 return {n,r,w,p:n?Math.round(100*r/n):0}
}
function fmGroups26(list,k){
 const m=new Map()
 for(const v of list){if(!m.has(v[k]))m.set(v[k],[]);m.get(v[k]).push(v)}
 return [...m].map(([name,data])=>({name,data,...fmCount26(data)}))
}
function fmGraph26(history){
 const points=history.slice(0,8).reverse()
 const date=a=>new Date(a).toLocaleDateString('vi-VN',{day:'2-digit',month:'2-digit'})
 if(!points.length)return '<p>Chưa có bài đã nộp phù hợp.</p>'
 const coords=points.map((s,i)=>[points.length===1?380:95+i*610/(points.length-1),190-s.p*1.5])
 return '<svg class="trend26" viewBox="0 0 755 231" aria-label="Tỷ lệ đúng theo lần làm">'+[0,25,50,75,100].map(n=>'<text x="50" y="'+(196-n*1.5)+'">'+n+'%</text><path d="M64 '+(190-n*1.5)+'H746" stroke="#eadfd2"/>').join('')+
 '<polygon fill="var(--tone)" opacity=".065" points="'+coords[0][0]+',190 '+coords.join(' ')+' '+coords.at(-1)[0]+',190"/><polyline fill="none" stroke="var(--tone)" stroke-width="3" points="'+coords.join(' ')+'"/>'+
 coords.map(([x,y],i)=>'<g data-h="'+(points.length-i-1)+'" role="button" tabindex="0"><circle cx="'+x+'" cy="'+y+'" r="6" fill="#fff" stroke="var(--tone)" stroke-width="3"/><text x="'+x+'" y="'+(y-14)+'">'+points[i].p+'%</text><text x="'+x+'" y="220">'+date(points[i].data[0].at)+'</text><rect x="'+(x-30)+'" width="60" height="230" fill="transparent"/></g>').join('')+'</svg>'
}
async function fmEvaluation26(box,only,g){
 box.innerHTML='<p>Đang tổng hợp kết quả…</p>'
 let ts,rows
 try{
  ts=(await fm21Topics()).topics.filter(t=>t.programs.includes(g))
  const st=fm21Store(g)
  const ids=new Set((st.attempts||[]).map(a=>a.qid))
  const questions=ids.size?await fm21Questions([...new Set((only?[only]:ts).flatMap(t=>t.chapters))],g):[]
  if(!only&&g==='mt'&&st.sessions?.some(s=>s.fmPack?.startsWith('english-'))){
   const mixed=new Set(st.sessions.filter(s=>s.fmPack?.startsWith('english-')).flatMap(s=>s.qids))
   const byId=new Map(questions.map(q=>[q.id,q]))
   for(const mod of Object.values(FM21.files))for(const q of await mod)if(q.chapter==='verbal.english'&&mixed.has(q.id))byId.set(q.id,q)
   rows=fmRows26(g,ts,[...byId.values()],st,only)
  }else rows=fmRows26(g,ts,questions,st,only)
 }catch{box.textContent='Chưa tải được thống kê. Hãy thử lại.';return}
 if(!box.isConnected)return
 const prefix=only?'#topic?goal='+g+'&id='+encodeURIComponent(only.id)+'&tab=practice':'#room?goal='+g+'&tab=practice'
 const labs=ts.filter(t=>(!only||t.id===only.id)&&CASELAB21.includes(t.id)).flatMap(t=>{
  let a=[];try{a=JSON.parse(localStorage['fm-labs:'+t.id]||'[]');const prev=JSON.parse(localStorage['caselab:'+t.id]||'null');if(prev&&!a.some(x=>x.at===prev.at))a.push(prev)}catch{}
  return a.map(x=>({...x,t}))
 }).sort((a,b)=>b.at-a.at)
 const labHtml=labs.length?'<details class="card21" '+(!rows.length?'open':'')+'><summary>Bài thực hành ('+labs.length+')</summary>'+labs.map(l=>'<p>'+esc(l.t.title)+' · '+new Date(l.at).toLocaleString('vi-VN')+' · '+l.ok+'/'+l.n+' đúng</p>').join('')+'</details>':''
 let tab=only?'type':'topic',page=0,history=[],groups=[],f={period:'',topic:'',level:'',type:'',kind:'',pack:''}
 const labels={topic:'Chủ đề',level:'Độ khó',type:'Dạng bài',sid:'Lịch sử làm bài'}
 const kinds={practice:'Ngân hàng đề',review:'Làm lại',mock:'MOCK TEST',vcb2026:'Đề VCB 2026'}
 const date=x=>new Date(x).toLocaleString('vi-VN',{day:'2-digit',month:'2-digit',year:'numeric',hour:'2-digit',minute:'2-digit'})
 function select(k,label,pairs){return '<select aria-label="'+label+'" data-key="'+k+'" class="'+(f[k]?'filtered':'')+'"><option value="">'+label+'</option>'+pairs.map(([id,n])=>'<option value="'+esc(id).replaceAll('"','&quot;')+'" '+(f[k]===id?'selected':'')+'>'+esc(n)+'</option>').join('')+'</select>'}
 function draw(){
  const matches=(x,key)=>['topic','level','type','kind','pack'].every(k=>k===key||!f[k]||x[k]===f[k])&&(!f.period||Date.now()-x.at<Number(f.period)*86400000)
  const list=rows.filter(x=>matches(x)),z=fmCount26(list)
  const opts=k=>[...new Set(rows.filter(x=>!f.topic||k==='topic'||x.topic===f.topic).map(x=>x[k]))].map(v=>[v,k==='kind'?kinds[v]||v:v])
  history=fmGroups26(list,'sid').reverse()
  groups=tab==='sid'?history:fmGroups26(list,tab).sort((a,b)=>a.p-b.p)
  const recent=history[0],cnt=Math.ceil(groups.length/8)
  const theme=only?'<div class="fmRow"><h2>Đánh giá hiệu suất</h2>'+(recent?'<span>Lần gần nhất　<b>'+recent.p+'%</b>　·　'+recent.r+'/'+recent.n+' đúng</span>':'')+'</div>':'<div class="head21 fmRow"><h1>Đánh giá hiệu suất</h1><select aria-label="Chương trình" data-key="goal">'+Object.entries(roomNames).map(([id,n])=>'<option value="'+id+'" '+(g===id?'selected':'')+'>'+esc(n)+'</option>').join('')+'</select></div>'
  const filters=select('period','Toàn bộ thời gian',[['7','7 ngày qua'],['30','30 ngày qua'],['90','90 ngày qua']])+(!only?select('topic','Tất cả chủ đề',opts('topic')):'')+select('level','Tất cả độ khó',opts('level'))+select('type','Tất cả dạng bài',opts('type'))+(only&&opts('pack').length>1?select('pack','Mọi gói đề',opts('pack')):'')+(!only?select('kind','Mọi hình thức',opts('kind')):'')+'<button data-reset>Đặt lại</button>'
  const summary='<div class="charts26"><section><div class="fmRow"><h3>Kết quả tổng hợp</h3><span>'+history.length+' bài</span></div><div class="ringbox26"><div class="ring26" style="background:conic-gradient(#176344 '+100*z.r/z.n+'%,#bd5740 0 '+100*(z.r+z.w)/z.n+'%,#c6ae90 0)"><div><b>'+z.p+'%</b>Tỷ lệ đúng</div></div><div>'+['Đúng','Sai'].map((k,i)=>'<p><i></i>'+k+' <b>'+[z.r,z.w][i]+'</b></p>').join('')+'</div></div></section><section><div class="fmRow"><h3>Tỷ lệ đúng theo lần làm</h3><span>'+Math.min(history.length,8)+' lần gần nhất</span></div>'+fmGraph26(history)+'</section></div>'
  const table='<section class="table26"><div class="fmRow"><div class="choice26">'+Object.entries(labels).filter(([k])=>!only||k!=='topic').map(([k,v])=>'<button data-tab="'+k+'" aria-pressed="'+(tab===k)+'">'+v+'</button>').join('')+'</div>'+(cnt>1?'<div><button data-shift="-1" '+(!page?'disabled':'')+'>‹</button> '+(page+1)+' / '+cnt+' <button data-shift="1" '+(page+1>=cnt?'disabled':'')+'>›</button></div>':'')+'</div><div class="scroll26"><table><thead><tr><th>'+labels[tab]+'</th><th>Số câu</th><th>Đúng</th><th>Sai</th><th>Tỷ lệ đúng</th></tr></thead><tbody>'+groups.slice(page*8,page*8+8).map((s,i)=>'<tr data-idx="'+(i+page*8)+'"><td><button>'+(tab==='sid'?date(s.data[0].at)+' · '+esc(s.data[0].session?.title||s.data[0].topic):esc(s.name))+' ›</button></td><td>'+s.n+'</td><td>'+s.r+'</td><td>'+s.w+'</td><td><progress value="'+s.p+'" max="100" style="accent-color:'+(s.p>=80?'#176344':s.p<60?'#ac3730':'#aa7127')+'"></progress> '+s.p+'%</td></tr>').join('')+'</tbody></table></div></section>'
  box.innerHTML='<div class="evaluation26">'+theme+(rows.length?'<div class="filters26">'+filters+'</div>':'')+(z.n?summary+table:!rows.length&&labs.length?'':'<section>'+(rows.length?'Không có kết quả khớp bộ lọc.':'Chưa có bài đã nộp.')+' <a href="'+prefix+'">Vào luyện tập →</a></section>')+labHtml+'</div>'
 }
 function open(s){
  const v=s.data[0],session=v.session
  if(!session){tab='sid';page=0;draw();return}
  const params=new URLSearchParams({goal:g,attempt:session.id,title:session.title,fromTopic:only?.id||session.fmTopic||'',report:'1'})
  location.hash='#drill?'+params
 }
 box.onchange=e=>{
  const k=e.target.dataset.key,v=e.target.value
  if(k==='goal'){localStorage.track=target.value=v;location.hash='#progress?goal='+v;return}
  if(!k)return
  f[k]=v;if(k==='topic'){f.type='';tab=v?'type':'topic'}page=0;draw()
 }
 box.onclick=e=>{
  const a=e.target.closest('[data-idx],[data-h],[data-reset],[data-shift],[data-tab]')
  if(!a)return
  const d=a.dataset
  if(d.h!=null)return open(history[+d.h])
  if(d.idx!=null){
   const s=groups[+d.idx];if(tab==='sid')return open(s)
   f[tab]=s.name;if(tab==='topic')f.type=''
   tab=tab==='type'?'sid':'type';page=0
  }else if(d.tab){tab=d.tab;page=0}
  else if(d.shift)page+=Number(d.shift)
  else{Object.keys(f).forEach(k=>f[k]='');page=0;tab=only?'type':'topic'}
  draw()
 }
 box.onkeydown=e=>{if(e.target.matches('g[data-h]')&&e.key==='Enter')open(history[Number(e.target.dataset.h)])}
 draw()
}
function fmProgress26(){
 const goal=target.value
 screenEl.innerHTML='<main class="desk20 fm21"><div id="stats26"></div><p><a href="#record">XP, lịch ôn và tiến độ đọc →</a></p></main>'
 fmEvaluation26(document.getElementById('stats26'),null,goal)
}
