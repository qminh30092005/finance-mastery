// Read-only index: the canonical lesson, answer and file remain at their original IDs.
const fmAreas27={'Đánh giá lập luận':'Critical Reasoning','Hành vi':'Emotional Intelligence','Tình huống kinh doanh':'Business Case','Tư duy logic':'Logical Reasoning','Tư duy định lượng':'Numerical Reasoning','Công nghệ':'Technology & Digital Skills'}
function area27(g,n){return ['mt','gens'].includes(g)?fmAreas27[n]||n:n}
function icon27(n){
 const paths=['M12 6Q7 3 2 5V19Q7 17 12 20Q17 17 22 19V5Q17 3 12 6V20','M5 3H19V21H5ZM8 8L10 10L14 6M8 14H16M8 17H13','M3 3V21H22M7 16V12M12 16V6M17 16V9','M3 7H21V21H3ZM8 7V3H16V7M3 12Q12 16 21 12M12 12V15','M12 3V15M7 8L12 3L17 8M4 14V21H20V14','M12 2L22 7L12 12L2 7ZM2 12L12 17L22 12M2 16L12 21L22 16','M5 4H19V17H5ZM8 8H16M8 12H13M12 17V21M7 21H17','M4 18L10 12L14 15L21 6M14 6H21V13M4 4V21H22','M3 6H10L12 9H22V20H3ZM3 6V4H10L12 6H20V9','M12 2L22 7H2ZM5 10V18M10 10V18M15 10V18M20 10V18M2 21H22','M12 2L21 6V12Q20 19 12 22Q4 19 3 12V6ZM8 12L11 15L16 9','M3 3H21V21H3ZM3 9H21M9 9V21M15 9V21M3 15H21','M3 12A9 9 0 1 0 12 3V12ZM15 2V9H22Q21 3 15 10Z']
 return '<svg class="i27" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[n%paths.length]+'"/></svg>'
}
function decorate27(root){
 for(const a of root.querySelectorAll('.tabs21 a,.sub21 a'))if(!a.querySelector('svg'))a.insertAdjacentHTML('afterbegin',icon27((a.closest('.sub21')?[0,5,8]:[0,1,2])[[...a.parentNode.children].indexOf(a)]))
}
const cases27=['case.18','case.18','case.18','case.18','bidv-appraisal','bidv-calc','vcb-pay','vcb-corpfin']
function unitTopics27(a,i,g){
 if(i<24)return a[0].split(' ').filter(k=>k.startsWith(g+'-'))
 if(g==='case-mastery')return ({24:['case.18','case.19'],25:['case.18','case.17'],26:['case.18','case.17'],27:['case.18'],28:['case.18','case.16'],29:['case.18','case.22'],35:['case.02'],41:['case.14','case.15'],42:['case.04','case.07'],43:['case.05']})[i]||[]
 if(!['mt','gens'].includes(g))return []
 const match={30:'quant.di',31:g==='mt'?'eq.professional':'arg.business',32:'arg.verbal',33:g==='mt'?'verbal.english':'arg.verbal',34:g==='mt'?'verbal.english':'arg.verbal',35:'fin.core',36:'fin.core',37:'quant.finmath',38:'fin.core',39:'fin.core',40:'fin.core'}
 const key=match[i]||'biz.case'
 return [...new Set([key==='fin.core'&&g==='gens'?a[0]:key,...(g==='mt'&&i===31?['eq.sjt']:[]),...(i>=35&&i<=40?[a[0]]:[])])]
}
function caseIds27(g,id){
 return extraCases.flatMap((a,j)=>{
  if(g==='case-mastery')return cases27[j]===id?[j]:[]
  if(!a[0].split(' ').includes(g))return []
  return (j<4?id==='biz.case':id===cases27[j]||id===(g==='bidv'?'bidv-appraisal':'vcb-credit'))?[j]:[]
 })
}
function pdf27(file,title,label='PDF'){
 return '<a class="pdf27" href="'+esc(encodeURI(file))+'" data-title="'+esc(title)+'">'+icon27(0)+'<strong>'+esc(title)+'</strong><span>'+label+'　→</span></a>'
}
function casePractice27(t,g){
 return caseIds27(g,t.id).map(j=>{
  const a=extraCases[j],name=j<4?mtCases[j]:a[1]
  return '<details class="card21 cases27"><summary>'+esc(name)+'</summary>'+pdf27('fm-ui/pdf/case-'+j+'-1.pdf',name,'Đề PDF')+[0,1,2].map(k=>'<label><b>Câu '+(k+1)+'</b>　'+esc(a[3+2*k])+'<textarea rows="3" data-draft27="fmcase10-'+j+'-'+k+'"></textarea></label>').join('')+'<details><summary>Xem lời giải</summary>'+pdf27('fm-ui/pdf/case-'+j+'-2.pdf',name+' · Lời giải','PDF')+pdf27(book10('Đề thực hành – '+a[1]),'Bản gốc gồm đề và đáp án')+'</details><small role="status"></small></details>'
 }).join('')
}
function drafts27(box){
 for(const el of box.querySelectorAll('[data-draft27]')){
  const status=el.closest('.cases27').querySelector('[role=status]')
  try{el.value=localStorage.getItem(el.dataset.draft27)||''}catch{status.textContent='Không đọc được bản nháp.'}
  el.oninput=()=>{try{localStorage.setItem(el.dataset.draft27,el.value);status.textContent='Đã lưu bản nháp trên trình duyệt.'}catch{status.textContent='Không lưu được. Hãy sao chép bài làm trước khi rời trang.'}}
 }
}
function specials27(t,g){
 const id=t.id,ma=id==='case.18'||id==='biz.case',rows=[],seen=new Set()
 function add(file,title){if(file&&!seen.has(file)){seen.add(file);rows.push(pdf27(file,title))}}
 if(ma){
  add(book10('Business Case Foundations'),'Business Case Foundations')
  add('fm-ui/pdf/ma-handbook.pdf','M&A Handbook')
  add('fm-ui/pdf/ma-slides.pdf','M&A · Six Steps to Analyze a Deal')
 }
 if(id==='fin.core'||id==='quant.di')add(book10(extraBooks[2]),'Finance Fundamentals Handbook')
 if(id==='bidv-credit'||id==='vcb-credit')add(book10(extraBooks[0]),extraBooks[0])
 extraUnits.forEach((a,i)=>{
  if(!unitTopics27(a,i,g).includes(id))return
  const name=i<24?a[1]:mtLessons[i-24]
  add(book10(a[1]),name)
  const src=i>=24?(g==='gens'?'gens':'mt'):g
  rows.push('<details class="check27"><summary>Tự kiểm tra · '+esc(name)+'</summary><p>'+esc(a[4])+'</p>'+((i*7)%11<5?[5,6]:[6,5]).map((v,k)=>'<button data-unit="'+i+'" data-option="'+v+'">'+(k?'B. ':'A. ')+esc(a[v])+'</button>').join('')+'<p role="status"></p><a href="#lab?goal='+src+'&unit='+i+'">Bài gốc và nguồn đọc thêm →</a></details>')
 })
 if(t.legacyBook)add(t.legacyBook,'Sách gốc · '+fmDisplay(t,g))
 if(ma)rows.push('<a class="pdf27" href="#'+(g==='case-mastery'?'room?goal=mt&tab=theory':'topic?goal=case-mastery&id=case.18&tab=theory&sub=extra')+'">'+icon27(3)+(g==='case-mastery'?'MT FINANCE':'BUSINESS CASE · Mergers and Acquisitions')+' →</a>')
 if(id===g+'-product')rows.push('<a class="pdf27" href="#products?goal='+g+'">'+icon27(9)+'So sánh sản phẩm →</a>')
 for(const a of books){
  if(!a[3]?.includes(g)||a[6]==='Giáo trình mới'||a[6]==='Chuyên đề'||a[6]==='Đề tình huống'||topicOf(a,g)!==id||!/[.]pdf$/i.test(a[4]))continue
  add(a[4],info19(a,g).name)
 }
 return rows.join('')||'<a class="pdf27" href="#lib?goal='+g+'&topic='+encodeURIComponent(id)+'">'+icon27(8)+'Tìm trong Thư viện →</a>'
}
function bindChecks27(el){
 el.onclick=e=>{
  const b=e.target.closest('[data-unit]');if(!b)return
  const a=extraUnits[+b.dataset.unit],out=b.parentElement.querySelector('[role=status]')
  if(b.dataset.option==='5'){localStorage['fm10:'+b.dataset.unit]='1';Mastery.lesson('extra'+b.dataset.unit)}
  out.innerHTML='<b>'+(b.dataset.option==='5'?'Đúng':'Sai')+'</b> · '+bullets(a[7])
 }
}
function libLinks27(g){
 return '<div class="row links27"><a href="#room?goal='+g+'">← '+esc(roomNames[g])+'</a><a href="#archive?goal='+g+'">'+icon27(8)+'Sách gốc & dữ liệu</a><a href="#mine?goal='+g+'">'+icon27(4)+'Nạp tài liệu</a>'+(['bidv','vcb'].includes(g)?'<a href="#products?goal='+g+'">'+icon27(9)+'So sánh sản phẩm</a>':'')+'</div>'
}
