(()=>{
const dialog=document.createElement('dialog');dialog.id='paper';dialog.innerHTML=`<style>
#paper{width:min(1100px,97vw);max-width:98vw;height:95vh;max-height:97vh;border:none;border-radius:12px;padding:0;background:#e1e8e4;color:#183a33;overflow:hidden}#paper::backdrop{background:#0c251fbc}#paper[open]{display:flex;flex-direction:column}#paper div.tools{display:flex;align-items:center;justify-content:center;gap:6px;flex-wrap:wrap;background:white;padding:8px}#paper button,#paper input,#paper a{font:17px "Times New Roman";padding:6px;border-radius:5px;border:1px solid #bad2c6;color:#154634;background:#f7fbf8;cursor:pointer}#paper button:disabled{opacity:.4}#paper b{width:100%;text-align:center;font-size:17px}#paper .sheet{position:relative;min-height:0;overflow:auto;overscroll-behavior:contain;overflow-anchor:none;flex:1;text-align:center;padding:1px 0;scrollbar-gutter:stable}#paper .leaf{margin:12px auto;background:white;position:relative;color:#55716b}#paper .leaf:empty:before{content:attr(data-title);position:absolute;inset:40% 0 auto}#paper canvas{width:100%;height:100%}#paper canvas{margin:0;display:block;box-shadow:0 2px 8px #16352620;max-width:none}
</style><div class=tools><b></b>Trang <input type=number min=1 style="width:60px" aria-label="Trang PDF"><span></span><button id=smaller>−</button><button id=bigger>＋</button><button id=pin>Đánh dấu</button><button id=jump>Đến dấu</button><a target="_blank" rel="noopener">Mở riêng</a><button id=shut>Đóng ×</button></div><div class=sheet tabindex=0 aria-label="Cuộn để đọc tài liệu"></div>`
document.body.append(dialog)
const el=s=>dialog.querySelector(s),sheet=el('.sheet'),inp=el('input')
let doc,page,zoom,key,loadId=0,tmp,leaves=[],ratio,frame,lastWidth
const body=document.createElement('div'),sidebar=document.createElement('nav'),tools=el('.tools')
body.className='spread20';sidebar.className='outline20';sidebar.setAttribute('aria-label','Mục lục tài liệu')
dialog.append(body);body.append(sidebar,sheet)
const css=document.createElement('style')
css.textContent=`
#paper .paint20 a.ref20{pointer-events:none}#paper a.ref20:hover{box-shadow:inset 0 -2px #007f67}#paper .outline20 a.more20{display:block;text-align:center;margin:12px 0;font-size:16px}
#paper{width:99vw;height:98dvh;max-width:99vw;max-height:98dvh;margin:auto;padding:0;font-family:"Times New Roman",serif}
#paper .spread20{display:flex;flex:1;min-height:0;position:relative}
#paper .outline20{width:clamp(238px,22vw,350px);flex:none;background:#fcfcfa;overflow:auto;padding:16px 12px;text-align:left;border-right:1px solid #ccd8d3;box-sizing:border-box;display:block}
#paper .outline20[hidden]{display:none}
#paper .outline20 button{display:block;width:100%;text-align:left;line-height:1.3;border:0;background:none;margin:3px 0;padding:8px 10px;font-size:16px}
#paper .outline20 button[data-level="1"]{font-weight:bold}
#paper .outline20 button[data-level="2"]{padding-left:24px;font-size:15px}
#paper .outline20 button[data-level="3"]{padding-left:36px;font-size:15px}
#paper .outline20 button.current,#paper .outline20 button:hover{background:#dceee6}
#paper .tools{border-bottom:1px solid #d6e0db;gap:5px;padding:7px}
#paper .tools b{width:auto;flex:1 1 170px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;text-align:left}
#paper .tools button,#paper .tools a,#paper .tools input{font-size:16px;min-height:34px;box-sizing:border-box}
#paper .tools button[aria-pressed=true]{background:#12493a;color:white}
#paper .tools button.mark20[aria-pressed=true]{background:#ffdb58;color:#13231c}
#paper .sheet{min-width:0;padding-inline:8px;box-sizing:border-box}
#paper .sheet.paint20 .leaf{touch-action:none;cursor:crosshair;user-select:none}
#paper .wash20{position:absolute;background:rgba(255,220,30,.46);mix-blend-mode:multiply;pointer-events:none;z-index:2;border-radius:2px}
#paper .notes20{position:absolute;right:16px;top:8px;width:min(360px,90%);z-index:8;background:#fff6ce;padding:16px;border-radius:10px;box-shadow:0 5px 25px #23342b40;box-sizing:border-box}
#paper .notes20 textarea{display:block;box-sizing:border-box;width:100%;font:18px/1.4 'Times New Roman';padding:10px;background:#fffdf4;min-height:140px;margin:8px 0}
#paper .leaf.hasnote20:after{position:absolute;content:'✎';top:0;right:0;background:#ffd659;color:#142a20;padding:5px 10px;pointer-events:none}
@media(max-width:800px){#paper .outline20{position:absolute;left:0;top:0;bottom:0;width:min(88vw,335px);z-index:6;box-shadow:5px 0 24px #12261c28}#paper .tools b{display:none}#paper .tools button,#paper .tools input,#paper .tools a{font-size:14px;padding:4px}#paper div.tools{gap:3px}#paper .sheet{padding-inline:2px}}
`
dialog.append(css)
function tool20(name,fn){const b=document.createElement('button');b.type='button';b.textContent=name;b.onclick=fn;tools.insertBefore(b,el('#pin'));return b}
const toc20=tool20('Mục lục',()=>{toggle20(!sidebar.hidden);localStorage.hide20=sidebar.hidden?'yes':'no'});tools.prepend(toc20)
function toggle20(hide){sidebar.hidden=hide;toc20.textContent=hide?'☰ Mục lục':'Ẩn mục lục';toc20.setAttribute('aria-expanded',String(!hide))}
let marks=[],notes={},drawing=null,pen=false,focusPage=1,sections=[],sizes=[]
const narrow=()=>innerWidth<=800
function go20(num){
 if(narrow())toggle20(true)
 let n=leaves[num-1];if(n)sheet.scrollTo({top:n.offsetTop-10,behavior:window.matchMedia?.('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'})
}
function tree20(){
 sidebar.replaceChildren()
 const title=document.createElement('strong');title.textContent='Mục lục';sidebar.append(title)
 let rows=sections.length?sections:leaves.map((_,i)=>[1,'Trang '+(i+1),i+1])
 for(const [lev,t,num] of rows){
 const b=document.createElement('button');b.dataset.level=lev;b.dataset.p=num;b.textContent=t;b.onclick=()=>go20(num);sidebar.append(b)
 }
 const nums=[...new Set([...Object.keys(notes).map(Number),...marks.map(x=>x.page)])].sort((a,b)=>a-b)
 if(nums.length){const h=document.createElement('h4');h.textContent='Trang đã chú thích';sidebar.append(h)
 for(let num of nums){const b=document.createElement('button');b.textContent='Trang '+num+' · '+(notes[num]?.slice(0,42)||'Đã tô vàng');b.onclick=()=>{go20(num);if(notes[num])edit20(num)};sidebar.append(b)}}
 const id=base29.match(/^page23:Handbook20\/(.*)\.pdf$/)?.[1]
 if(id&&window.handbook20?.[id]){
 for(const [title,url] of [['Tài liệu cùng chủ đề',id==='bidv-product'?'study.html#products':'study.html#lib?goal='+localStorage.track+'&topic='+id],['Luyện tập',id==='bidv-product'?'study.html#products':'study.html#topic?goal='+localStorage.track+'&id='+encodeURIComponent(id)+'&tab=practice']]){
 const a=document.createElement('a');a.className='more20';a.href=url;a.textContent=title;a.onclick=()=>dialog.close();sidebar.append(a)
 }}
 follow20()
}
function follow20(){
 const on=sections.filter(s=>s[2]<=page).at(-1)?.[2]||page
 sidebar.querySelectorAll('[data-p]').forEach(b=>b.classList.toggle('current',+b.dataset.p===on))
}
function redraw20(n){
 n.querySelectorAll('.wash20').forEach(x=>x.remove())
 n.classList.toggle('hasnote20',!!notes[n.idx+1])
 for(const m of marks.filter(m=>m.page===n.idx+1)){const layer=document.createElement('div');layer.className='wash20';Object.assign(layer.style,{left:m.x+'%',top:m.y+'%',width:m.w+'%',height:m.h+'%'});n.append(layer)}
}
function save20(){
 try{localStorage.setItem(key+'marks20',JSON.stringify({marks,notes}));tree20();for(let n of active)redraw20(n);return true}catch{alert('Không đủ bộ nhớ để lưu chú thích.');return false}
}
function pen20(v){pen=v;highlight.setAttribute('aria-pressed',String(pen));sheet.classList.toggle('paint20',pen);highlight.textContent=pen?'Kéo để tô':'Tô vàng'}
const highlight=tool20('Tô vàng',()=>pen20(!pen));highlight.className='mark20';highlight.title='Bật rồi kéo qua một dòng chữ hoặc công thức. Tắt để cuộn trên màn hình cảm ứng.'
tool20('Hoàn tác tô',()=>{let i=marks.findLastIndex(m=>m.page===page);if(i>=0){marks.splice(i,1);save20()}})
const note=document.createElement('section');note.className='notes20';note.hidden=true;note.innerHTML='<strong></strong><textarea aria-label="Nội dung ghi chú" placeholder="Ghi chú cho trang này…"></textarea><button>Đóng</button> <small role="status"></small>';body.append(note)
function edit20(num){focusPage=num;note.hidden=false;note.querySelector('strong').textContent='Ghi chú · Trang '+num;note.querySelector('textarea').value=notes[num]||'';note.querySelector('small').textContent='Tự lưu trên trình duyệt';note.querySelector('textarea').focus()}
note.querySelector('textarea').oninput=e=>{if(e.target.value.trim())notes[focusPage]=e.target.value;else delete notes[focusPage];if(save20())note.querySelector('small').textContent='Đã lưu'}
note.querySelector('button').onclick=()=>note.hidden=true
tool20('Ghi chú',()=>{if(doc)edit20(page)})
function coord(e,n){const r=n.getBoundingClientRect(),pct=x=>Math.min(100,Math.max(0,100*x));return [pct((e.clientX-r.left)/r.width),pct((e.clientY-r.top)/r.height)]}
sheet.onpointerdown=e=>{const n=e.target.closest('.leaf');if(!pen||!n||!e.isPrimary)return;e.preventDefault();sheet.setPointerCapture(e.pointerId);const [x,y]=coord(e,n);drawing={n,x,y,p:e.pointerId,m:{page:n.idx+1,x,y,w:0,h:0}};marks.push(drawing.m)}
sheet.onpointermove=e=>{if(!drawing||drawing.p!==e.pointerId)return;let {n,x,y,m}=drawing,[u,v]=coord(e,n);Object.assign(m,{x:Math.min(x,u),y:Math.min(y,v),w:Math.abs(u-x),h:Math.abs(v-y)});redraw20(n)}
sheet.onpointerup=sheet.onpointercancel=e=>{if(!drawing)return;const {m}=drawing;if(e.type==='pointercancel'||m.w<.4||m.h<.12)marks.pop();drawing=null;save20();pen20(false)}
const finish=tool20('Hoàn thành',()=>{if(!doc)return;localStorage[base29+'done20']=localStorage[base29+'done20']==='1'?'0':'1';showDone()})
function showDone(){finish.textContent=localStorage[base29+'done20']==='1'?'✓ Đã học':'Hoàn thành';finish.setAttribute('aria-pressed',String(localStorage[base29+'done20']==='1'))}
async function outline20(book,seq){
 let out=[]
 try{
 async function visit(items,l){
 for(let it of items||[]){if(seq!==loadId)return
 let d=typeof it.dest==='string'?await book.getDestination(it.dest):it.dest
 if(d){let p=Number.isInteger(d[0])?d[0]:await book.getPageIndex(d[0]);out.push([l,it.title,p+1])}
 await visit(it.items,l+1)
 }}
 await visit(await book.getOutline(),1)
 }catch{}
 if(seq===loadId){sections=out;tree20()}
}
const active=new Set()
function discard(n){
 active.delete(n);n.task?.cancel();n.task=null;n.token=null;n.replaceChildren()
}
async function draw(n){
 active.add(n)
 const token=n.token={}
 try{
 const p=await doc.getPage(n.idx+1)
 if(token!==n.token)return
 const unit=p.getViewport({scale:1}),w=n.clientWidth,h=Math.round(w*unit.height/unit.width)
 if(h!==n.clientHeight){const delta=h-n.clientHeight;n.style.height=h+'px';if(n.idx<page-1)sheet.scrollTop+=delta}
 const view=p.getViewport({scale:Math.min(Math.max(2,window.devicePixelRatio||1),Math.sqrt(10200000/(w*h)))*w/unit.width}),buf=document.createElement('canvas')
 buf.width=view.width;buf.height=view.height
 n.task=p.render({canvasContext:buf.getContext('2d'),viewport:view})
 await n.task.promise
 if(token===n.token){n.task=null;n.replaceChildren(buf);redraw20(n)
 if(key.includes('@29:')||key.startsWith('page23:Handbook20/')||key.startsWith('page23:SanPham/'))try{
 const links=await p.getAnnotations()
 for(const item of links){
 if(n.token!==token)return
 const [x,y,u,v]=unit.convertToViewportRectangle(item.rect)
 const a=document.createElement('a')
 if(item.url&&/^https:\/\//i.test(item.url)){a.href=item.url;a.target='_blank';a.rel='noopener noreferrer';a.title='Đọc nguồn · '+new URL(item.url).hostname}
 else if(Array.isArray(item.dest)){let num=1+await doc.getPageIndex(item.dest[0]);a.href='#';a.title='Đến trang '+num;a.onclick=e=>{e.preventDefault();go20(num)}}else continue
 Object.assign(a.style,{position:'absolute',padding:'0',border:'0',background:'transparent',left:100*Math.min(x,u)/unit.width+'%',top:100*Math.min(y,v)/unit.height+'%',width:100*Math.abs(u-x)/unit.width+'%',height:100*Math.abs(v-y)/unit.height+'%'})
 a.className='ref20';a.setAttribute('aria-label',a.title);n.append(a)
 }
 }catch{}}
 }catch(e){if(token===n.token)n.textContent='Không đọc được trang này. Hãy chọn Mở riêng.'}
}
function sync(){
 if(!doc||!leaves.length)return
 const y=sheet.scrollTop,H=sheet.clientHeight
 let i=0,j=leaves.length-1
 while(i<j){let m=(i+j+1)>>1;if(leaves[m].offsetTop<=y+H*.32)i=m;else j=m-1}
 if(y+H>=sheet.scrollHeight-2)i=leaves.length-1
 if(page!==i+1){page=i+1;follow20()}
 if(document.activeElement!==inp)inp.value=page
 localStorage[key]=page;localStorage[key+'offset']=(y-leaves[i].offsetTop)/leaves[i].clientHeight
 el('#jump').disabled=!localStorage[key+'pin'];el('#pin').textContent=+localStorage[key+'pin']===page?'✓ Đã đánh dấu':'Đánh dấu'
 const near=n=>n.offsetTop+n.clientHeight>y-H&&n.offsetTop<y+2*H
 for(const n of active)if(!near(n))discard(n)
 for(let k=i;k>=0&&near(leaves[k]);k--)if(!active.has(leaves[k]))draw(leaves[k])
 for(let k=i+1;k<leaves.length&&near(leaves[k]);k++)if(!active.has(leaves[k]))draw(leaves[k])
}
sheet.onscroll=()=>{cancelAnimationFrame(frame);frame=requestAnimationFrame(sync)}
function move(k,offset=0){
 if(!doc)return
 page=Math.max(1,Math.min(doc.numPages,Math.round(k)||1))
 const n=leaves[page-1]
 sheet.scrollTop=n.offsetTop+offset*n.clientHeight- (offset?0:10)
 sheet.focus({preventScroll:true});sync()
}
function paint(){
 if(!doc)return
 const pos=+localStorage[key+'offset']||0
 for(const n of active)discard(n)
 lastWidth=sheet.clientWidth
 const w=Math.round(Math.min(1440,lastWidth-26)*zoom)
 leaves=Array.from({length:doc.numPages},(_,idx)=>{
 const n=document.createElement('div');n.className='leaf';n.idx=idx;n.dataset.title='Trang '+(idx+1)
 n.style.width=w+'px';n.style.height=Math.round(w*(sizes[idx]||ratio))+'px';return n})
 sheet.replaceChildren(...leaves);move(page,pos)
}
if(window.ResizeObserver)new ResizeObserver(()=>{if(doc&&sheet.clientWidth&&sheet.clientWidth!==lastWidth)paint()}).observe(sheet)
inp.onchange=()=>move(+inp.value)
el('#pin').onclick=()=>{if(!doc)return;if(+localStorage[key+'pin']===page)localStorage.removeItem(key+'pin');else localStorage[key+'pin']=page;sync()}
el('#jump').onclick=()=>move(+localStorage[key+'pin'])
el('#bigger').onclick=()=>{zoom=Math.min(3,zoom+.25);paint()};el('#smaller').onclick=()=>{zoom=Math.max(.5,zoom-.25);paint()}
el('#shut').onclick=()=>dialog.close();dialog.onclose=()=>{document.dispatchEvent(new CustomEvent('resume20'));note.hidden=true;drawing=null;pen20(false);for(const n of active)discard(n);leaves=[];sheet.replaceChildren();loadId++;doc?.destroy();doc=null;if(tmp)URL.revokeObjectURL(tmp)}
const afterPDF=tool20('Ngân hàng đề →',()=>{
 const dest=afterPDF.dataset.dest
 if(!dest)return
 dialog.close()
 location.hash=dest
})
afterPDF.classList.add('fmPractice')
let base29
const switch29=tool20('Bản gốc',()=>{})
window.readPDF=async(file,title,id,start,original=false)=>{
 switch29.hidden=true
 base29='page23:'+id
 const route=new URLSearchParams(location.hash.split('?')[1])
 const lesson=location.hash.startsWith('#topic?')&&route.get('tab')!=='practice'&&route.has('goal')&&route.has('id')
 afterPDF.hidden=!lesson
 afterPDF.textContent=route.get('goal')==='case-mastery'?'Thực hành →':'Ngân hàng đề →'
 route.set('tab','practice')
 for(const key of ['sub','q'])route.delete(key)
 afterPDF.dataset.dest=lesson?'topic?'+route.toString():''

 let seq=++loadId;tmp=null;key=base29;zoom=1;sections=[];sizes=[];toggle20(narrow()||localStorage.hide20==='yes');sidebar.replaceChildren();showDone();notes={};marks=[];el('b').textContent=title;el('a').href=typeof file==='string'?file:(tmp=URL.createObjectURL(file));sheet.textContent='Đang mở tài liệu…';dialog.showModal()
 try{let data=typeof file==='string'?new Uint8Array(await (await fetch(file,{cache:"reload"})).arrayBuffer()):new Uint8Array(await file.arrayBuffer())
 if(seq!==loadId)return
 const bundled=typeof file==='string'&&!file.includes(':')
 let newer=null
 if(bundled&&!original)try{newer=await edition29(data)}catch(e){console.warn(e);el('b').textContent=title+' · Bản gốc'}
 if(seq!==loadId)return
 if(newer||original){
  switch29.hidden=false
  switch29.textContent=original?'Bản trình bày mới':'Bản gốc'
  switch29.onclick=()=>{
   dialog.addEventListener('close',()=>readPDF(file,title,id,0,!original),{once:true})
   dialog.close()
  }
 }
 if(newer){
  data=newer.bytes
  el('a').href=tmp=URL.createObjectURL(newer.blob)
  key=base29+'@29:'
  if(start)start=newer.pages[start-1]||start
  for(const suffix of ['','pin']){
   const prev=Number(localStorage[base29+suffix])
   if(!localStorage[key+suffix]&&prev>0&&newer.pages[prev-1])localStorage[key+suffix]=newer.pages[prev-1]
  }
 }
 try{({notes={},marks=[]}=JSON.parse(localStorage[key+'marks20']||'{}'))}catch{notes={};marks=[]}
 const book=await pdfjsLib.getDocument({data,isEvalSupported:false,useSystemFonts:true}).promise
 if(seq!==loadId){book.destroy();return}const first=(await book.getPage(1)).getViewport({scale:1})
 if(seq!==loadId){book.destroy();return}
 ratio=first.height/first.width;if(book.numPages<80)sizes=await Promise.all(Array.from({length:book.numPages},async(_,i)=>{const p=(await book.getPage(i+1)).getViewport({scale:1});return p.height/p.width}))
 if(seq!==loadId)return;doc=book;if(start){localStorage[key]=start;localStorage[key+'offset']=0}page=Math.min(book.numPages,Math.max(1,+localStorage[key]||1));inp.max=book.numPages;el('span').textContent='/ '+book.numPages;paint();outline20(book,seq)
 }catch(e){if(seq===loadId)sheet.textContent='Không mở được tài liệu. Hãy chọn Mở riêng.';console.warn(e)}
}
document.addEventListener('click',e=>{let a=e.target.closest('a');if(!a||dialog.contains(a)||e.ctrlKey||e.metaKey)return;let f=decodeURIComponent(a.getAttribute('href')||'');if(/\.pdf$/i.test(f)&&!f.includes(":")){e.preventDefault();e.stopImmediatePropagation();readPDF(f,a.dataset.title||f.split('/').pop(),f,+a.dataset.page)}},true)
})()