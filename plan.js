function stateData(){return JSON.parse(localStorage.mt_bank_studio_v1||'{}')}
function planStats(){
 let pid=target.value,ps=stateData().byProgram?.[pid]||{},seen=new Map(),groups=new Map()
 for(const a of ps.attempts||[])if(a.picked&&learning.questions[a.qid])seen.set(a.qid,a.ok)
 for(const [id,ok] of seen){
  let [ch,pattern,name]=learning.questions[id],key=pattern||ch+name
  if(sourceLinks[id]){key=sourceLinks[id];name=items.find(x=>x.id===key).name}let unit=catalog.find(c=>c[3].includes(pid)&&learning.bankchap[c[0]]?.includes(ch))||catalog.find(c=>c[0]===ch)
  if(!groups.has(key))groups.set(key,{name,unit,pattern,total:0,incorrect:[]})
  const v=groups.get(key);if(sourceLinks[id])v.item=sourceLinks[id];v.total++;if(!ok)v.incorrect.push(id)
 }
 const skills=Array.from(groups.values()).sort((a,b)=>b.incorrect.length-a.incorrect.length)
 return {skills,miss:skills.flatMap(g=>g.incorrect).length,total:seen.size,active:(ps.sessions||[]).filter(s=>!s.submittedAt&&!s.deadline).at(-1)}
}
function customHome(a){
 const pid=target.value,bank=pid==='vcb'||pid==='bidv',stats=planStats(),levels=['Xây nền tảng','Luyện từng dạng','Ôn trước kỳ thi'],key='plan:'+pid,level=Math.min(2,Number(localStorage[key])||0)
 const el=document.createElement('section');el.className='daily'
 const next=a.find(x=>localStorage['read'+x[0]]&&stats.skills.every(g=>g.unit!==x)&&x[0]!=='biz.case')||a.find(x=>x[0]===localStorage.lastGuide)||a[0]
 const planned=level===2?['Làm đề tổng hợp','Đã ôn từng chương? Chọn đề theo mục tiêu và xem lại câu sai sau khi nộp.','Exam.html#mock']:level===1?['Luyện '+next[1],localStorage['read'+next[0]]?'Bạn đã đánh dấu đọc xong chương này.':'Chọn dạng phù hợp trong chương, mở lại lý thuyết khi cần.',href(next)+'?practice']:null
 el.innerHTML=`<div class=between><h2>Việc nên làm tiếp</h2><select id=level aria-label="Giai đoạn học">${levels.map((v,j)=>'<option value="'+j+'">'+v+'</option>').join('')}</select></div>
 ${stats.active?'<p><a class=go href="Exam.html#resume">Tiếp tục bài chưa nộp · '+esc(stats.active.title)+'</a></p>':''}
 ${stats.miss?'<p><a href="#progress">'+stats.miss+' câu còn sai</a> · Ôn trước dạng '+esc(stats.skills[0].name)+'</p>':''}
 ${planned?'<h3>'+esc(planned[0])+'</h3><p>'+planned[1]+'</p><a class=go href="'+planned[2]+'">Bắt đầu</a>':!stats.miss&&!stats.active?'<p>Đọc chương gợi ý, tự giải một ví dụ và đánh dấu đã đọc. Chọn “Luyện từng dạng” khi bạn muốn thực hành.</p>':''}
 ${bank?`<div class=bankPromo><div><small>${bankName(pid)} · ${items.filter(x=>bankKey(x)===pid&&localStorage['prodRead:'+x.id]).length}/12 mục đã đọc</small><h2>Sản phẩm ${bankName(pid)}</h2><p>${pid==='vcb'?'Vibe, Vibe Platinum, VCB Loyalty và 14 câu từ bộ đề gốc.':'BIDV Smart, SmartBanking, Direct, MyShop Pro và các sản phẩm tích lũy.'}</p></div><a class=go href="#products">Học sản phẩm</a></div>`:''}`
 document.querySelector('.hero').after(el);$('level').value=level;$('level').onchange=e=>{localStorage[key]=e.target.value;home()}
}
function progressPage(){
 let s=planStats(),m=memory(),p=target.value,pk=items.filter(x=>bankKey(x)===p).map(x=>x.id+'-')
 const prod=Object.entries(m).filter(([k])=>pk.some(key=>k.startsWith(key))||(p==='vcb'&&k.startsWith('orig')))
 screenEl.innerHTML=`${Mastery.panel()}<section><small>${target.selectedOptions[0].text}</small><h1>Tiến độ và câu cần ôn</h1><div class=path><article><b>${s.total} câu</b>Đã trả lời trong phòng luyện và thi</article><article><b>${s.total-s.miss} câu đúng</b>Theo lần trả lời gần nhất</article><article><b>${s.miss} câu cần ôn</b>${s.miss?'<a class=go href="Exam.html#retry">Luyện lại tối đa 10 câu</a>':'Chưa có lỗi cần ôn'}</article></div>
 <p>Không tính câu bỏ trống hoặc chưa có đáp án. Mỗi câu chỉ tính một lần. Số liệu này không phải điểm dự báo kỳ thi.</p>
 ${pk.length?`<p><a href="#products">Sản phẩm ${bankName(p)}</a> · Đúng ${prod.filter(x=>x[1]).length}/${prod.length} câu đã làm trong mục riêng.</p>`:''}
 <h2>Chi tiết từng dạng</h2>${s.skills.map(v=>`<div class=row><div class=desc><b>${esc(v.name)}</b><small>Đúng ${v.total-v.incorrect.length}/${v.total} · ${v.total<5?'Còn ít dữ liệu':v.incorrect.length?'Nên ôn lại':'Đã trả lời đúng các câu đã thử'}</small></div>${v.item?`<a href="#products?item=${v.item}">Xem sản phẩm</a>`:v.unit?`<a href="${href(v.unit)}?pattern=${encodeURIComponent(v.pattern)}">Xem cách giải</a>`:''}${v.incorrect.length?`<a class=go href="Exam.html#retry:${encodeURIComponent(v.incorrect.join(','))}">Làm lại</a>`:''}</div>`).join('')||'<p>Hãy nộp một gói bài tập để có kết quả theo dạng.</p><a href="#home">Chọn bài học</a>'}</section>`
}
function notebook(){
 let entries=[]
 for(const k of Object.keys(localStorage)){
 if(!localStorage[k].trim())continue
 if(k.startsWith('note2:')){
 let [,id,n]=k.split(':'),a=catalog.find(x=>x[0]===id)
 if(a){let offset=['quant.arith','quant.percent'].includes(id)?0:1,j=Number(n)-offset;entries.push([a[1]+(j<0?' · Hình minh họa':' · Mục '+(j+1)),localStorage[k],href(a)+'?note='+Math.max(0,j)])}
 }
 if(k.startsWith('prodNote:')){let x=items.find(x=>'prodNote:'+x.id===k);if(x)entries.push([x.name,localStorage[k],'#products',x])}
 }
 for(let n of stateData().notes||[])entries.push([n.title,n.body,'Exam.html#stats'])
 screenEl.innerHTML='<section><h1>Sổ tay của tôi</h1><p>Ghi chú tại từng mục lý thuyết, sản phẩm và câu đã lưu khi chữa bài.</p><input id=noteFind placeholder="Tìm trong ghi chú…" aria-label="Tìm ghi chú"><div id=entries></div></section>'
 const show=()=>{$('entries').innerHTML=entries.map(([head,body,url,x],i)=>norm(head+' '+body).includes(norm($('noteFind').value))?`<div class=row><div class=desc><b>${esc(head)}</b><div class=noteBody>${esc(body)}</div></div><a href="${url}" data-entry="${i}">Mở mục</a></div>`:'').join('')||'<p>Chưa có ghi chú phù hợp.</p>';for(let b of $('entries').querySelectorAll('a'))b.onclick=()=>{let x=entries[+b.dataset.entry][3];if(x){localStorage.track=target.value=bankKey(x);localStorage['prodLast'+bankKey(x)]=x.id}}}
 $('noteFind').oninput=show;show()
}
