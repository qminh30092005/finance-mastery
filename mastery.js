window.Mastery=(()=>{
 const day=(time=Date.now())=>Math.floor((time+25200000)/86400000)
 const read=()=>{try{let v=JSON.parse(localStorage.fmXP||'{}');if(v.days&&v.won)return v}catch{}return {days:{},won:{}}}
 function stats(data=read(),now=day()){
 let streak=0,best=0,seq=0,last=-2,total=0
 for(let d of Object.keys(data.days).map(Number).sort((a,b)=>a-b)){
 if(d>now)continue
 seq=d===last+1?seq+1:1;last=d;best=Math.max(best,seq);total+=Number(data.days[d])||0
 }
 if(last>=now-1)streak=seq
 return {total,streak,best,level:1+Math.floor(total/200),today:data.days[now]||0,active:last===now}
 }
 function award(entries){
 if(!entries.length)return 0
 let v=read(),d=day(),gain=0,fresh=!(d in v.days)
 for(let [id,xp] of entries)if(xp&&!v.won[id]){gain+=xp;v.won[id]=1}
 v.days[d]=(v.days[d]||0)+gain
 if(fresh&&stats(v,d).streak%7===0){gain+=30;v.days[d]+=30}
 try{localStorage.fmXP=JSON.stringify(v)}catch{return 0}
 if(gain||fresh){
 const t=document.createElement('div');t.className='fmToast';t.role='status'
 t.textContent=(gain?'✦ +'+gain+' XP':'Đã ghi nhận buổi học')+'  ·  Chuỗi '+stats(v).streak+' ngày'
 document.querySelector('.fmToast')?.remove();document.body.append(t);setTimeout(()=>t.remove(),3400)
 }
 return gain
 }
 function panel(){
 let v=read(),s=stats(v),d=day()
 return `<section class="fmStats"><div><small>CHUỖI NGÀY HỌC</small><strong>${s.streak} ngày</strong><span>Kỷ lục · ${s.best} ngày</span></div><div><small>7 NGÀY GẦN NHẤT</small><div class="fmWeek">${Array.from({length:7},(_,j)=>{let n=d-6+j;return '<span class="'+(n in v.days?'learned':'')+'" title="'+(n in v.days?v.days[n]+' XP':'Chưa học')+'">'+new Date(n*86400000).getUTCDate()+'</span>'}).join('')}</div><span>${s.active?'Hôm nay · +'+s.today+' XP':'Học một bài để giữ chuỗi'}</span></div><div><small>CẤP ${s.level}</small><strong>${s.total} XP</strong><progress max="200" value="${s.total%200}" aria-label="Kinh nghiệm trong cấp"></progress><span>Còn ${200-s.total%200} XP để lên cấp</span></div><details><summary>Cách tính điểm và chuỗi ngày</summary><ul><li>Đánh dấu hoàn thành một bài mới được 5 XP. Đánh dấu lại không cộng thêm điểm hoặc ngày.</li><li>Lần đầu trả lời đúng mỗi câu được 5, 10, 15 hoặc 20 XP theo độ khó từ 1 đến 4. Câu sản phẩm được 10 XP, bài nhập môn được 5 XP.</li><li>Nộp bài có trả lời ít nhất một câu được chấm hoặc trả lời câu luyện tập sẽ giữ chuỗi, kể cả khi sai. Làm lại câu đã đúng không nhận thêm XP.</li><li>Mỗi 7 ngày liên tiếp được thưởng 30 XP. Mỗi 200 XP lên một cấp.</li><li>Tính chung các mục tiêu theo ngày Việt Nam, từ khi có tính năng này. Dùng Sao lưu để chuyển dữ liệu.</li></ul></details></section>`
 }
 return {award,stats,panel,day,lesson(id){let k='lesson:'+id;if(!read().won[k])award([[k,5]])}}
})()
