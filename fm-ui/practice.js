// Keep the study header and navigation mounted. Only the exercise engine runs in the frame.
function fmPracticePage(config){
 const p=fm21Params(),g=p.get('goal'),mock=location.hash.startsWith('#mock?')
 if(!EXAM21.includes(g)){location.replace('#home');return}
 const id=p.get('fromTopic'),topic=id&&id!=='undefined'&&/^[a-z0-9.-]+$/i.test(id)
 const room='#room?goal='+g
 const back=mock?'#mock?goal='+g+(/^[1-9]\d*$/.test(p.get('no'))?'&no='+p.get('no'):''):p.get('report')==='1'?(topic?'#topic?goal='+g+'&id='+encodeURIComponent(id)+'&tab=analysis':'#progress?goal='+g):topic?'#topic?goal='+g+'&id='+encodeURIComponent(id)+'&tab=practice':room+(mock?'':'&tab=practice')
 const title=mock?(config?.title||'MOCK TEST '+(p.get('no')||'')):p.get('title')||'Ngân hàng đề'
 const wrapper=document.createElement('section')
 wrapper.className='practice25'
 wrapper.innerHTML='<div class="trail25"><a class="fmSubject" href="'+room+'">'+esc(roomNames[g])+'</a><span>›</span><strong>'+esc(title)+'</strong><a class="return25" href="'+back+'">← '+(p.get('report')==='1'?'Đánh giá':mock?'MOCK TEST':'Ngân hàng đề')+'</a></div>'
 const frame=document.createElement('iframe')
 frame.title=title
 frame.fmConfig27=config
 frame.src='Exam.html?v=27&inline=1'+(mock?'#mock':location.hash)
 wrapper.append(frame)
 const studyURL=new URL(location.href)
 studyURL.hash=back
 frame.fmReturn=()=>{if(frame.isConnected)window.location.replace(studyURL.href)}
 frame.fmSession=(sid,stage)=>{
  if(!frame.isConnected)return
  if(sid!==p.get('attempt')){
   p.set('attempt',sid)
   history.replaceState(null,'',(mock?'#mock?':'#drill?')+p)
  }
  if(topic&&!p.has('report'))try{sessionStorage.setItem('fm-ui:last:'+g+':'+id,location.hash)}catch{}
  if(frame.dataset.stage!==stage){
   frame.dataset.stage=stage
   window.scrollTo(0,0)
   frame.focus({preventScroll:true})
  }
 }
 screenEl.replaceChildren(wrapper)
}
function fmRecentPractice(box,g,t,st){
 try{
  const link=sessionStorage.getItem('fm-ui:last:'+g+':'+t.id)
  if(!link?.startsWith('#drill?'))return
  const p=new URLSearchParams(link.slice(7)),s=st.sessions?.find(x=>x.id===p.get('attempt'))
  if(!s||p.get('goal')!==g||p.get('fromTopic')!==t.id)return
  const a=document.createElement('a')
  a.href=link
  a.className='go'
  a.textContent=s.submittedAt?'Xem kết quả gần nhất':'Làm tiếp · '+Object.keys(s.answers).length+'/'+s.qids.length+' câu'
  box.querySelector('.row21')?.prepend(a)
 }catch{}
}
