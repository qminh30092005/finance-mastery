const items=learning.products,sourceLinks={"vcb2026-d8-q09": "vibe2", "vcb2026-d8-q10": "vibe2", "vcb2026-d8-q11": "vibe", "vcb2026-d8-q12": "ax", "vcb2026-d8-q13": "loy", "vcb2026-d8-q16": "fwd", "vcb2026-d8-q17": "fwd", "vcb2026-d8-q18": "fwd", "vcb2026-d7-q31": "vdb", "vcb2026-d7-q32": "swift", "vcb2026-d7-q33": "swift", "vcb2026-d7-q34": "biz1", "vcb2026-d6-q57": "vdb", "vcb2026-d6-q61": "vcard"}
const bankName=k=>k==='bidv'?'BIDV':'Vietcombank'
const bankKey=x=>x.bank==='BIDV'?'bidv':'vcb'
const memory=()=>JSON.parse(localStorage.prodScore||'{}')
const shuffleList=a=>{let v=a.slice();for(let k=v.length-1;k>0;k--){let j=Math.floor(Math.random()*(k+1));[v[j],v[k]]=[v[k],v[j]]}return v}
function productPage(){
 let b=['bidv','vcb'].includes(target.value)?target.value:(localStorage.prodBank||'vcb')
 const requested=items.find(x=>location.hash==='#products?item='+x.id)
 if(requested){b=bankKey(requested);localStorage.track=target.value=b;localStorage['prodLast'+b]=requested.id}
 let group='',word='',mode=requested?'read':(['read','compare','test'][localStorage['plan:'+b]]||'read'),pos=0,attempt=[],quiz=[],wrong=[],score=0
 const list=()=>items.filter(x=>bankKey(x)===b)
 let current=list().find(x=>x.id===localStorage['prodLast'+b])||list()[0]
 const title=()=>bankName(b)
 function mount(){
 document.body.dataset.room=b;
 screenEl.innerHTML=`<div class="fmRibbon ${b}"><div><a style="color:white" href="#room?goal=${b}">← ${title()}</a><h1>Nhận diện sản phẩm theo nhu cầu</h1></div></div><section class="productIntro"><div class="opts"><button id=vcb class="${b==='vcb'?'active':''}">Vietcombank</button><button id=bidv class="${b==='bidv'?'active':''}">BIDV</button></div><p>${b==='vcb'?'Từ bộ 114 câu gốc, 14 câu liên quan đến sản phẩm và dịch vụ được tách ra để ôn. Đã bỏ hai tiêu đề bị lẫn vào phương án trả lời. Câu 15 đợt 8 bị khuyết nội dung nên được loại khỏi gói này.':'Câu hỏi BIDV do ứng dụng biên soạn theo thông tin ngân hàng công bố. Không gắn nhãn đề thi thật.'}</p><div class="opts" id=views></div></section><div id=stage></div>`
 for(const k of ['vcb','bidv'])$(k).onclick=()=>{b=k;if(location.hash.includes('?item='))history.replaceState(null,'','#products');localStorage.prodBank=k;target.value=k;localStorage.track=k;group=word='';mode='read';current=list().find(x=>x.id===localStorage['prodLast'+k])||list()[0];mount()}
 let modes=[['read','12 mục học'],['compare','So sánh'],['test','Luyện 24 câu'],...(b==='vcb'?[['source','14 câu từ đề VCB']]:[]),['retry','Ôn câu sai']]
 for(const [key,label] of modes){let btn=document.createElement('button');btn.textContent=label;btn.classList.toggle('active',key===mode);btn.onclick=()=>{mode=key;mount()};$('views').append(btn)}
 if(mode==='read')read()
 else if(mode==='compare')compare()
 else start(mode)
 }
 const src=x=>x.urls.map((url,i)=>`<a target="_blank" rel="noopener" href="${url}">${i?'Hướng dẫn Swift':'Nguồn '+x.bank} ↗</a>`).join('　')
 const pdf=x=>`<a href="${encodeURI(x.file)}">PDF · ${esc(x.name)}</a>`
 function read(){
 $('stage').innerHTML=`<section><div class=filters><input id=findProduct placeholder="Tìm tên hoặc nhu cầu…" aria-label="Tìm sản phẩm"><select id=group aria-label="Loại sản phẩm"><option value="">Tất cả nhóm</option>${[...new Set(list().map(x=>x.group))].map(g=>'<option>'+g+'</option>').join('')}</select></div><div class=productLayout><div id=options></div><article id=detail></article></div></section>`
 $('group').value=group;$('findProduct').value=word
 $('findProduct').oninput=e=>{word=e.target.value;refresh()}
 $('group').onchange=e=>{group=e.target.value;refresh()}
 function refresh(){
 const found=list().filter(x=>(!group||group===x.group)&&norm([x.name,x.what,x.who,x.trap].join(' ')).includes(norm(word.trim())))
 if(!found.length){$('detail').innerHTML='Không tìm thấy. Hãy thử bỏ bộ lọc.';$('options').replaceChildren();return}
 if(!found.includes(current))current=found[0]
 const x=current
 localStorage['prodLast'+b]=x.id
 $('options').innerHTML=found.map(z=>`<button class="${x===z?'active':''}" data-p="${z.id}">${localStorage['prodRead:'+z.id]?'✓ ':''}${esc(z.name)}</button>`).join('')
 $('options').querySelectorAll('button').forEach(v=>v.onclick=()=>{current=found.find(z=>z.id===v.dataset.p);refresh()})
 let links=learning.archive.filter(a=>items[a[0]]===x||(x.id==='biz2'&&a[4]==='Đợt 7 · Câu 34')).map(a=>a[4])
 $('detail').innerHTML=`<small>${x.group.toUpperCase()}　 /　 ${title()}</small><h2>${esc(x.name)}</h2><div class=refLine>${pdf(x)}</div><h3>1. Nhu cầu khách hàng</h3>${ideas(x.who,esc)}<h3>2. Đặc điểm cần nhớ</h3>${ideas(x.what,esc)}<h3>3. Điểm dễ nhầm</h3>${ideas(x.trap,esc)}${links.length?'<p>Gặp trong bộ VCB · '+links.join('　')+'</p>':''}<details><summary>4. Tự kiểm tra · ${esc(x.test)}</summary><p>${esc(x.options[0])}</p></details><small>Đối chiếu 18/12/2026 · Điều kiện có thể thay đổi.</small><p>${src(x)}</p><label>Ghi chú riêng<textarea id=productNote rows=2 placeholder="Điều mình dễ nhầm…"></textarea></label><div class=opts><button id=readProduct>${localStorage['prodRead:'+x.id]?'✓ Đã đọc':'Đánh dấu đã đọc'}</button><button class=go id=nextProduct>${found.indexOf(x)===found.length-1?'Luyện tập':'Mục tiếp theo'}</button></div>`
 $('productNote').value=localStorage['prodNote:'+x.id]||'';$('productNote').oninput=e=>localStorage['prodNote:'+x.id]=e.target.value
 $('readProduct').onclick=()=>{let k='prodRead:'+x.id;if(localStorage[k])localStorage.removeItem(k);else{localStorage[k]='1';Mastery.lesson('prod:'+x.id)}refresh()}
 $('nextProduct').onclick=()=>{let next=found[found.indexOf(x)+1];if(!next){mode='test';mount()}else{current=next;refresh();$('detail').scrollIntoView()}}
 }refresh()
 }
 function compare(){
 $('stage').innerHTML='<section><h2>So sánh hai sản phẩm</h2><p>Chọn bất kỳ hai mục, kể cả khác ngân hàng.</p><div class="duo"><article id=left></article><article id=right></article></div></section>'
 for(const [id,index] of [['left',b==='bidv'?12:0],['right',b==='bidv'?13:1]]){
 $(id).innerHTML='<select aria-label="Sản phẩm '+id+'">'+items.map((x,i)=>'<option value="'+i+'">'+x.bank+' · '+esc(x.name)+'</option>').join('')+'</select><div></div>'
 const sel=$(id).querySelector('select');sel.value=index;sel.onchange=()=>{let x=items[+sel.value];$(id).querySelector('div').innerHTML='<h3>'+esc(x.name)+'</h3>'+pdf(x)+ideas([x.who,x.what,x.trap].join(' '),esc)+src(x)};sel.onchange()
 }}
 function make(){
 const out=[]
 for(let x of list()){
 const others=shuffleList(list().filter(y=>x!==y)).sort((a,c)=>Number(c.group===x.group)-Number(a.group===x.group)).slice(0,3)
 out.push({id:x.id+'-name',x,text:x.q,opts:[x,...others].map(y=>y.name),correct:0},{id:x.id+'-detail',x,text:x.test,opts:x.options,correct:0})
 }
 if(b==='vcb')for(const [n,text,opts,correct,label] of learning.archive)out.push({id:'orig'+label,x:items[n],text,opts,correct,label})
 return out
 }
 function start(k){
 let prev=memory()
 quiz=shuffleList(make().filter(q=>k==='retry'?prev[q.id]===false:k==='source'?!!q.label:!q.label));pos=score=0;wrong=[];attempt=[]
 if(!quiz.length){$('stage').innerHTML='<section>Chưa có câu sai cần ôn của '+title()+'. Chọn Luyện 24 câu để bắt đầu.</section>';return}
 run()
 }
 function run(){
 if(pos===quiz.length){
 $('stage').innerHTML=`<section><h2>Đúng ${score} / ${pos} câu</h2><p>${wrong.length?'Ôn lại các mục dưới đây trước khi thử lại.':'Bạn đã hoàn thành gói này.'}</p>${[...new Set(wrong)].map(pdf).join('<br>')}<div class=opts><button id=again>Làm lại gói</button><button id=fix>Ôn câu sai</button></div></section>`
 $('again').onclick=()=>start(mode);$('fix').onclick=()=>{mode='retry';mount()};return
 }
 const q=quiz[pos],x=q.x
 $('stage').innerHTML=`<section><small>${q.label?'VCB · '+q.label:'Câu tự biên soạn'}　 /　 ${pos+1} trên ${quiz.length}</small><progress value="${pos}" max="${quiz.length}"></progress><h2>${esc(q.text)}</h2><div id=opts></div><div id=why aria-live=polite></div></section>`
 shuffleList(q.opts.map((_,j)=>j)).forEach((idx,n)=>{
 const btn=document.createElement('button');btn.textContent='ABCD'[n]+'. '+q.opts[idx];btn.dataset.ix=idx;$('opts').append(btn)
 btn.onclick=()=>{
 const ok=idx===q.correct;const source=q.label?.match(/Đợt (\d+) · Câu (\d+)/);Mastery.award([[source?'q:vcb2026-d'+source[1]+'-q'+source[2].padStart(2,'0'):'product:'+q.id,ok?10:0]]);if(ok)score++;else wrong.push(x)
 let m=memory();m[q.id]=ok;localStorage.prodScore=JSON.stringify(m)
 for(let v of $('opts').children){v.disabled=true;if(+v.dataset.ix===q.correct)v.className='yes';else if(v===btn)v.className='no'}
 let explanation=({5:'VCB Digibank phục vụ khách hàng cá nhân.',8:'Swift là phương thức liên ngân hàng, MoneyGram phục vụ chuyển tiền nhanh.'})[items.indexOf(x)]
 $('why').innerHTML=`<h3>${ok?'Chính xác':'Đáp án đúng · '+esc(q.opts[q.correct])}</h3>${q.label?'<small>'+(q.label.startsWith('Đợt 8')&&[0,1,2,3].includes(items.indexOf(x))?'Đáp án đối chiếu từ trang VCB. Bản gốc chưa chốt.':'Đáp án theo bộ đề gốc.')+'</small>':''}${ideas((q.label==='Đợt 7 · Câu 34'?'DigiBiz dành cho giao dịch doanh nghiệp. CashUp hỗ trợ quản lý dòng tiền. ':x.what+' ')+x.trap,esc)}<div class=refLine>${pdf(x)} ${src(x)}${q.label==='Đợt 7 · Câu 34'?pdf(items[7]):''}</div><button class=go id=advance>${pos+1===quiz.length?'Xem kết quả':'Câu tiếp theo'}</button>`
 $('advance').onclick=()=>{pos++;run();$('stage').scrollIntoView()}
 }
 })
 }
 mount()
}
