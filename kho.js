// Kho sách riêng: tệp chỉ nằm trong trình duyệt này, tách khỏi tài liệu cá nhân và bản sao lưu.
const khoGoals={'case-mastery':'Business Case',cma:'CMA / FP&A',mt:'MT Finance',gens:'GenS SSI',vcb:'Vietcombank',bidv:'BIDV',cfa:'CFA Level I',khac:'Tài liệu khác'}
const khoFold=s=>String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/gi,'d').toLowerCase()
let khoMap,khoBusy=false,khoState=''
function khoRead(){return khoMap||(khoMap=fetch('data/kho.json?v=1').then(r=>{if(!r.ok)throw Error();return r.json()}).catch(()=>{khoMap=null;return {books:{},read:{}}}))}
function khoDB(){return new Promise((ok,no)=>{const r=indexedDB.open('FinanceMasteryKho',1);r.onupgradeneeded=()=>r.result.createObjectStore('docs',{keyPath:'id'});r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)})}
async function khoTx(mode,fn){
 const db=await khoDB()
 try{return await new Promise((ok,no)=>{const t=db.transaction('docs',mode),r=fn(t.objectStore('docs'));t.oncomplete=()=>ok(r&&r.result);t.onabort=t.onerror=()=>no(t.error||Error('Không lưu được.'))})}finally{db.close()}
}
const khoAll=()=>khoTx('readonly',s=>s.getAll()).catch(()=>[])
const khoSize=n=>n>=1e9?(n/1e9).toFixed(1).replace('.',',')+' GB':n>=1e5?Math.round(n/1e6*10)/10+' MB':Math.max(1,Math.round(n/1000))+' KB'

let khoTable
function khoCrc(bytes,c){
 if(!khoTable){khoTable=new Uint32Array(256);for(let n=0;n<256;n++){let k=n;for(let j=0;j<8;j++)k=k&1?0xEDB88320^k>>>1:k>>>1;khoTable[n]=k>>>0}}
 for(let i=0;i<bytes.length;i++)c=khoTable[(c^bytes[i])&255]^c>>>8
 return c
}
async function khoFileCrc(file){let c=-1;for(let p=0;p<file.size;p+=8388608)c=khoCrc(new Uint8Array(await file.slice(p,p+8388608).arrayBuffer()),c);return (c^-1)>>>0}

// Đọc mục lục ZIP theo từng đoạn, không nạp cả tệp vào bộ nhớ.
async function khoZip(file){
 const tail=new DataView(await file.slice(Math.max(0,file.size-65557)).arrayBuffer());let e=tail.byteLength-22
 while(e>=0&&tail.getUint32(e,true)!==0x06054b50)e--
 if(e<0)throw Error('Tệp ZIP bị hỏng hoặc chưa tải xong.')
 const size=tail.getUint32(e+12,true),start=tail.getUint32(e+16,true)
 if(start===0xffffffff||size===0xffffffff)throw Error('ZIP lớn hơn 4 GB. Hãy giải nén rồi chọn thư mục.')
 const buf=await file.slice(start,start+size).arrayBuffer(),v=new DataView(buf),out=[]
 for(let p=0;p+46<=size&&v.getUint32(p,true)===0x02014b50;){
  const n=v.getUint16(p+28,true),raw=new Uint8Array(buf,p+46,n);let name
  try{name=new TextDecoder('utf-8',{fatal:true}).decode(raw)}catch{name=new TextDecoder('windows-1252').decode(raw)}
  out.push({name:name.replace(/\\/g,'/').replace(/â€“/g,'–').normalize('NFC'),locked:v.getUint16(p+8,true)&1,method:v.getUint16(p+10,true),crc:v.getUint32(p+16,true),packed:v.getUint32(p+20,true),size:v.getUint32(p+24,true),at:v.getUint32(p+42,true)})
  p+=46+n+v.getUint16(p+30,true)+v.getUint16(p+32,true)
 }
 return out
}
async function khoUnzip(file,x){
 if(x.locked)throw Error('có mật khẩu')
 const h=new DataView(await file.slice(x.at,x.at+30).arrayBuffer()),from=x.at+30+h.getUint16(26,true)+h.getUint16(28,true),part=file.slice(from,from+x.packed)
 const blob=x.method===0?part:x.method===8?await new Response(part.stream().pipeThrough(new DecompressionStream('deflate-raw'))).blob():null
 if(!blob||blob.size!==x.size)throw Error('không giải nén được')
 return blob
}

