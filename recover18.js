function case18(x){
 const n=x.file?.name||'',title=x.title||''
 return [x.lesson,x.topic].includes('biz.case')||!!caseTitle(n)||!!caseTitle(title)||/business[ _-]*case|lazmall|case[ _-]*study|slide[ _-]*m[&_ ]*a|case[ _-]*interview|groupexercise|bcg_potential/i.test(n+' '+title)||(typeof isCase16==='function'&&n&&isCase16(x))
}
function legacy18(x){
 let k=x.topic||x.lesson
 if(case18(x)&&(!k||typeof k==='number'||!x.goal))k='biz.case'
 else if(typeof k==='number')k='quant.percent'
 const bank=typeof k==='string'&&/^(bidv|vcb)-/.test(k)?k.split('-')[0]:''
 const g=x.goal||bank||(k==='biz.case'?'mt':'')
 return {...x,goal:g,topic:k,title:x.title||x.file?.name||'Tài liệu cá nhân'}
}
function open18(x){
 if(x.file.type==='application/pdf'||/\.pdf$/i.test(x.file.name))return readPDF(x.file,x.title,'personal'+x.id)
 return officeView(x.file,x.title)
}
function rows18(docs){
 const out=[]
 for(const raw of docs){
 if(!raw.file||!raw.file.size)continue
 let x=legacy18(raw),keys=new Set()
 if(subjects.has(x.topic))keys.add(x.topic)
 if(case18(raw))keys.add('biz.case')
 for(const k of keys){
 let goals=k==='biz.case'?[...new Set(['mt',...(x.goal==='gens'?['gens']:[])])]:x.goal?[x.goal]:catalog.find(a=>a[0]===k)?.[3]||['mt','gens']
 out.push([k,x.title,groupOf(k),goals,'personal'+x.id+'.'+x.file.name.split('.').pop(),x.file.name,'Cá nhân',x])
 }
 }
 return out
}
async function addBackup18(file){
 const parsed=await parseBundle(file)
 const docs=parsed.docs.filter(x=>x.file?.size&&case18(x))
 if(!docs.length)return 0
 const db=await personalDB()
 try{return await new Promise((resolve,reject)=>{
 const t=db.transaction('docs','readwrite'),s=t.objectStore('docs'),r=s.getAll()
 let count=0
 t.oncomplete=()=>resolve(count);t.onabort=()=>reject(t.error||Error('Không thể lưu tài liệu'))
 r.onsuccess=()=>{
 const key=x=>[x.file?.name,x.file?.size,x.title].join('|'),seen=new Set(r.result.map(key))
 for(const d of docs){
 if(seen.has(key(d)))continue
 seen.add(key(d));s.add({title:d.title,file:d.file,goal:'mt',topic:'biz.case',lesson:'biz.case'});count++
 }
 }
 })}finally{db.close()}
}
function backupPanel18(parent){
 const panel=document.createElement('details');panel.className='package'
 panel.innerHTML='<summary>Tìm lại tài liệu Business Case đã lưu</summary><p>Ứng dụng tự tìm trong trình duyệt hiện tại. Nếu bạn từng học trên bản ngoại tuyến hoặc trình duyệt khác, hãy mở bản đó và chọn Cá nhân → Sao lưu → Xuất bản sao ZIP.</p><label>Chọn bản sao Finance Mastery <input type=file accept=".zip"></label><p>Chỉ thêm tài liệu Business Case còn thiếu. Giữ nguyên ghi chú, tiến độ và tệp hiện có.</p><p role=status></p>'
 const input=panel.querySelector('input'),status=panel.querySelector('[role=status]')
 input.onchange=async()=>{if(!input.files.length)return;input.disabled=true
 try{let n=await addBackup18(input.files[0]);if(n){location.reload();return}status.textContent='Không tìm thấy tài liệu Business Case mới trong bản sao.'}
 catch(e){status.textContent=e.message}finally{input.disabled=false}}
 parent.append(panel)
}
