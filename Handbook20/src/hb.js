/* Dựng công thức và sơ đồ khi in PDF. Chỉ dùng cho nguồn handbook, không nạp trên web.
   <e>a = {tử//mẫu};; dòng 2</e>   "chữ" = văn bản đứng; x_{..} chỉ số dưới; x^{..} mũ
   <figure data-flow="Tiêu đề|dòng|dòng > ...">, data-mind="Tâm|phụ ; Nhánh|dòng|dòng ; ...",
   data-bars="Nhãn=1,2/3,4 ; ..." data-legend="A/B" data-unit="tỷ đồng" data-ref="1,2:Ngưỡng" */
(function(){
const esc=s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
function math(src){
  let i=0;
  const group=()=>{ i++; let parts=[seq('}')]; return parts[0]; };
  function atom(){
    const c=src[i];
    if(c==='{'){
      i++; const a=seq('}/'); if(src.startsWith('//',i)){ i+=2; const b=seq('}'); i++; return `<mfrac><mrow>${a}</mrow><mrow>${b}</mrow></mfrac>`; }
      i++; return `<mrow>${a}</mrow>`;
    }
    if(c==='"'){ const j=src.indexOf('"',i+1); const t=src.slice(i+1,j); i=j+1; return `<mtext>${esc(t).replace(/^ | $/g,'\u00a0')}</mtext>`; }
    let m;
    if(m=/^\d[\d.,]*\d|^\d/.exec(src.slice(i))){ i+=m[0].length; return `<mn>${m[0]}</mn>`; }
    if(m=/^[A-Za-zÀ-ỹΔπσβαρεμΣ]+/.exec(src.slice(i))){ i+=m[0].length; return m[0]==='Σ'?'<mo>∑</mo>':`<mi>${m[0]}</mi>`; }
    i++; if(c==='*')return '<mo>×</mo>'; if(c==='-')return '<mo>−</mo>'; if(c==='%')return '<mi>%</mi>';
    return `<mo>${esc(c)}</mo>`;
  }
  function arg(){ if(src[i]==='{'){ i++; const a=seq('}'); i++; return `<mrow>${a}</mrow>`; } return atom(); }
  function seq(stop){
    let out='';
    while(i<src.length){
      if(stop.includes('}')&&src[i]==='}')break;
      if(stop.includes('/')&&src.startsWith('//',i))break;
      if(src[i]===' '||src[i]==='\n'){i++;continue;}
      let a=atom(),sub,sup;
      for(;;){ if(src[i]==='_'){i++;sub=arg();} else if(src[i]==='^'){i++;sup=arg();} else break; }
      if(sub&&sup)a=`<msubsup>${a}${sub}${sup}</msubsup>`; else if(sub)a=`<msub>${a}${sub}</msub>`; else if(sup)a=`<msup>${a}${sup}</msup>`;
      if(a.startsWith('<mtext>')&&!a.startsWith('<mtext>/')&&/<\/mn>$|%<\/mi>$/.test(out))out+='<mspace width="0.28em"/>';
      out+=a;
    }
    return out;
  }
  return seq('');
}
const T=(x,y,s,o='')=>`<text x="${x}" y="${y}" ${o}>${esc(s)}</text>`;
const num=s=>parseFloat(s.trim().replace(/\./g,'').replace(',','.').replace('−','-'));
const wrap=(s,n)=>{const r=[];let l='';for(const w of s.split(' ')){if((l+' '+w).trim().length>n&&l){r.push(l);l=w}else l=(l+' '+w).trim()}if(l)r.push(l);return r};
let uid=0;
function flow(s,per){
  const nodes=s.split('>').map(x=>x.trim().split('|'));
  per=per||Math.min(nodes.length,5); const rows=Math.ceil(nodes.length/per);
  const gap=22,W=640,w=(W-10-gap*(per-1))/per,cn=Math.floor(w/5.6),ct=Math.floor(w/6.3);
  const body=nodes.map(n=>({t:wrap(n[0],ct),b:n.slice(1).flatMap(x=>wrap(x,cn))}));
  const h=Math.max(...body.map(b=>b.t.length*13+b.b.length*12))+16,id='fl'+(++uid),vg=26;
  let o=`<svg viewBox="0 0 ${W} ${rows*(h+vg)-vg+8}" width="97%"><defs><marker id="${id}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0 L10 5 L0 10z" fill="#555"/></marker></defs><g font-size="10.5" text-anchor="middle">`;
  body.forEach((n,k)=>{const r=Math.floor(k/per),c=k%per,x=5+c*(w+gap),y=4+r*(h+vg);
    if(k<body.length-1){ if(c<per-1)o+=`<line x1="${x+w}" y1="${y+h/2}" x2="${x+w+gap-1}" y2="${y+h/2}" stroke="#555" stroke-width="1.4" marker-end="url(#${id})"/>`;
      else o+=`<path d="M${x+w/2} ${y+h} V${y+h+vg/2} H${5+w/2} V${y+h+vg-1}" fill="none" stroke="#555" stroke-width="1.4" marker-end="url(#${id})"/>`; }
    o+=`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="6" fill="#e7eff6" stroke="#1e5a86"/>`;
    let ty=y+15; n.t.forEach(l=>{o+=T(x+w/2,ty,l,'font-weight="700" fill="#0f3f63"');ty+=13}); n.b.forEach(l=>{o+=T(x+w/2,ty,l,'font-size="9.5" fill="#3e5a55"');ty+=12});
  });
  return o+'</g></svg>';
}
function mind(s){
  const p=s.split(';').map(x=>x.trim().split('|')).filter(x=>x[0]);const [c,...br]=p;
  const left=br.filter((_,i)=>i%2===0),right=br.filter((_,i)=>i%2===1),w=212,rowH=n=>Math.max(...n.map(b=>1+b.slice(1).flatMap(x=>wrap(x,40)).length))*12.5+16;
  const h=rowH(br),n=Math.max(left.length,right.length),H=n*(h+12)+4,cy=H/2;
  let l='',o='';
  const put=(b,x,i,m,ex)=>{const y=4+i*(h+12)+(n-m)*(h+12)/2;l+=`<path d="M320 ${cy} L${ex} ${y+h/2}" stroke="#8aa" stroke-width="1.4"/>`;
    o+=`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="6" fill="#e7eff6" stroke="#1e5a86"/>`+T(x+w/2,y+16,b[0],'font-weight="700" fill="#0f3f63"');
    b.slice(1).flatMap(t=>wrap(t,40)).forEach((t,k)=>o+=T(x+w/2,y+30+k*12.5,t,'font-size="9.5" fill="#3e5a55"'))};
  left.forEach((b,i)=>put(b,2,i,left.length,214));right.forEach((b,i)=>put(b,426,i,right.length,426));
  const ct=c.flatMap(x=>wrap(x,20)),ch=ct.length*13+16;
  o+=`<rect x="250" y="${cy-ch/2}" width="140" height="${ch}" rx="8" fill="#0f3f63"/>`;ct.forEach((t,k)=>o+=T(320,cy-ch/2+18+k*13,t,`fill="#fff" ${k?'font-size="9.5"':'font-weight="700"'}`));
  return `<svg viewBox="0 0 640 ${H}" width="97%"><g font-size="10.5" text-anchor="middle">${l}${o}</g></svg>`;
}
function bars(f){
  const it=f.dataset.bars.split(';').map(x=>x.split('=')).filter(x=>x[1]).map(([l,v])=>({l:l.trim(),r:v.split('/').map(t=>t.trim()),v:v.split('/').map(num)}));
  const leg=f.dataset.legend?f.dataset.legend.split('/'):null,ref=f.dataset.ref?f.dataset.ref.split(':'):null;
  const all=it.flatMap(x=>x.v).concat(ref?num(ref[0]):[]),mx=Math.max(0,...all),mn=Math.min(0,...all),H=150,top=34,k=H/(mx-mn),y0=top+mx*k,col=['#1e5a86','#e3a54a','#7fa7c9'];
  const W=640,L=20,sw=(W-L-15)/it.length,m=it[0].v.length,bw=Math.min(46,sw*.78/m);
  let o=''; it.forEach((x,i)=>{const cx=L+sw*(i+.5);x.v.forEach((v,j)=>{const bx=cx-bw*m/2+j*bw,h=Math.abs(v)*k,by=v>=0?y0-h:y0;o+=`<rect x="${bx+1}" y="${by}" width="${bw-2}" height="${Math.max(h,.6)}" fill="${col[j]}"/>`+T(bx+bw/2,v>=0?by-4:by+h+11,x.r[j],'font-size="9.5" fill="#17302b"')});
    wrap(x.l,Math.max(8,Math.floor(sw/5.2))).forEach((t,q)=>o+=T(cx,top+H+(mn<0?24:14)+q*11,t,'font-size="9.8" fill="#17302b"'))});
  o+=`<line x1="${L}" y1="${y0}" x2="${W-10}" y2="${y0}" stroke="#888"/>`;
  if(ref){const y=y0-num(ref[0])*k;o+=`<line x1="${L}" y1="${y}" x2="${W-10}" y2="${y}" stroke="#c0392b" stroke-dasharray="4 3"/>`+T(L+4,y-4,ref[1],'text-anchor="start" font-size="9.5" fill="#c0392b"')}
  if(leg)leg.forEach((t,j)=>{o+=`<rect x="${L+j*150}" y="3" width="10" height="10" fill="${col[j]}"/>`+T(L+14+j*150,12,t,'text-anchor="start" font-size="10"')});
  if(f.dataset.unit)o+=T(W-12,12,'Đơn vị: '+f.dataset.unit,'text-anchor="end" font-size="9.5" fill="#506a64"');
  return `<svg viewBox="0 0 ${W} ${top+H+(mn<0?44:34)}" width="92%"><g font-size="11" text-anchor="middle">${o}</g></svg>`;
}
/* data-xy: JSON [{t,x,y,l:[[x1,y1,x2,y2,"nhãn",kiểu]],p:[[x,y,"E1"]],a:[[x1,y1,x2,y2]]}], tọa độ 0–100; kiểu 1 = đường sau cú sốc, 2 = nét đứt */
function xy(f){
  const P=JSON.parse(f.dataset.xy),n=P.length,W=640,g=26,w=(W-g*(n-1))/n,h=Math.min(170,w*.72),id='xy'+(++uid),L=20,B=18;
  let o=`<svg viewBox="0 0 ${W} ${h+B+26}" width="97%"><defs><marker id="${id}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0 L10 5 L0 10z" fill="#c0392b"/></marker></defs><g font-size="10">`;
  P.forEach((p,k)=>{const x0=k*(w+g)+L,pw=w-L-34,X=v=>x0+v/100*pw,Y=v=>20+h-v/100*h;
    o+=T(x0+pw/2,11,p.t,'text-anchor="middle" font-weight="700" fill="#0f3f63"')+`<path d="M${x0} 20 V${20+h} H${x0+pw+8}" fill="none" stroke="#444" stroke-width="1.2"/>`+T(x0-4,28,p.y,'text-anchor="end" font-style="italic"')+T(x0+pw+8,20+h+13,p.x,'text-anchor="end" font-style="italic"');
    (p.l||[]).forEach(l=>{const c=l[5]===1?'#d08a1d':l[5]===2?'#888':'#1e5a86';o+=`<line x1="${X(l[0])}" y1="${Y(l[1])}" x2="${X(l[2])}" y2="${Y(l[3])}" stroke="${c}" stroke-width="${l[5]===2?1:1.8}" ${l[5]===2?'stroke-dasharray="4 3"':''}/>`+(l[4]?T(X(l[2])+3,Y(l[3])+(l[2]===l[0]?-3:3),l[4],`fill="${c}"`):'')});
    (p.a||[]).forEach(a=>o+=`<line x1="${X(a[0])}" y1="${Y(a[1])}" x2="${X(a[2])}" y2="${Y(a[3])}" stroke="#c0392b" stroke-width="1.4" marker-end="url(#${id})"/>`);
    (p.p||[]).forEach(q=>o+=`<circle cx="${X(q[0])}" cy="${Y(q[1])}" r="3" fill="#17302b"/>`+T(X(q[0])+9,Y(q[1])+3.5,q[2],'font-weight="700"'));
  });
  return o+'</g></svg>';
}
document.querySelectorAll('figure[data-xy]').forEach(f=>f.insertAdjacentHTML('afterbegin',xy(f)));
document.querySelectorAll('e').forEach(e=>{const d=document.createElement('div');d.className='eq';d.innerHTML=e.textContent.split(';;').map(l=>`<math display="block"><mrow>${math(l.trim())}</mrow></math>`).join('');e.replaceWith(d)});
document.querySelectorAll('figure[data-flow]').forEach(f=>f.insertAdjacentHTML('afterbegin',flow(f.dataset.flow,+f.dataset.per)));
document.querySelectorAll('figure[data-mind]').forEach(f=>f.insertAdjacentHTML('afterbegin',mind(f.dataset.mind)));
document.querySelectorAll('figure[data-bars]').forEach(f=>f.insertAdjacentHTML('afterbegin',bars(f)));
document.querySelectorAll('figure').forEach(f=>f.classList.add('fig'));
document.querySelectorAll('table').forEach(t=>t.style.breakInside=t.rows.length<=9?'avoid':'auto');
})();
