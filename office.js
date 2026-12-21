(()=>{
const safe=v=>String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const nodes=(x,s)=>Array.from(x.getElementsByTagNameNS('*',s))
const text=(x,s)=>nodes(x,s).map(n=>n.textContent).join('')
const dialog=document.createElement('dialog')
dialog.className='docView'
dialog.innerHTML='<header><b></b><button>Đóng ×</button></header><div class="sheets"></div><main></main>'
document.body.append(dialog)
const body=dialog.querySelector('main'),bar=dialog.querySelector('.sheets')
dialog.querySelector('button').onclick=()=>dialog.close()
function open(name){dialog.querySelector('b').textContent=name;bar.replaceChildren();body.textContent='Đang đọc…';if(!dialog.open)dialog.showModal();body.scrollTop=0}
window.sheetView=(name,html)=>{open(name);body.innerHTML=html}
window.officeView=async(file,name)=>{
 open(name)
 try{
 const data=typeof file==='string'?await(await fetch(file)).arrayBuffer():await file.arrayBuffer()
 let total=0
 const z=fflate.unzipSync(new Uint8Array(data),{filter:x=>{if(!/^(xl\/(workbook|sharedStrings|styles|worksheets\/sheet\d+)\.xml|ppt\/slides\/slide\d+\.xml|word\/document\.xml)$/.test(x.name))return false;total+=x.originalSize;if(total>32000000)throw Error();return true}})
 const xml=k=>new DOMParser().parseFromString(fflate.strFromU8(z[k]),'application/xml')
 const shared=z['xl/sharedStrings.xml']?nodes(xml('xl/sharedStrings.xml'),'si').map(x=>text(x,'t')):[]
 const styles=z['xl/styles.xml']?nodes(xml('xl/styles.xml'),'cellXfs')[0]?.children:[]
 const names=z['xl/workbook.xml']?nodes(xml('xl/workbook.xml'),'sheet').map(s=>s.getAttribute('name')):[]
 const keys=Object.keys(z).filter(k=>/(sheet\d+|slide\d+|document)\.xml$/.test(k)).sort((a,b)=>a.localeCompare(b,'en',{numeric:true}))
 if(!keys.length)throw Error()
 const slides=keys[0].startsWith('ppt')
 function show(idx){
 let d=xml(keys[idx])
 bar.querySelectorAll('button').forEach((b,j)=>b.classList.toggle('active',idx===j))
 if(slides||keys[idx].startsWith('word')){
 const paragraphs=nodes(d,'p').map(x=>text(x,'t')).filter(Boolean)
 body.innerHTML='<small>Bản đọc văn bản · '+(idx+1)+' / '+keys.length+'</small><h2>'+safe(paragraphs.shift()||'Trang không có văn bản')+'</h2><ul class=ideas>'+paragraphs.map(v=>'<li>'+safe(v)+'</li>').join('')+'</ul>'
 }else{
 let rows=nodes(d,'row').map(row=>{
 let data=[]
 for(const c of nodes(row,'c')){
 let v=text(c,'v'),type=c.getAttribute('t'),formula=text(c,'f'),fmt=styles?.[Number(c.getAttribute('s'))]?.getAttribute('numFmtId')
 if(type==='s')v=shared[+v];else if(type==='inlineStr')v=text(c,'t');else if(v!==''&&!isNaN(v))v=Number(v).toLocaleString('vi-VN',{maximumFractionDigits:6,style:['9','10'].includes(fmt)?'percent':'decimal'})
 let j=[...(c.getAttribute('r')||'A').replace(/\d/g,'')].reduce((n,c)=>26*n+c.charCodeAt(0)-64,0)-1
 if(j>=0&&j<300)data[j]=safe(v)+(formula?'<details><summary>Hàm Excel</summary><code>='+safe(formula)+'</code></details>':'')
 }return data})
 let width=Math.max(1,...rows.map(r=>r.length))
 body.innerHTML='<small>Giá trị đã lưu trong bảng tính · Chọn Hàm Excel để xem công thức</small><div style="overflow:auto"><table>'+rows.map(r=>'<tr>'+Array.from({length:r.length===1?1:width},(_,i)=>'<td colspan="'+(r.length===1?width:1)+'">'+(r[i]||'')+'</td>').join('')+'</tr>').join('')+'</table></div>'
 }
 body.scrollTop=0
 }
 keys.forEach((k,j)=>{let b=document.createElement('button');b.textContent=names[j]||'Trang '+(j+1);b.onclick=()=>show(j);bar.append(b)})
 show(0)
 }catch{body.textContent='Chưa đọc được tệp. Hãy dùng bản .xlsx hoặc .pptx không khóa mật khẩu.'}
}
document.addEventListener('click',e=>{
 const a=e.target.closest('a');if(!a)return
 let path=decodeURIComponent(a.getAttribute('href')||'')
 if(/\.(xlsx|pptx|docx)$/i.test(path)&&!path.includes(':')){e.preventDefault();e.stopImmediatePropagation();officeView(path,path.replace(/\.[^.]+$/,''))}
},true)
})()