const khoTypes={pdf:'application/pdf',pptx:'application/vnd.openxmlformats-officedocument.presentationml.presentation',docx:'application/vnd.openxmlformats-officedocument.wordprocessingml.document',xlsx:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'}
const khoExt=n=>n.split('.').pop().toLowerCase()
// Xếp mục tiêu và topic theo thư mục, tên tệp và mã sách của bộ tài liệu.
function khoPlace(path,map){
 const file=path.split('/').pop(),p=khoFold(path),n=khoFold(file),dir=p.slice(0,-n.length),goals=new Set(),topics=new Set()
 let code=(file.match(/^(MIT\d\d|VT\d+|S\d+|[A-Z]{2,4})\s*[-–]\s/)||[])[1]||''
 if(code==='QA'&&/aqua/.test(n))code='AQ'
 if(!map.books[code])code=''
 const title=(code?file.replace(/^\S+\s*[-–]\s*/,''):file).replace(/\.[^.]+$/,'').replace(/_/g,' ').replace(/\s+/g,' ').trim()
 const add=(...t)=>t.forEach(x=>topics.add(x))
 if(code){
  for(const [t,rows] of Object.entries(map.read))if(rows.some(r=>r[0]===code)){add(t);goals.add(t.startsWith('cma')?'cma':'case-mastery')}
  if(!goals.size||/sach chuyen sau/.test(dir))goals.add('case-mastery')
  return {title,code,goals:[...goals],topics:[...topics]}
 }
 if(/\bcfa|cfa1|schweser|uworld|fintree|finquiz|\bsapp/.test(p))goals.add('cfa')
 else if(/vietcombank/.test(n))goals.add('vcb')
 else if(/aptitude|quy luat hinh|suy luan so lieu|doc hieu|phan doan tinh huong|\bshl\b|talent ?q|\baon\b/.test(dir)||/aptitude|reasoning/.test(n)){
  goals.add('mt');goals.add('gens')
  const kind=s=>/dien chu so/.test(s)?'quant.arith':/nhan dinh ve chi phi/.test(s)?'quant.di':/thong tin trong van ban/.test(s)?'arg.verbal':/quy luat hinh|hinh|truu tuong|abstract|diagrammatic/.test(s)?'logic.abstract':/so lieu|bieu do|numerical/.test(s)?'quant.di':/doc hieu|ngon ngu|verbal/.test(s)?'arg.verbal':/phan doan|tinh huong|situational/.test(s)?'eq.sjt':/suy dien|logic|deductive/.test(s)?'logic.deductive':''
  const k=kind(n)||kind(dir);if(k)add(k)
 }else if(/business case|case mastery|sach chuyen sau|tinh huong kinh doanh|trung tam danh gia|assessment centre|mock ?test/.test(p)||/lazmall|m&a|slide buoi|market sizing|brand comm/.test(n)){
  goals.add('case-mastery')
  if(!/sach chuyen sau/.test(dir)){goals.add('mt');goals.add('gens');add('biz.case')}
  for(const [re,...t] of [[/sap nhap|m&a/,'case.18'],[/bieu do/,'case.03'],[/market sizing|quy mo va gia nhap/,'case.04','case.07'],[/tong quan va gia nhap/,'case.01','case.07'],[/ra mat san pham|new product/,'case.10'],[/truyen thong thuong hieu|brand comm/,'case.12'],[/toi uu loi nhuan|profit opt/,'case.14'],[/slide buoi 1|tong quan business/,'case.01'],[/thao luan nhom|hoat dong nhom|danh gia ung vien/,'case.23'],[/gia xang/,'case.11','case.14'],[/bong ro/,'case.14'],[/lazmall/,'case.07']])if(re.test(n))add(...t)
 }else if(/\bbidv/.test(n))goals.add('bidv')
 else goals.add('khac')
 return {title,code,goals:[...goals],topics:[...topics]}
}
const khoSkip=n=>/(^|\/)(__MACOSX|\._)/.test(n)||!khoTypes[khoExt(n)]

async function khoImport(files,say){
 const map=await khoRead(),have=new Map((await khoAll()).map(d=>[d.id,d])),jobs=[],failed=[];let added=0,known=0,ignored=0
 const queue=(path,size,crc,open,pack)=>jobs.push({path,size,crc,open,pack})
 for(const f of files){
  const path=(f.webkitRelativePath||f.name).normalize('NFC')
  if(/\.zip$/i.test(f.name)){
   say('Đang đọc mục lục '+f.name)
   try{for(const x of await khoZip(f)){if(x.name.endsWith('/'))continue;if(khoSkip(x.name)){ignored++;continue}queue(x.name,x.size,x.crc,()=>khoUnzip(f,x),f.name.replace(/\.zip$/i,''))}}catch(e){failed.push(f.name+': '+e.message)}
  }else if(khoSkip(path))ignored++
  else queue(path,f.size,null,async()=>f,path.includes('/')?path.split('/')[0]:'Tệp rời')
 }
 try{await navigator.storage?.persist?.()}catch{}
 const total=jobs.reduce((n,j)=>n+j.size,0),est=await navigator.storage?.estimate?.().catch(()=>null)
 if(est?.quota&&total>est.quota-est.usage){const over=jobs.length+' tệp cần khoảng '+khoSize(total)+', trình duyệt còn '+khoSize(est.quota-est.usage)+'.';if(!confirm(over+' Vẫn nạp đến khi đầy?'))return {added,known,ignored,failed:[over]}}
 let i=0,done=0
 for(const j of jobs){
  i++;say('Đang nạp '+i+'/'+jobs.length+' · '+j.path.split('/').pop(),total?done/total:0)
  try{
   let blob;if(j.crc==null){blob=await j.open();j.crc=await khoFileCrc(blob)}
   const id='kho'+j.crc.toString(16)+'-'+j.size,at=khoPlace(j.path,map),old=have.get(id)
   if(old){
    const goals=[...new Set([...old.goals.filter(g=>g!=='khac'||at.goals.includes('khac')),...at.goals.filter(g=>g!=='khac'||!old.goals.length)])],topics=[...new Set([...old.topics,...at.topics])]
    known++;if(goals.length!==old.goals.length||topics.length!==old.topics.length||at.code&&!old.code){const next={...old,goals:goals.length?goals:old.goals,topics,code:old.code||at.code};await khoTx('readwrite',s=>s.put(next));have.set(id,next)}
   }else{
    blob=blob||await j.open();const name=j.path.split('/').pop(),doc={id,...at,name,path:j.path,pack:j.pack,size:j.size,file:new File([blob],name,{type:khoTypes[khoExt(name)]})}
    await khoTx('readwrite',s=>s.put(doc));have.set(id,doc);added++
   }
  }catch(e){
   failed.push(j.path.split('/').pop()+': '+(e?.name==='QuotaExceededError'?'hết dung lượng trình duyệt':e?.message||'lỗi đọc tệp'))
   if(e?.name==='QuotaExceededError')break
  }
  done+=j.size
 }
 return {added,known,ignored,failed}
}

function khoOpen(d,page){return khoExt(d.name)==='pdf'?readPDF(d.file,d.title,d.id,page):officeView(d.file,d.title)}
function khoRow(d,note,page){
 const row=document.createElement('div'),b=document.createElement('button');row.className='doc17'
 b.innerHTML='<small>'+esc(khoExt(d.name).toUpperCase())+'</small><span>'+esc(d.title)+(note?' <i class="khoNote">'+esc(note)+'</i>':'')+'</span>';b.onclick=()=>khoOpen(d,page);row.append(b);return row
}
const khoFolder=d=>{
 const s=d.path.split('/').slice(0,-1).map(x=>x.replace(/^\d+\s*[-–.]\s*/,'').trim()).filter(x=>x&&!/^(Lý thuyết|Bài tập|CFA Lv1)$/.test(x))
 const lang=s.find(x=>/^Tiếng (Anh|Việt)$/.test(x)),rest=s.filter(x=>x!==lang),kind=/(^|\/)\d* ?-? ?Bài tập\//.test(d.path)?'Bài tập':''
 return [kind,...rest.slice(-2)].filter(Boolean).join(' · ')+(lang?' ('+lang+')':'')||d.pack
}
function khoGroups(box,docs,open){
 const bins=new Map();for(const d of docs){const k=khoFolder(d);if(!bins.has(k))bins.set(k,[]);bins.get(k).push(d)}
 for(const [k,arr] of [...bins].sort((a,b)=>a[0].localeCompare(b[0],'vi',{numeric:true}))){
  const el=document.createElement('details'),h=document.createElement('summary');el.className='shelf19';el.open=!!open||bins.size===1;h.innerHTML=esc(k)+'<small>'+arr.length+' tệp</small>';el.append(h)
  let filled=false;const fill=()=>{if(filled||!el.open)return;filled=true;for(const d of arr.sort((a,b)=>a.title.localeCompare(b.title,'vi',{numeric:true})))el.append(khoRow(d,khoSize(d.size)))};el.ontoggle=fill;fill();box.append(el)
 }
}
// Lưu trữ của từng chương trình: phần sách đã nạp.
function khoArchive(goal,box){return khoAll().then(all=>{
 if(!box.isConnected)return
 const docs=all.filter(d=>d.goals.includes(goal)||goal==='mt'&&d.goals.includes('cfa'))
 box.innerHTML='<h2>Kho sách riêng</h2>'+(docs.length?'<p>'+docs.length+' tệp trong trình duyệt này. <a href="#kho">Quản lý kho</a></p>':'<p>Sách và slide gốc nằm trong kho riêng trên trình duyệt của bạn. <a href="#kho">Nạp sách vào kho</a></p>')
 khoGroups(box,docs)
})}
// Trong topic: trang cần đọc của từng sách, rồi tới slide và đề liên quan.
async function khoTopic(t,box){
 const [map,all]=await Promise.all([khoRead(),khoAll()]);if(!box.isConnected)return
 const rows=map.read[t.id]||[],docs=all.filter(d=>d.topics.includes(t.id)&&!(d.code&&rows.some(r=>r[0]===d.code)))
 if(!rows.length&&!docs.length)return
 const card=document.createElement('section');card.className='card21';card.innerHTML='<h2>Sách và slide gốc</h2>';box.append(card)
 let missing=0
 for(const [title,main] of [['Đọc chính',1],['Đọc bổ trợ',0]]){
  const part=rows.filter(r=>r[3]===main);if(!part.length)continue
  card.insertAdjacentHTML('beforeend','<h3>'+title+'</h3>')
  for(const [code,a,b] of part){
   const d=all.find(x=>x.code===code),range='trang '+a+'–'+b
   if(d)card.append(khoRow(d,range,a));else{missing++;card.insertAdjacentHTML('beforeend','<div class="doc17 khoOff"><span>'+esc(map.books[code]||code)+' <i class="khoNote">'+range+' · chưa nạp</i></span></div>')}
  }
 }
 if(docs.length){if(rows.length)card.insertAdjacentHTML('beforeend','<h3>Slide và bài tập</h3>');for(const d of docs)card.append(khoRow(d,khoFolder(d)))}
 if(missing)card.insertAdjacentHTML('beforeend','<p><a href="#kho">Nạp sách vào kho</a></p>')
}
function khoPage(){
 screenEl.innerHTML='<main class="desk20 fm21 kho23"><h1>Kho sách riêng</h1><p>Chọn các tệp ZIP tài liệu gốc trên máy, không cần giải nén. Web tự xếp sách theo chương trình và topic.</p><section class="card21"><div class="row21"><label class="go khoPick">Chọn ZIP hoặc tệp<input type=file multiple accept=".zip,.pdf,.pptx,.docx,.xlsx"></label><label class="go khoPick khoAlt">Chọn thư mục<input type=file webkitdirectory multiple></label></div><progress max=1 value=0 hidden></progress><p role=status></p><p class="note21">Tệp chỉ lưu trong trình duyệt này, không gửi lên mạng và không nằm trong bản sao lưu. Hãy giữ các tệp ZIP gốc để nạp lại khi đổi máy.</p></section><div class="filters21"><input type=search placeholder="Tìm tên sách, slide, đề" aria-label="Tìm trong kho"></div><div id="khoList"></div></main>'
 const root=screenEl.querySelector('.kho23'),[pick,folder]=root.querySelectorAll('input[type=file]'),status=root.querySelector('[role=status]'),bar=root.querySelector('progress'),find=root.querySelector('input[type=search]'),list=root.querySelector('#khoList')
 let docs=[]
 const lock=()=>{pick.disabled=folder.disabled=khoBusy}
 function draw(){
  const q=khoFold(find.value.trim()),show=q?docs.filter(d=>khoFold(d.title+' '+d.path).includes(q)):docs;list.replaceChildren()
  for(const [g,name] of Object.entries(khoGoals)){
   const mine=show.filter(d=>d.goals[0]===g);if(!mine.length)continue
   const s=document.createElement('section');s.innerHTML='<h2 class="area21">'+esc(name)+' <small>'+mine.length+' tệp</small></h2>';khoGroups(s,mine,q);list.append(s)
  }
  if(!show.length)list.innerHTML='<p>'+(q?'Không tìm thấy tài liệu.':'Kho đang trống.')+'</p>'
  if(docs.length&&!q){const b=document.createElement('button');b.textContent='Xóa toàn bộ kho';b.onclick=async()=>{if(khoBusy||!confirm('Xóa '+docs.length+' tệp khỏi trình duyệt? Tệp gốc trên máy không bị ảnh hưởng.'))return;await khoTx('readwrite',s=>s.clear());khoState='Đã xóa kho.';load()};list.append(b)}
 }
 const load=()=>khoAll().then(d=>{if(!root.isConnected)return;docs=d;if(!khoBusy)status.textContent=khoState||(d.length?d.length+' tệp, '+khoSize(d.reduce((n,x)=>n+x.size,0)):'');draw()})
 async function run(input){
  const files=[...input.files];if(!files.length||khoBusy)return
  khoBusy=true;khoState='';lock();bar.hidden=false
  try{
   const r=await khoImport(files,(t,v)=>{status.textContent=t;if(v!=null)bar.value=v})
   khoState='Đã nạp '+r.added+' tệp mới.'+(r.known?' '+r.known+' tệp đã có sẵn trong kho.':'')+(r.failed.length?' '+r.failed.length+' tệp lỗi: '+r.failed.slice(0,5).join('; '):'')
  }catch(e){khoState='Chưa nạp được. '+(e?.message||'')}
  khoBusy=false;input.value='';bar.hidden=true;lock();if(root.isConnected)load();else if(location.hash==='#kho')khoPage()
 }
 pick.onchange=()=>run(pick);folder.onchange=()=>run(folder);find.oninput=draw;lock();if(khoBusy)status.textContent='Đang nạp ở nền. Giữ trang này mở.';load()
}
addEventListener('beforeunload',e=>{if(khoBusy)e.preventDefault()})
