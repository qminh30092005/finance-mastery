const programIds=['mt','gens','vcb','bidv','case-mastery','cma']
const ours=k=>/^(?:fmXP|mt_bank_studio_v1|track|lastGuide|nDone|nLesson|hide20|prodBank|prodScore|prodLast(?:vcb|bidv)|recent:[\w-]+|plan:[\w-]+|(?:caselab:|fm-labs:|fm-ui:|fmcase10-|fm10:|sol:|prodNote:|prodRead:|note2:|topic:|page23:|part23|read).+)$/.test(k)
function snapshot(){return Object.fromEntries(Object.keys(localStorage).filter(ours).map(k=>[k,localStorage[k]]))}
function transferData(){
 screenEl.innerHTML=`<section><h1>Sao lưu và chuyển thiết bị</h1><p>Bản web và bản offline lưu riêng trong trình duyệt. Để chuyển dữ liệu, xuất bản sao tại nơi bạn đang học rồi nhập bản sao ở nơi mới.</p>
 <ul class=ideas><li>Bao gồm kết quả, lịch sử làm bài, ghi chú, dấu trang, mục tiêu và tài liệu bạn đã nạp.</li><li>Kho sách riêng dùng tệp gốc riêng. Tệp sao lưu không mã hóa. Hãy giữ riêng và chỉ nhập bản do bạn tạo.</li><li>Khi khôi phục, dữ liệu học tập và tài liệu cá nhân trên trình duyệt này sẽ bị thay thế. Nên xuất bản sao hiện tại trước.</li></ul>
 <div class=opts><button id=backup class=go>Xuất bản sao ZIP</button><button id=restore>Nhập bản sao ZIP</button></div><input hidden type=file accept=".zip" id=importData><p role=status id=transferState></p></section>`
 const status=$('transferState')
 async function perform(fn){$('backup').disabled=$('restore').disabled=true;try{status.textContent='Đang xử lý…';await fn()}catch(e){status.textContent='Chưa hoàn tất. '+e.message}finally{if($('backup'))$('backup').disabled=$('restore').disabled=false}}
 $('backup').onclick=()=>perform(async()=>{
 let blob=await exportBundle();let a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='Sao lưu học tập '+new Date().toISOString().slice(0,10)+'.zip';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),60000);status.textContent='Đã tạo bản sao. Kiểm tra tệp trong thư mục tải xuống.'
 })
 $('restore').onclick=()=>$('importData').click()
 $('importData').onchange=e=>{let f=e.target.files[0];e.target.value='';if(f)perform(async()=>{let bundle=await parseBundle(f);if(!confirm('Khôi phục dữ liệu và '+bundle.docs.length+' tài liệu? Thao tác này thay thế tiến độ và tài liệu hiện tại.')){status.textContent='Đã hủy.';return}await putBundle(bundle);location.replace('index.html#home');location.reload()})}
}
function personalDB(){return new Promise((ok,no)=>{let r=indexedDB.open('MTstudioNotebook',1);r.onupgradeneeded=()=>r.result.createObjectStore('docs',{keyPath:'id',autoIncrement:true});r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)})}
async function exportBundle(){
 const db=await personalDB(),docs=await new Promise((ok,no)=>{let r=db.transaction('docs').objectStore('docs').getAll();r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)});db.close()
 const archive={},meta={format:'mt-prep-3',exportedAt:new Date().toISOString(),origin:location.origin,state:snapshot(),docs:[]}
 for(let x of docs){archive['docs/'+x.id]=new Uint8Array(await x.file.arrayBuffer());meta.docs.push({id:x.id,title:x.title,lesson:x.lesson,goal:x.goal,topic:x.topic,name:x.file.name,type:x.file.type})}
 archive['studio.json']=fflate.strToU8(JSON.stringify(meta));return new Blob([fflate.zipSync(archive,{level:1})],{type:'application/zip'})
}
async function parseBundle(file){
 let size=0
 let raw=fflate.unzipSync(new Uint8Array(await file.arrayBuffer()),{filter:e=>{if(!/^(studio\.json|docs\/\d+)$/.test(e.name))return false;size+=e.originalSize;if(size>350000000)throw Error('Bản sao vượt 350 MB.');return true}})
 if(!raw['studio.json'])throw Error('Không tìm thấy dữ liệu Studio.')
 const x=JSON.parse(fflate.strFromU8(raw['studio.json']))
 if(x.format!=='mt-prep-3'||!Array.isArray(x.docs)||!x.state||Object.entries(x.state).some(([k,v])=>!ours(k)||typeof v!=='string'))throw Error('Sai định dạng bản sao.')
 for(let k of ['fmXP','mt_bank_studio_v1','prodScore','nDone'])if(x.state[k])JSON.parse(x.state[k])
 if(x.state.track&&!programIds.includes(x.state.track))throw Error('Sai mục tiêu.')
 x.docs=x.docs.map(m=>{if(!Number.isInteger(m.id)||!raw['docs/'+m.id]||typeof m.title!=='string'||typeof m.name!=='string'||!/\.(pdf|pptx?|xlsx?|docx)$/i.test(m.name))throw Error('Thiếu tài liệu hợp lệ.');return {id:m.id,title:m.title,lesson:m.lesson,goal:m.goal,topic:m.topic,file:new File([raw['docs/'+m.id]],m.name,{type:m.type})}})
 return x
}
async function putBundle(x){
 const db=await personalDB(),before=snapshot()
 function apply(data){for(let k of Object.keys(localStorage).filter(ours))localStorage.removeItem(k);for(let [k,v] of Object.entries(data))localStorage.setItem(k,v)}
 try{
 await new Promise((ok,no)=>{let tx=db.transaction('docs','readwrite'),s=tx.objectStore('docs');tx.oncomplete=ok;tx.onabort=()=>no(tx.error||Error('Không thể khôi phục.'));try{s.clear();for(let d of x.docs)s.add(d);apply(x.state)}catch(e){tx.abort();no(e)}})
 }catch(e){apply(before);throw e}finally{db.close()}
}
