// Apply only to escaped display markup. Never edit the question or its answer.
function fmStem(id,html){
 if(id==='vcb2026-d6-q80')return html.replace(/\babolish\b/,'<u>abolish</u>')
 if(id==='vcb2026-d6-q81')return html.replace(/\bsurged\b/,'<u>surged</u>')
 if(id==='bank-pay-021')return html.replace('T/T trả trước trước khi','T/T trước khi')
 return html
}

function fmNumbers26(s){
 return String(s).replace(/(^|[^\p{L}\d])(?:\*\* *)?(\d{1,2}[.)])(?: *\*\*)?[ \t]+(?=[\p{L}“"(*])/gmu,(all,b,n,i,v)=>{
  if(!i||b==='\n'||!b.trim()&&!/(?:^|\s)1[.)]\s+[\p{L}“"(*]/mu.test(v)&&!/[.!?:;]\s*$/.test(v.slice(0,i)))return all
  if(!b.trim()&&n.startsWith('1')&&!/[.:;!?]\s*$/.test(v.slice(0,i)))return all
  if(!b.trim()&&!/[.:;!?]\s*$/.test(v.slice(0,i))&&!new RegExp('(?:^|\\s)'+(parseInt(n)-1)+'[.)]\\s').test(v.slice(0,i)))return all
  if(b.trim()&&!/[.:;!?]/.test(b))return all
  return b.trimEnd()+'\n'+n+' '
 })
}
function fmProse26(s){
 return s.replace(/https?:\/\/\S+|\x60[^\x60]*\x60|\$[^$]*\$|(?:^|[.!?]\s+|[:·“"(]\s*|(?:^|\s)[–—-]\s+)(\p{Ll}[\p{L}]*)(?![\p{L}\d_])/gmu,(all,w)=>{
  if(!w||w.length<2||/\p{Lu}/u.test(w)||/^(?:de|von|pH|log|sin|cos|ln|max|min|exp|sqrt|href|http|https)$/.test(w))return all
  return all.slice(0,-w.length)+w[0].toUpperCase()+w.slice(1)
 })
}
function fmReadText26(t,g){
 if(!/^Handbook20\/[\w.-]+\.pdf$/i.test(t.handbook))return
 const dlg=document.createElement('dialog')
 dlg.className='read26'
 dlg.innerHTML='<div class="fmRow"><strong></strong><div><button data-s="-1" aria-label="Giảm cỡ chữ">A−</button> <button data-s="1" aria-label="Tăng cỡ chữ">A+</button> <button data-p>PDF</button> <button data-go class="go">'+(g==='case-mastery'?'Thực hành':'Ngân hàng đề')+' →</button> <button data-x aria-label="Đóng">×</button></div></div>'
 dlg.querySelector('strong').textContent=fmDisplay(t,g)
 const frame=document.createElement('iframe'),key='fm-reading:'+t.handbook
 frame.title=t.title
 let size=Number(localStorage['fm-reading-size'])||21
 const resize=()=>frame.contentDocument.body.style.setProperty('font-size',size+'px','important')
 dlg.onclick=e=>{
  const d=e.target.dataset
  if(d.s){size=Math.max(16,Math.min(34,size+Number(d.s)));resize();localStorage['fm-reading-size']=size}
  if(d.x!=null)dlg.close()
  if(d.p!=null){dlg.close();readPDF(t.handbook,t.title,t.handbook)}
  if(d.go!=null){dlg.close();location.hash='#topic?goal='+g+'&id='+encodeURIComponent(t.id)+'&tab=practice'}
 }
 frame.onload=()=>{
  const doc=frame.contentDocument
  if(!doc?.querySelector('h1,h2')){dlg.close();readPDF(t.handbook,t.title,t.handbook);return}
  const style=doc.createElement('style')
  style.textContent='html{scroll-padding:24px;background:#f5efe5}body{background:#fffdf8;color:#302b24;margin:0 auto;padding:clamp(18px,5vw,62px);max-width:980px;line-height:1.65;overflow-wrap:anywhere}body,body :not(math,math *,pre,code,svg,svg *){font-family:"Times New Roman",Times,serif!important}body :is(p,ol,ul,li,.box,.lead,.ex,td,th,.vars){font-size:1em!important}p{margin:.75em 0}li{margin:.42em 0}h1,h2,h3,h4,b.t{color:'+getComputedStyle(document.body).getPropertyValue('--tone')+'!important}h2{margin-top:1.8em}h3{font-size:1.23em}h4{font-size:1.1em}.cover{min-height:0!important;height:auto!important}.eq,.mathline{display:block;margin:1em 0;padding:.65em;background:#f7f0e4;text-align:center;overflow-x:auto}math{font-family:"Cambria Math",math!important;font-size:1.12em}mi{font-style:italic}mo,mn,mtext{font-style:normal}.mathline{font-style:italic}table{display:block;max-width:100%;overflow:auto}svg,img{max-width:100%;height:auto}.nline{white-space:pre-line}'
  doc.head.append(style);resize()
  for(const b of doc.querySelectorAll('p>b:only-child,li>b:only-child'))if(/ = | ≈ /.test(b.textContent)&&!b.closest('math,code'))b.classList.add('mathline')
  const walk=doc.createTreeWalker(doc.body,NodeFilter.SHOW_TEXT)
  for(let n=walk.nextNode();n;n=walk.nextNode()){
   const p=n.parentElement
   if(!n.data.trim()||p.closest('math,svg,script,style,pre,code,kbd,i,sub,sup,.eq,.mathline,[lang=en]')||!p.closest('p,li,td,th,h1,h2,h3,h4,summary,figcaption,.box,.ex'))continue
   const before=n.previousSibling?.textContent||''
   const prefix=before?(/[.:?!]\s*$/.test(before)?': ':'@'):''
   const value=fmNumbers26(n.data.replace(/ · (?=\d+\.\d+\.\s)/g,'\n')).replace(/Nhận dạng dạng câu/g,'Nhận diện dạng câu').replace(/gom câu hỏi hỏi một lượt/g,'gom câu hỏi để hỏi một lượt').replace(/các thông tin khác khác nhau/g,'các thông tin khác có sự khác biệt')
   if(value.includes('\n'))p.classList.add('nline')
   n.data=fmProse26(prefix+value).slice(prefix.length)
  }
  frame.contentWindow.scrollTo(0,Number(localStorage[key])||0)
  frame.contentWindow.addEventListener('scroll',()=>{if(frame.isConnected)localStorage[key]=frame.contentWindow.scrollY},{passive:true})
 }
 frame.src=t.handbook.replace('Handbook20/','Handbook20/src/').replace(/\.pdf$/i,'.html')
 dlg.append(frame);document.body.append(dlg);dlg.showModal()
 const close=()=>dlg.close()
 window.addEventListener('hashchange',close,{once:true})
 dlg.onclose=()=>{window.removeEventListener('hashchange',close);dlg.remove()}
}
