const ma19='Mergers & Acquisitions (M&A)'
const phases19=['Overview & Handbook','01 · Strategy & Valuation','02 · Deal Structure & Integration','03 · Practice Cases']
function info19(a,g){
 let name=a[1],n=extraUnits.findIndex(x=>x[1]===name),j=extraCases.findIndex(x=>'Đề thực hành – '+x[1]===name),group='',part='',order=0
 if(a[6]==='Giáo trình mới')return {name:g==='mt'?mtName(a[0],name):name,group:g==='mt'?'Study Handbook':'Giáo trình chuyên đề',part:'',order:-1,n,j}
 if(a[7])return {name,group:'Tài liệu của tôi',part:'',order}
 if(a[0]==='biz.case'){
  if(n>=24&&n<30||j>=0&&j<4||[extraBooks[1],extraBooks[3]].includes(name)){
   group=ma19
   if(n>=24&&n<30){name=mtLessons[n-24];part=phases19[n<27?1:2];order=n}
   else if(j>=0){name=mtCases[j];part=phases19[3];order=50+j}
   else{part=phases19[0];order=name===extraBooks[3]?0:1;name=order?'M&A Handbook':'The Six Steps of an Acquisition'}
  }else if(n>=41){group='Business Models & Markets';name=mtLessons[n-24];order=n}
  else{group='Business Case Fundamentals';name='Business Case Foundations'}
 }else if(a[6]==='Sản phẩm'){
  const product=items.find(x=>x.file===a[4])
  group='Sản phẩm ngân hàng';part=product?.group||'Dịch vụ khác'
 }else if(g==='mt'){
  if(n>=30)name=mtLessons[n-24]
  else if(!a[6]&&a[5])name=mtName(a[0],name)
  else if(name===extraBooks[2])name='Finance Fundamentals Handbook'
 }
 if(!group)group=/Đề/.test(a[6])?'Đề luyện tập':/Thực hành|Phiếu học/.test(a[6])?'Bài tập theo dạng':a[6]==='Chuyên đề'?'Hướng dẫn theo dạng':'Kiến thức nền'
 if(a[6]==='Chuyên đề'&&n>=0&&n<24)part=subjects.get(a[0])||''
 return {name:name.replace(/^Đề thực hành – /,''),group,part,order,n,j}
}
function rename19(a,link,all,refresh){
 const button=document.createElement('button')
 button.type='button';button.className='rename19';button.textContent='Đổi tên'
 button.onclick=async()=>{
 const title=prompt('Tên hiển thị của tài liệu',a[1])?.trim()
 if(!title||title===a[1])return
 button.disabled=true
 try{
 const db=await personalDB()
 await new Promise((ok,no)=>{
 const tx=db.transaction('docs','readwrite'),store=tx.objectStore('docs'),req=store.get(a[7].id)
 tx.oncomplete=ok;tx.onabort=no
 req.onsuccess=()=>{if(!req.result){tx.abort();return}store.put({...req.result,title})}
 }).finally(()=>db.close())
 for(const b of all)if(b[7]?.id===a[7].id){b[1]=title;b[7].title=title}
 refresh()
 }catch{alert('Chưa lưu được tên. Hãy thử lại.')}finally{button.disabled=false}
 }
 return button
}
function render19(show,g,rows,term,all,refresh){
 const bins=new Map(),rank=['Tài liệu của tôi','Study Handbook','Giáo trình chuyên đề','Business Case Fundamentals',ma19,'Business Models & Markets','Kiến thức nền','Hướng dẫn theo dạng','Bài tập theo dạng','Đề luyện tập','Sản phẩm ngân hàng']
 for(const a of show){
 const info=info19(a,g)
 if(!bins.has(info.group))bins.set(info.group,[])
 bins.get(info.group).push({a,...info})
 }
 for(const k of rank){
 const entries=bins.get(k);if(!entries)continue
 const fold=k===ma19||k==='Business Models & Markets'||entries.length>5
 let block=document.createElement(fold?'details':'section');block.className='shelf17 shelf19'
 let h=document.createElement(fold?'summary':'h3');h.textContent=k;block.append(h)
 if(fold){let small=document.createElement('small');small.textContent=entries.length+(k===ma19?' items':k==='Business Models & Markets'?' files':' tài liệu');h.append(small);block.open=!!term||bins.size===1||k==='Tài liệu của tôi'||(k===ma19&&new URLSearchParams(location.hash.split('?')[1]).get('open')==='ma')}
 const parts=new Map()
 for(let {a,name,part,n,j} of entries.sort((a,b)=>a.order-b.order)){
 if(!parts.has(part)){
 let section=document.createElement('div')
 if(part&&(k===ma19||k==='Sản phẩm ngân hàng'||new Set(entries.map(x=>x.part)).size>1)){const t=document.createElement('h4');t.textContent=part;section.append(t)}
 parts.set(part,section);block.append(section)
 }
 let x=document.createElement('div'),ext=a[4].split('.').pop().toUpperCase()
 x.className='doc17';let link=document.createElement(a[7]?'button':'a')
 if(a[7])link.onclick=()=>open18(a[7])
 else{link.href=encodeURI(a[4]);link.dataset.title=name}
 link.innerHTML='<small>'+esc(ext)+'</small><span>'+esc(name)+'</span><i>Mở　↗</i>'
 if(!a[7]&&name==='Business Case Foundations'){
 link.dataset.title=name
 const links=document.createElement('div');links.className='nav10'
 for(const [i,t] of ['A · Case Analysis','B · M&A Handbook','C · Visual Walkthrough'].entries()){
 const b=document.createElement('button');b.type='button';b.textContent=t;b.onclick=()=>readPDF(a[4],name,a[4],[2,12,18][i]);links.append(b)
 }
 block.append(x,links)
 }
 if(k===ma19&&n>=24&&n<30){link.href=encodeURI('ChuyenDe/Business Case Foundations.pdf');link.dataset.page=String(n-12);link.dataset.title='Business Case Foundations';link.querySelector('small').textContent='B'+(n-23)}
 x.append(link)
 if(a[7])x.append(rename19(a,link,all,refresh))
 else{
 let tmp=document.createElement('div');tmp.innerHTML=row(a,0);let go=tmp.querySelector('.go')
 if(k===ma19&&j>=0){go=document.createElement('a');go.className='go';go.href='#lab?goal='+(g==='gens'?'gens':'mt')+'&cases=1&caseId='+j;go.textContent='Giải case'}
 if(k===ma19&&n>=24&&go)go.href+='&role='+encodeURIComponent('Giải case M&A')
 if(go)x.append(go)
 }
 if(a[7]||name!=='Business Case Foundations')parts.get(part).append(x)
 }
 rows.append(block)
 }
}
