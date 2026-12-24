function tokens13(s){
 const split=/(\$[^$\n]{1,450}\$|\x60[^\x60]+\x60|https?:\/\/\S+|\b\d{1,2}\/\d{1,2}\/\d{4}\b)/g
 let out=[]
 function put(x,m=false){if(!x)return;if(!m&&out.length&&!out.at(-1)[1])out.at(-1)[0]+=x;else out.push([x,m])}
 function plain(t){
  if(!/[=×÷≈≥≤±√∑Σ^_+−]/.test(t)||/(?:SELECT |WHERE |SUMIF\(|VLOOKUP\(|\b[A-Z]+\d+\s*=.*[A-Z]\d+:|=>|===|https?:|<[a-z]+>)/i.test(t)){put(t);return}
  t=t.replace(/max\{0,\s*\(A − C\)\}/g,'max(0,(A − C))')
  let parts=t.split(/([;!?\n]|(?<!\d),\s+|,\s+(?!\d)|\.(?=\s|$)|\s+[→⇒⇔]\s+|:\s+)/)
  for(let v of parts){
   if(!v)continue
   if(/\p{L}{2}/u.test(v)&&/\d\s*=\s*\d/.test(v)&&!/[\\^_]/.test(v)){
    let pattern=/(?:[A-Z]\s*=\s*)?(?:\([\d., −+]+\)|\d+(?:[.,]\d+)*%?)(?:\s*(?:[×÷≈=+−≠]|\/| - )\s*(?:\([\d., −+]+\)|\d+(?:[.,]\d+)*%?))+/g
    let matches=[...v.matchAll(pattern)].filter(x=>x[0].includes('='))
    if(matches.length&&matches.some(x=>/[×÷+−≠\/]/.test(x[0]))&&!/[×÷+−=\/]\s*$/.test(v.slice(0,matches[0].index))){
     let last=0
     for(let x of matches){put(v.slice(last,x.index).replace(/\(\s*$/,' '));put(x[0],true);last=x.index+x[0].length}
     put(v.slice(last).replace(/^\s*\)/,''));continue
    }
   }
   if((v.split('(').length!==v.split(')').length||/\b(?:hoặc|vì|nếu|nên|nhưng|khi|thì|nào|như|đang|rồi)\s/iu.test(v))&&/\p{L}{2}/u.test(v)&&!/[\\^]/.test(v)){put(prose15('@'+v).slice(1));continue}
   if(/\(trọng số\s*=/i.test(v)||(/\p{L}{2,}/u.test(v)&&!/[=×÷^√∑Σ]/.test(v)&&/(?:\p{L}{2,}\s+){2}/u.test(v))){put(prose15('@'+v).slice(1));continue}
   if(v.trim().startsWith('=')&&/^=\w+\(/.test(v.trim())){put(v);continue}
   let prefix='',suffix='',w=v.trim()
   if(!w||w.length>370||/^\d{1,2}[/-]\d{1,2}[/-]\d{4}$/.test(w)){put(v);continue}
   if(/^[A-Z]{3,}\s*=\s*[a-z]+(?:\s|$)/.test(w)&&!/[0-9×]/.test(w)){put(v);continue}
   if(/["{}]|\*\*.*\*\*.*\S|if_not_found/.test(w)){put(v);continue}
   if(w.includes('&')&&!/^(?:EBIT|CFO)/.test(w)){let mm=w.match(/\(([A-Z]+\s*[=≤≥][^()]+)\)/);if(mm){put(w.slice(0,mm.index));put(mm[1],true);put(w.slice(mm.index+mm[0].length))}else put(v);continue}
   if(w.includes('được tính bằng R =')){prefix=w.slice(0,w.indexOf('R ='));w=w.slice(prefix.length)}
   let test=/[=×÷≈≥≤±√∑Σ^−]|[0-9]\s*[+]\s*[0-9]/
   if(!test.test(w)){put(v);continue}
   let k=w.match(/^(?:\([a-z]\)\s*|\d+\.\s+|[A-D]\.\s+|[-•]\s+|\*\*)/i)
   if(k){prefix=k[0];w=w.slice(prefix.length)}
   if(w.endsWith('**')){suffix='**';w=w.slice(0,-2)}
   let cut=w.search(/ (?:thì |nên |trong đó |là do |vì |để |nhưng |khi |với |nếu |theo |tức |tương đương |cho thấy )/i)
   if(cut>0&&test.test(w.slice(0,cut))&&!test.test(w.slice(cut))){suffix=w.slice(cut)+suffix;w=w.slice(0,cut)}
   let unit=w.match(/ (?:triệu đồng|tỷ đồng|triệu|nghìn đồng|tỷ|đồng|USD|VND|năm|tháng|quý|ngày|lần|người|điểm|sản phẩm|đơn hàng|vòng)(?:\/năm)?$/iu)
   if(unit&&/\d%?$/.test(w.slice(0,-unit[0].length))){w=w.slice(0,-unit[0].length)+' '+unit[0].trim()}
   if(!test.test(w)){put(v);continue}
   if(/^(?:[A-Z]\w*|[a-z])?\s*=?\s*\d+\s*[×x]\s*\d+\s*(?:matrix|ma trận|ô)?$/i.test(w)&&!w.includes('=')){put(v);continue}
   const hasWords=/[À-ỹđĐ]|[a-z]{4,}/u.test(w)
   if(hasWords){
    const num=/(?:\b[A-Z]{1,6}(?:_\d+)?\s*=\s*)?(?:\(\s*[\d.,% +×÷/−-]+\)|\d+(?:[.,]\d+)*%?)(?:\s*(?:[×÷≈=+−]|\/| - )\s*(?:\(\s*[\d.,% +×÷/−-]+\)|\d+(?:[.,]\d+)*%?))+/g
    let hit=[...w.matchAll(num)].find(m=>/[=≈×÷+−]/.test(m[0])&&m[0].length>=4)
    if(hit&&(!w.includes('=')||w.slice(0,hit.index).split(' ').length>6)&&!/[×÷=+−]/.test(w.slice(hit.index+hit[0].length))&&!/[×÷+−]/.test(w.slice(0,hit.index))){
      prefix+=w.slice(0,hit.index);suffix=w.slice(hit.index+hit[0].length)+suffix;w=hit[0]
    }else if(w.length>130||!/[=≈×÷≥≤]/.test(w)){put(v);continue}
   }
   if(/^\d{1,2}\/\d{4}/.test(w)||/^[=+×÷]$/.test(w)){put(v);continue}
   put(prefix);put(w,true);put(suffix)
  }
 }
 s.split(split).forEach((x,i)=>{
 if(!(i%2))plain(x)
 else if(x.startsWith('$')&&!/^\$[\d., ]+\$$/.test(x)&&!/\$[A-Z]+\$\d/.test(s)){
 let y=x.slice(1,-1);put(y,/[=×÷≈≥≤±√∑Σ^+−\\<>]|[*/]/.test(y)?true:'inline')
 }else put(x)
 })
 return out.map(([x,m],i)=>[!m&&!/https?:|\x60/.test(x)?prose15(x).replace(/^[,;.]\s*$/,i&&out[i-1][1]===true?'':'$&'):x,m]).filter(a=>a[0])
}
function oldTex15(raw){
 if(/^P\s*=\s*Σ\s*\[C\s*\//.test(raw))return '\\\\'.slice(0,0)+'P=\\sum_{t=1}^{n}\\frac{C}{(1+y)^t}+\\frac{F}{(1+y)^n}'
 let t=raw.trim().replaceAll('&',' và ').replace(/_(\p{L}+)_(\p{L}+)/gu,'_{\\text{$1 $2}}').replace(/^\$|\$$/g,'').replaceAll('−','-').replaceAll('…','\\ldots ').replaceAll('⨯','×').replaceAll('⨝','⋈').replaceAll('Σ','\\sum ').replaceAll('∑','\\sum ').replaceAll('×','\\times ').replaceAll('÷','/').replaceAll('≈','\\approx ').replaceAll('≥','\\geq ').replaceAll('≤','\\leq ').replaceAll('²','^{2}').replaceAll('³','^{3}').replaceAll('π','\\pi ').replaceAll('β','\\beta ').replaceAll('Δ','\\Delta ').replaceAll('σ','\\sigma ').replaceAll('μ','\\mu ').replaceAll('θ','\\theta ').replace(/(?<!\\)%/g,'\\%').replace(/\^\(([^()]+)\)/g,'^{$1}').replace(/_(\p{L}[\p{L}\d]*)/gu,'_{$1}').replace(/(?<!\\)\b(ln|log|max|min|sin|cos)\b(?=\s*[(\\{])/g,'\\$1 ')
 if(!t.includes('\\text{')){
 t=t.replace(/(?<![\\\p{L}])(?:[\p{L}]+(?:[ ]+[\p{L}]+)*)/gu,(a,ind,full)=>{
 if(!/[À-ỹĐđ]/u.test(a)&&!/[a-z]{3,}/.test(a)&&!/[a-z] [a-z]/i.test(a))return a
 return a.split(/((?<!\p{L})(?:[A-Z]{2,}|[a-zA-Z])(?!\p{L}))/gu).map(v=>!v||/^(?:[A-Z]{2,}|[a-zA-Z])$/.test(v)?v:'\\text{'+v+'}').join('')
 })
 }
 if(!t.includes('\\frac')&&!t.includes('://')){
 // A whole phrase (NPL amount), a number with its unit (1.500 tỷ) and a coefficient (0,95H) stay together above or below the line.
 t=t.replace(/\^\s*([-−]?\d+(?:[.,]\d+)?|[-−][A-Za-z])/g,(_,a)=>'^{'+a+'}')
 const txt=String.raw`\\text\{[^{}]+\}`,up=String.raw`(?<![A-Za-z\\])[A-Z]{2,}(?![a-z])`,num=String.raw`\d+(?:[.,]\d+)*(?:\\%)?`
 const link=String.raw`(?!\\text\{\s*(?:vì|nên|khi|nếu|thì|là|và|hay|hoặc|do|với|từ|theo|bằng|cho|if|so|when|and|or|with|is|the|of|because)\b)`
 const words=`(?:(?:${link}${txt}\\s*)?${up}\\s*${link}${txt}|${txt})(?:\\s*\\([A-Z]{2,}\\))?`,pow=String.raw`(?:\^(?:\{[^{}]+\}|[\da-zA-Z]))?`
 const atom=String.raw`(?:${words}|\d+(?:[.,]\d+)*[A-Za-z](?![A-Za-z{])|[A-Za-z]+(?:_\{[^{}]+\})?|${num}|\((?:[^()]|\([^()]*\))+\)|\[[^\[\]]+\])`+pow
 const unit=/^\\text\{\s*(?:năm|tháng|quý|ngày|tuần|giờ|phút|người|đồng|cổ phiếu|sản phẩm|year|month|quarter|day|week|hour|share|unit|không|giảm)\s*\}$|^(?:VND|USD|EUR|JPY|GBP|AUD|CHF|CNY|SGD|THB|KRW)$/i
 t=t.replace(new RegExp(`(${num}\\s*${link}${txt}|${atom})\\s*/\\s*(${num}\\s*${txt}|${txt}\\s*${num}|${atom})`,'g'),(m,a,b)=>{
 const lone=/^(\d[\d.,]*(?:\\%)?)(\s*\\text\{[^{}]+\})$/
 const cur=/^(?:VND|USD|EUR|JPY|GBP|AUD|CHF|CNY|SGD|THB|KRW)(?![A-Z])/
 if(b==='s'||cur.test(a)&&cur.test(b)||unit.test(b.replace(/\s*\d[\d.,]*(?:\\%)?$/,'').trim())||/^0\d$/.test(a.trim())&&/^\d\d$/.test(b))return a+'/'+b
 const bu=lone.exec(b)
 return bu&&!lone.test(a)?'\\frac{'+a+'}{'+bu[1]+'}'+bu[2]:'\\frac{'+a+'}{'+b+'}'
 })
 }
 return t
}
if(typeof document==='undefined'&&typeof module!=='undefined')module.exports={tokens13,tex13}

function prose15(s){
 return s.replace(/(\p{L}|\d|%)\((?=\p{L}{2})/gu,'$1 (').replace(/(?<![<>=!])\s*=\s*(?=\p{L}{2})/gu,' = ').replace(/(^|[=(]\s*|[•:]\s+)(\p{Ll})(?=\p{L})/gu,(_,p,c)=>p+c.toUpperCase()).replace(/\s*;\s*$/,'').replace(/\s+([,.])/g,'$1')
}
function tex13(raw){
 let t=oldTex15(raw)
 return t.replace(/\\text\{([^{}]*)\}/gu,(m,v,i)=>{
 let before=t.slice(0,i),after=t.slice(i+m.length),space=/[\d%})]\s*$/.test(before),caps=/(?:^|[=(]|\\frac\{|\}\{)\s*$/.test(before)
 if(caps)v=v.replace(/^(\s*)(\p{Ll})(?=\p{L})/u,(_,a,b)=>a+b.toUpperCase())
 return (space?'\\,':'')+'\\text{'+v+'}'+(/^\s*[\d(]/.test(after)?'\\;':'')
 })
}

// Vietnamese decimals stay tight (0,09), % and abbreviations (PMT, WACC, VND) stay upright; only variables are italic.
function neatTex(tex){
 const keep=[]
 return tex.replace(/\\(?:text|mathrm|mathit|mathbf|operatorname)\{[^{}]*\}/g,m=>'\u0001'+(keep.push(m)-1)+'\u0002')
  .replace(/(\d)([.,])(?=\d)/g,'$1{$2}').replace(/\\%/g,'\\text{\\%}').replace(/(?<![\\A-Za-z])[A-Z]{2,}(?![a-z])/g,m=>'\\text{'+m+'}').replace(/(?<![\\A-Za-z])(If|Is|When|For|At|Let|Then|Vì|Do|Khi|Nếu|Tại|Với)(?=[\s\d(a-zA-Z])/g,'\\text{$1 }')
  .replace(/\u0001(\d+)\u0002/g,(_,i)=>keep[i])
}
// An equation in the middle of a sentence flows with the text; one that ends it keeps its own line.
const mathUnit=/^\s*((?:nghìn |triệu |tỷ )?(?:đồng|USD|VND|EUR|JPY)(?:\/\p{L}+)?|triệu|tỷ|năm|tháng|quý|ngày|giờ|phút|lần|vòng|người|sản phẩm|điểm phần trăm|điểm cơ bản|điểm|units?|days|years|months|percentage points)[.,;]?\s*$/iu
function mathBits(bits,fmt){
 // A sentence that only carries a bracketed ratio, such as "the quick ratio (current assets ÷ liabilities)", stays a sentence.
 bits=bits.map(([x,m])=>{const lead=String(x).split('(')[0].replace(/[A-Z]{3}\/[A-Z]{3}/g,'aa bb');return[x,m&&!/[\\$]/.test(x)&&/\(/.test(x)&&!/[=÷/×^_<>≈≤≥]/.test(lead)&&!/[=÷×+≈−]/.test(x.replace(/\([^()]*\)/g,''))&&(lead.match(/\p{L}+/gu)||[]).length>4&&(x.match(/\p{L}+/gu)||[]).length>8?false:m]})
 const tail=bits.length>1&&bits.at(-2)[1]===true&&mathUnit.exec(bits.at(-1)[0])
 if(tail)bits=[...bits.slice(0,-2),[bits.at(-2)[0].replace(/^\$|\$$/g,'')+' \\text{ '+tail[1]+'}',true]]
 // A list of plain results (n = 5, accts = 4) reads as text, not as a stack of formulas.
 const plain=/^\s*\p{L}[\p{L}\d_]*\s*=\s*[−-]?[\d.,]+%?\s*$/u
 if(bits.filter(b=>b[1]===true&&plain.test(b[0])).length>1&&bits.every(b=>b[1]!==true||plain.test(b[0])))return bits.map(([x,m],i)=>!m?fmt(x):(bits[i-1]?.[1]===true?', ':'')+(m!==true||/^\s*\p{L}(?:_\S+)?\s*=/u.test(x)?mathType(x,false,true):x)).join('')
 return bits.map(([x,m],i)=>!m?fmt(x):/^\s*,?\s*(?:[\p{L}\d(“"]|$)/u.test(bits[i+1]?.[0]||'.')&&bits.slice(i+1).some(b=>/\p{L}/u.test(b[0]))?mathType(x,false,true):mathType(x,m!=='inline')).join('')
}
function mathType(raw,display=true,flow=false){
 const v=String(raw).trim().replace(/^\$|\$$/g,'')
 const block=!flow&&(display||/[=+×÷≈^_≥≤]|\\(?:frac|sum|sqrt|times|approx|div)/.test(v))
 let tex=/\\(?:frac|sqrt|sum|begin|text|left|right|mathrm|times|cdot|dfrac|tfrac|mathbf)\b/.test(v)?v:tex13(v)
 // Percent signs in authored fractions are literal percentages, not TeX comments.
 tex=neatTex(tex.replace(/(^|[^\\])%/g,'$1\\%'))
 if(flow)tex=tex.replace(/\\frac(?![a-z])/g,'\\dfrac')
 let markup
 try{markup=katex.renderToString(tex,{output:'mathml',displayMode:block,throwOnError:true,trust:false,strict:'ignore'})}
 catch(e){
  const clean=v.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
  try{markup=katex.renderToString(v,{output:'mathml',displayMode:block,throwOnError:true,trust:false,strict:'ignore'})}
  catch{markup='<math data-repair="1"><mtext>'+clean+'</mtext></math>'}
 }
 return '<span class="'+(block?'equation':'symbol')+'">'+markup+'</span>'
}
function compose13(s,fmt){
 return mathBits(tokens13(String(s)),fmt)
}
function studyCase(s){
 s=s.replace(/BẪY ĐỀ THẬT VCB 2026|BẪY ĐỀ THẬT|BẪY THI|BẪY ĐỀ/g,'Dễ nhầm').replace(/hàng năm/g,'hằng năm').replace(/hàng tháng/g,'hằng tháng').replace(/tỉ lệ/g,'tỷ lệ')
 return s.replace(/https?:\/\/\S+|\$[^$\n]+\$|`[^`\n]+`|(?:^|[“"(•·]|[.!?]\s+|:\s*|(?:^|\s)[–—-]\s+|^\d+[.)]\s+)(?:\s|\*)*(\p{Ll}[\p{L}]*)(?![\p{L}\d_])/gu,(m,w)=>!w||w==='iBank'||w==='eKYC'||(w.length===1&&w!=='ở'&&w!=='ý')?m:m.slice(0,-w.length)+w[0].toUpperCase()+w.slice(1))
}
function splitIdeas(s){
 const parts=s.replace(/(\d)\.\s+(?=[A-ZĐÀ-Ỹ])/gu,(m,n,i)=>i===0||/^\d+$/.test(s.slice(0,i+1))?m:n+'.\n').trim().split(/(\*\*[^*]+\*\*|\$[^$]+\$|`[^`]+`|https?:\/\/\S+)/g)
 return parts.map((t,i)=>i%2?t:t.replace(/(?<!\b\d{1,3}\.)(?<=[.!?])\s+(?=[“"'*\p{L}\d]|$)/gu,'\n')).join('').split('\n').map(x=>x.trim().replace(/;$/,'')).filter(Boolean).map(studyCase)
}
function ideas(s,fmt=x=>x){return '<ul class="ideas">'+splitIdeas(s).map(x=>'<li>'+(numberLine11(x)||fmt(x))+'</li>').join('')+'</ul>'}
const quickMath=['\\frac{V_1-V_0}{V_0} \\times 100\\%','V_0=\\frac{V_1}{1+r}','\\Delta_{pp}=100(p_1-p_0)','g=(1+a)(1+b)-1','\\mathit{CAGR}=\\left(\\frac{V_n}{V_0}\\right)^{\\frac{1}{n}}-1']

const mini=[["Phần trăm và điểm phần trăm", "percent", "Khi so sánh hai tỷ lệ, hãy xác định đề hỏi khoảng cách hay mức tăng tương đối.", "Khoảng cách dùng phép trừ. Mức tăng tương đối lấy khoảng cách chia cho tỷ lệ ban đầu khác 0.", "\\Delta_{pp}=100(p_1-p_0);g=\\frac{p_1-p_0}{p_0}", "Từ 20% lên 25% là tăng 5 điểm phần trăm. So với mốc 20%, mức tăng là 25%.", "Không ghi “tăng 5%” khi muốn nói “tăng 5 điểm phần trăm”.", "2"], ["Tăng giảm liên tiếp và tính ngược", "percent", "Mỗi lần tăng hoặc giảm đều làm thay đổi mốc tính của lần kế tiếp.", "Đổi từng tỷ lệ thành hệ số rồi nhân. Muốn tìm giá ban đầu, chia ngược cho hệ số khác 0.", "g=(1+a)(1+b)-1;V_0=\\frac{V_1}{1+g}", "Giá 100 tăng 20% thành 120. Giảm tiếp 20% của 120 còn 96. Tổng mức giảm là 4%.", "Hai lần thay đổi trái dấu cùng tỷ lệ không triệt tiêu nhau.", "3"], ["Tăng trưởng kép hằng năm", "percent", "CAGR là tốc độ tăng đều giả định đưa giá trị đầu kỳ đến giá trị cuối kỳ.", "Lấy giá trị cuối chia cho giá trị đầu. Lấy căn bậc n của tỷ số rồi trừ 1. Dùng hai giá trị dương và n là số khoảng năm.", "\\mathit{CAGR}=\\left(\\frac{V_n}{V_0}\\right)^{\\frac{1}{n}}-1;\\sqrt{\\frac{144}{100}}-1=20\\%", "Cuối năm 2022 có 100 khách hàng. Đến cuối năm 2024 có 144 khách hàng. Tăng đều 20% mỗi năm sẽ cho cùng kết quả.", "Đếm hai khoảng năm, dù có ba mốc năm. CAGR không cho biết tốc độ thực của từng năm.", "4"], ["Đòn bẩy và vốn chủ sở hữu", "percent", "Vốn chủ sở hữu bằng tài sản trừ nợ. Nếu nợ giữ nguyên, biến động tài sản dồn vào vốn chủ.", "Gọi A là tài sản, D là nợ và E là vốn chủ đầu kỳ dương. L là hệ số đòn bẩy.", "E=A-D;L=\\frac{A}{E};\\frac{\\Delta E}{E}=L\\frac{\\Delta A}{A}", "Tài sản 200, nợ 100, vốn chủ 100. Tài sản giảm 10% còn 180. Vốn chủ còn 80, tức giảm 20%.", "Mô hình này bỏ qua lãi vay và các dòng tiền ra vào.", ""], ["Trung bình gia quyền", "arith", "Mỗi nhóm đóng góp theo quy mô. Nhóm lớn có ảnh hưởng nhiều hơn.", "Nhân giá trị mỗi nhóm với trọng số rồi chia tổng tích cho tổng trọng số dương.", "\\bar{x}=\\frac{\\sum_i w_i x_i}{\\sum_i w_i}", "Hai người đạt 6 điểm và tám người đạt 9 điểm. Tổng điểm là 84. Trung bình của mười người là 8,4.", "Trung bình đơn giản của 6 và 9 chỉ đúng khi hai nhóm bằng nhau.", ""], ["Pha trộn theo tỷ lệ", "arith", "Muốn trộn hai mức để đạt mức ở giữa, hãy so sánh khoảng cách từ mỗi mức tới mục tiêu.", "Gọi x thấp và x cao là hai mức ban đầu. Lượng của mỗi loại tỷ lệ với khoảng cách phía đối diện.", "\\frac{w_1}{w_2}=\\frac{x_2-\\bar{x}}{\\bar{x}-x_1}", "Trộn hai dung dịch 10% và 40% để được 20%. Khoảng cách tương ứng là 10 và 20 điểm phần trăm. Cần hai phần loại 10% và một phần loại 40%.", "Dùng cùng đơn vị khối lượng và cùng cách đo nồng độ.", ""], ["Biên lợi nhuận và cộng giá", "bizmath", "Hai chỉ tiêu dùng cùng khoản lãi gộp nhưng khác mẫu số.", "Gọi P là giá bán, C là giá vốn. Biên lợi nhuận tính trên giá bán, còn tỷ lệ cộng giá tính trên giá vốn.", "\\mathit{Margin}=\\frac{P-C}{P};\\mathit{Markup}=\\frac{P-C}{C}", "Mua 80, bán 100, lãi gộp 20. Biên lợi nhuận là 20%. Tỷ lệ cộng giá là 25%.", "Đọc kỹ cụm “trên doanh thu” hay “trên giá vốn”.", ""], ["Tính sản lượng hòa vốn", "bizmath", "Mỗi sản phẩm bán ra đóng góp phần chênh lệch giữa giá bán và biến phí để bù định phí.", "F là định phí, P là giá bán, V là biến phí đơn vị. Chỉ áp dụng khi giá bán lớn hơn biến phí.", "Q_{BE}=\\frac{F}{P-V};\\frac{12000}{80-50}=400", "Định phí 12 triệu đồng. Mỗi sản phẩm đóng góp 30 nghìn đồng. Bán 400 sản phẩm thì vừa đủ bù định phí.", "Đổi về cùng đơn vị tiền và làm tròn lên nếu sản phẩm không chia nhỏ được.", ""], ["Lãi kép và lãi suất hiệu dụng", "finmath", "Lãi kép phát sinh khi tiền lãi được nhập vào gốc để tính lãi kỳ sau.", "Gọi r là lãi suất danh nghĩa năm và m là số lần ghép lãi đều trong năm. EAR đo tỷ lệ tăng thực tế sau một năm ghép lãi.", "\\mathit{EAR}=\\left(1+\\frac{r}{m}\\right)^m-1", "Lãi suất danh nghĩa 12% mỗi năm, ghép lãi hai lần. Mỗi kỳ tăng 6%. Sau hai kỳ, 100 thành 112,36.", "Không nhầm lãi suất năm với lãi suất mỗi kỳ.", ""], ["Khoản trả đều cuối kỳ", "finmath", "Niên kim thông thường gồm các khoản bằng nhau trả cuối mỗi kỳ.", "PV là giá trị hiện tại, r là lãi suất mỗi kỳ dương, n là số lần trả. Nếu lãi suất bằng 0, chia đều số gốc cho số kỳ.", "\\mathit{PMT}=\\frac{PV\\cdot r}{1-(1+r)^{-n}}", "Khoản vay 100 triệu trả một lần sau một kỳ, lãi suất kỳ 1%. Tổng thanh toán là 101 triệu.", "Tách tình huống trả đầu kỳ và cuối kỳ trước khi chọn công thức.", ""], ["Chọn tỷ giá mua hay bán", "fx", "Với cặp USD/VND, tỷ giá cho biết số đồng Việt Nam ứng với một đô la Mỹ.", "Khách bán USD thì ngân hàng mua USD theo giá mua. Khách mua USD thì ngân hàng bán USD theo giá bán.", "V_{VND}=Q_{USD}\\times S", "Giả sử hai mức giá là 24.900 và 25.100 đồng. Khách bán 100 USD nhận 2.490.000 đồng. Khách mua 100 USD trả 2.510.000 đồng.", "Luôn xác định giao dịch từ góc nhìn ngân hàng. Ví dụ bỏ qua phí.", ""], ["Tỷ giá chéo và kỳ hạn", "fx", "Tỷ giá chéo được tính bằng cách loại đồng tiền trung gian. Tỷ giá kỳ hạn còn phụ thuộc lãi suất hai đồng tiền.", "Với tỷ giá giao ngay S tính theo đồng định giá cho một đồng cơ sở, dùng hai lãi suất đơn cùng kỳ hạn t theo năm.", "S_{A/C}=S_{A/B}\\times S_{B/C};F=S\\times\\frac{1+i_{quote}t}{1+i_{base}t}", "Một đơn vị A đổi được 2 B. Mỗi B đổi được 3 C. Một đơn vị A đổi được 6 C.", "Kiểm tra chiều báo giá. Đây là mô hình lý thuyết bỏ qua chênh lệch mua bán.", ""], ["Trung bình và trung vị", "stats", "Trung bình dùng toàn bộ giá trị. Trung vị dựa vào vị trí sau khi sắp xếp.", "Cộng các quan sát rồi chia cho số quan sát để tìm trung bình. Với số quan sát chẵn, lấy trung bình hai số giữa để tìm trung vị.", "\\bar{x}=\\frac{\\sum_{i=1}^{n}x_i}{n}", "Với 8, 9, 10, 11 và 62, trung bình bằng 20. Trung vị là 10.", "Một giá trị rất lớn có thể kéo trung bình lên cao mà ít ảnh hưởng đến trung vị.", ""], ["Xác suất có điều kiện và biến cố đối", "stats", "Khi đã biết B xảy ra, chỉ xét các trường hợp thuộc B. Muốn tính ít nhất một lần, xét trường hợp không lần nào.", "Công thức đầu cần xác suất B dương. Công thức sau dùng cho n lần thử độc lập có cùng xác suất thành công p.", "P(A\\mid B)=\\frac{P(A\\cap B)}{P(B)};P(X\\geq 1)=1-(1-p)^n", "Tung đồng xu cân đối hai lần độc lập. Xác suất không có mặt ngửa là một phần tư. Xác suất có ít nhất một mặt ngửa là ba phần tư.", "Không nhân các xác suất biên khi chưa biết tính độc lập.", ""], ["Nghịch lý Simpson", "stats", "Kết luận trên toàn bộ dữ liệu có thể đảo chiều so với kết luận ở từng nhóm.", "Tính tỷ lệ trong mỗi nhóm rồi xem lại số quan sát làm trọng số. Tỷ lệ chung bằng tổng số đạt chia cho tổng số người.", "p=\\frac{\\sum_i n_i p_i}{\\sum_i n_i}", "Ở nhóm dễ, A đạt 9 trên 10 và B đạt 80 trên 100. Ở nhóm khó, A đạt 30 trên 100 và B đạt 2 trên 10. A tốt hơn ở cả hai nhóm nhưng chỉ đạt 39 trên 110 khi gộp, thấp hơn 82 trên 110 của B.", "A có tỷ trọng người thuộc nhóm khó lớn hơn B.", ""], ["Kiểm tra dữ kiện có đủ không", "ds", "Mục tiêu là biết có xác định được duy nhất câu trả lời hay không.", "Xét từng dữ kiện riêng với đề gốc. Chỉ ghép hai dữ kiện nếu từng dữ kiện riêng đều thiếu.", "x+y=10;x-y=2", "Cần tìm x. Mỗi phương trình riêng cho nhiều nghiệm thực. Cộng hai phương trình cho kết quả x bằng 6.", "Đọc quy ước đáp án của từng đề thay vì học thuộc chữ cái.", ""]],pdfs=["01 – Tính tỷ lệ thay đổi.pdf", "02 – Tìm giá trị ban đầu.pdf", "03 – Phân biệt phần trăm và điểm phần trăm.pdf", "04 – Tăng giảm liên tiếp.pdf", "05 – Tăng trưởng kép hằng năm.pdf"],extras={"7": "Thực hành – Tìm sản lượng hòa vốn.xlsx", "9": "Thực hành tính gốc và lãi theo dư nợ giảm dần.xlsx", "12": "Thực hành – So sánh trung bình và trung vị.xlsx"};
const bankMath11={"r_trước = r_sau / (1 + r_sau × t);    Tổng VND cần nộp = (Số ngoại tệ × Tỷ giá Bán) + Phí chuyển tiền + Điện phí (+ VAT nếu có)": ["r_0=\\frac{r_1}{1+r_1 t}", "T=XS+F", "Lãi suất trả trước và trả sau lần lượt là r₀ và r₁. Tổng tiền gồm lượng ngoại tệ nhân tỷ giá bán và toàn bộ phí, thuế áp dụng."], "=LEN(A1);   =SUMIF(A2:A10, \">100\", B2:B10);   =VLOOKUP(E2, $A$2:$C$20, 3, FALSE);   =NPV(r, B2:B5) + B1": ["EXCEL"], "TC(Q) = FC + VC(Q);   TC(0) = FC;   TC − VC = FC;   Tối ưu lợi nhuận: MR = MC": ["TC(Q)=FC+VC(Q)", "TC(0)=FC", "FC=TC-VC", "MR=MC", "Tại điểm tối ưu nội tại, đối chiếu doanh thu biên và chi phí biên."], "r_thực = [(1 + i) / (1 + π)] − 1 ≈ i − π;    m = (1 + c) / (c + rr + re);   ΔMS = m × ΔMB": ["r=\\frac{1+i}{1+\\pi}-1\\approx i-\\pi", "m=\\frac{1+c}{c+rr+re}", "\\Delta MS=m\\times\\Delta MB", "Lãi suất thực được tính từ lãi suất danh nghĩa và lạm phát."], "F = S × [(1 + i_VND × t/365) / (1 + i_USD × t/365)]": ["F=S\\frac{1+i_{VND}\\frac{t}{365}}{1+i_{USD}\\frac{t}{365}}", "Dùng cùng kỳ hạn và cơ sở ngày cho hai đồng tiền theo đề."], "P = Σ [C / (1 + y)^t] + F / (1 + y)^n;    ΔP / P ≈ −MD × Δy;   MD = MacD / (1 + y)": ["P=\\sum_{t=1}^{n}\\frac{C}{(1+y)^t}+\\frac{F}{(1+y)^n}", "\\frac{\\Delta P}{P}\\approx-MD\\times\\Delta y", "MD=\\frac{MacD}{1+y}", "Đồng nhất kỳ trả coupon và kỳ tính lợi suất."], "CFO = LNST + Khấu hao − ΔPhải thu − ΔTồn kho + ΔPhải trả;    Lá chắn thuế = Khấu hao × t": ["CFO=NI+DA-\\Delta AR-\\Delta Inv+\\Delta AP", "TS=DA\\times t", "Điều chỉnh lãi ròng bằng khấu hao, thay đổi phải thu, tồn kho và phải trả hoạt động. Lá chắn thuế bằng khấu hao nhân thuế suất."], "EBITDA = EBIT + Khấu hao = LNTT + Lãi vay + Khấu hao;   OCF = EBIT(1 − t) + Khấu hao": ["EBITDA=EBIT+DA=EBT+I+DA", "OCF=EBIT(1-t)+DA", "Cộng lại khấu hao. Dòng tiền này chưa tính biến động vốn lưu động."], "CIR = Chi phí HĐ / Tổng TN HĐ;   NIM = (TN lãi − CP lãi) / TS sinh lãi BQ;   ROA = LNST / [(TS_đầu + TS_cuối)/2]": ["CIR=\\frac{OPEX}{TOI}", "NIM=\\frac{NII}{\\overline{EA}}", "ROA=\\frac{NI}{\\overline{A}}", "Đối chiếu chi phí với thu nhập hoạt động, lãi thuần với tài sản sinh lãi bình quân và lãi ròng với tài sản bình quân."], "NPV = Σ [CF_t / (1 + r)^t] − CF_0;    Nếu chỉ có CF_n: (1 + IRR)^n = CF_n / CF_0": ["NPV=\\sum_{t=1}^{n}\\frac{CF_t}{(1+r)^t}-CF_0", "(1+IRR)^n=\\frac{CF_n}{CF_0}", "Vốn ban đầu viết dưới dạng số dương. Dòng thứ hai chỉ áp dụng khi có một khoản thu cuối kỳ."], "r_E = r_f + β(r_m − r_f);    WACC = [E/(D+E)]×r_E + [D/(D+E)]×r_D×(1 − t)": ["r_E=r_f+\\beta(r_m-r_f)", "WACC=\\frac{E}{D+E}r_E+\\frac{D}{D+E}r_D(1-t)", "Tách chi phí vốn chủ và chi phí nợ sau thuế."], "Q_BE = F / (P − V);   DOL = [Q(P − V)] / EBIT;   DFL = EBIT / (EBIT − I);   P_0 = D_1 / (r_E − g)": ["Q_{BE}=\\frac{F}{P-V}", "DOL=\\frac{Q(P-V)}{EBIT}", "DFL=\\frac{EBIT}{EBIT-I}", "P_0=\\frac{D_1}{r_E-g}", "Lần lượt tính sản lượng hòa vốn, đòn bẩy kinh doanh, đòn bẩy tài chính và giá cổ phiếu tăng trưởng đều."], "Tiền lãi = Σ (Số dư nợ thực tế_i × Số ngày duy trì_i) × (Lãi suất năm / 365)": ["I=\\sum_{i=1}^{n}\\frac{D_i\\times d_i\\times r_i}{365}", "Mỗi giai đoạn có một dư nợ, số ngày duy trì và lãi suất năm tương ứng."], "Lãi quá hạn = (Gốc quá hạn × 150% × r_trong_hạn × n_gốc / 365) + (Lãi chậm trả × r_chậm_lãi [≤10%] × n_lãi / 365)": ["I_g=\\frac{G\\times1{,}5r\\times n_g}{365}", "I_l=\\frac{L\\times r_l\\times n_l}{365}", "I=I_g+I_l", "Tách gốc quá hạn và lãi chậm trả. Hệ số 150% chỉ dùng khi đề áp dụng mức này. Đối chiếu điều kiện và trần lãi chậm trả theo kỳ thi."], "DPCT = max(0, A − C) × r;    DPC = 0,75% × Σ (Dư nợ Nhóm 1 đến Nhóm 4)": ["DPCT=\\max(0,A-C)\\times r", "DPC=0{,}75\\%\\times\\sum_{j=1}^{4}D_j", "Chỉ cộng các dư nợ thuộc phạm vi tính dự phòng của đề."], "HMTD = min( [Chi phí SXKD / Vòng quay VLĐ] − VLĐ tự có − Vốn khác ;  Giá trị TSBĐ × LTV )": ["H=\\min\\left(\\frac{CP}{V}-E-K,\\ A\\times LTV\\right)", "Chia chi phí kinh doanh cho số vòng quay rồi trừ vốn tự có và vốn khác. So với trần theo tài sản bảo đảm."], "DSCR = (LNST + Khấu hao + Lãi vay) / (Gốc phải trả + Lãi vay);   PMT = P × r / [1 − (1 + r)^(−n)]": ["DSCR=\\frac{NI+DA+I}{G+I}", "PMT=\\frac{P r}{1-(1+r)^{-n}}", "Công thức đầu dùng cách ước tính dòng tiền giản lược của đề. Công thức sau dùng cho trả đều cuối kỳ."], "Lãi dự thu (hoặc dự chi) = Số dư thực tế × Lãi suất (%/năm) × (Số ngày thực tế trong kỳ / 365)": ["I=\\frac{D\\times r\\times n}{365}", "Nhân số dư thực tế với lãi suất năm và phần năm tính lãi."], "EUR/VND (Mua) = Mua(EUR/USD) × Mua(USD/VND);    JPY/VND (Mua) = Mua(USD/VND) / Bán(USD/JPY)": ["B_{EUR/VND}=B_{EUR/USD}\\times B_{USD/VND}", "B_{JPY/VND}=\\frac{B_{USD/VND}}{S_{USD/JPY}}", "B là tỷ giá mua và S là tỷ giá bán của ngân hàng."], "GTGT phải nộp = GTGT đầu ra − GTGT đầu vào được khấu trừ;   TNDN = (LN kế toán + CP không được trừ − TN miễn thuế − Lỗ KC) × 20%": ["VAT=VAT_{out}-VAT_{in}", "CIT=(PBT+C-E-L)\\times20\\%", "Đầu vào phải đủ điều kiện khấu trừ. Thuế thu nhập tính trên lợi nhuận đã cộng chi phí không được trừ, trừ thu nhập miễn thuế và lỗ kết chuyển. Thuế suất theo giả định đề bài."], "Dư nợ 1 KH ≤ 13% × Vốn tự có;   Dư nợ (1 KH + NCLQ) ≤ 21% × Vốn tự có": ["D_1\\leq13\\%\\times C", "D_G\\leq21\\%\\times C", "Đối chiếu mốc thời gian trong đề. Hai dòng lần lượt xét một khách hàng và nhóm liên quan trên vốn tự có."], "CAR = Vốn tự có (C) / [RWA_tín_dụng + 12,5 × (K_thị_trường + K_hoạt_động)] ≥ 8%": ["CAR=\\frac{C}{RWA+12{,}5(K_m+K_o)}\\geq8\\%", "Trong mô hình này, mẫu số gồm tài sản có rủi ro tín dụng và phần quy đổi rủi ro thị trường, hoạt động."], "LDR = (Tổng dư nợ cho vay / Tổng tiền gửi đủ điều kiện) × 100% ≤ 85%": ["LDR=\\frac{L}{D}\\times100\\%\\leq85\\%", "Dùng dư nợ cho vay và tiền gửi đủ điều kiện theo phạm vi đề."], "r_chính_xác = (1 + i) / (1 + π) − 1 ; r_gần_đúng ≈ i − π": ["r=\\frac{1+i}{1+\\pi}-1", "r\\approx i-\\pi", "Dòng thứ hai là phép gần đúng khi lạm phát thấp."], "m = (1 + c) / (c + rr + re) ; ΔMS = m × ΔMB": ["m=\\frac{1+c}{c+rr+re}", "\\Delta MS=m\\times\\Delta MB", "Số nhân tiền chuyển thay đổi tiền cơ sở thành thay đổi cung tiền trong mô hình."], "k_G = 1 / (1 − MPC) ; k_T = −MPC / (1 − MPC) (có thuế suất t: k_G = 1 / [1 − MPC(1 − t)])": ["k_G=\\frac{1}{1-MPC}", "k_T=\\frac{-MPC}{1-MPC}", "k_G=\\frac{1}{1-MPC(1-t)}", "Hai dòng đầu dùng mô hình thuế cố định. Dòng cuối có thuế tỷ lệ."], "F = S × [ 1 + i_định_giá × (t / 360) ] / [ 1 + i_yết_giá × (t / 360) ]": ["F=S\\frac{1+i_q\\frac{t}{360}}{1+i_b\\frac{t}{360}}", "Lãi suất đồng định giá ở tử số, đồng yết giá ở mẫu số."], "ΔP / P ≈ −MD × Δy , với MD = Macaulay Duration / (1 + y / m)": ["\\frac{\\Delta P}{P}\\approx-MD\\times\\Delta y", "MD=\\frac{MacD}{1+y/m}", "Số kỳ trả lãi mỗi năm quyết định cách quy đổi lợi suất."], "NAV/CCQ = (Tổng tài sản thị trường của quỹ − Tổng nợ phải trả của quỹ) / Tổng số chứng chỉ quỹ lưu hành": ["NAV_{unit}=\\frac{A-L}{N}", "Trừ nợ khỏi giá trị thị trường của tài sản rồi chia cho số chứng chỉ đang lưu hành."], "ROE = ROS × Vòng quay Tổng tài sản × (Tổng tài sản / VCSH) = ROA × (Tổng tài sản / VCSH)": ["ROE=ROS\\times\\frac{S}{A}\\times\\frac{A}{E}", "ROE=ROA\\times\\frac{A}{E}", "Sử dụng doanh thu, tài sản bình quân và vốn chủ bình quân cùng kỳ."], "CCC = DIO + DSO − DPO = (Tồn kho / GVHB)×365 + (Phải thu / Doanh thu)×365 − (Phải trả / GVHB)×365": ["CCC=DIO+DSO-DPO", "CCC=365\\left(\\frac{Inv}{COGS}+\\frac{AR}{S}-\\frac{AP}{COGS}\\right)", "Lấy số ngày tồn kho cộng thời gian thu tiền rồi trừ thời gian trả nhà cung cấp."], "WACC = w_E × r_E + w_D × r_D × (1 − t) ; r_E = r_f + β × (r_m − r_f)": ["WACC=w_E r_E+w_D r_D(1-t)", "r_E=r_f+\\beta(r_m-r_f)", "Chi phí nợ được điều chỉnh cho ảnh hưởng của thuế."], "TNTT = LNKT trước thuế + CP không được trừ − Thu nhập miễn thuế − Lỗ kết chuyển ; Thuế TNDN = TNTT × 20% ; LNST = LNKT trước thuế − Thuế TNDN": ["TI=PBT+C-E-L", "CIT=TI\\times20\\%", "NI=PBT-CIT", "Trong ví dụ, thu nhập tính thuế bằng lợi nhuận trước thuế cộng chi phí không được trừ, trừ thu nhập miễn thuế và lỗ kết chuyển."], "HMTD khả dụng = HMTD được cấp − Tổng dư nợ hiện tại trong hạn mức": ["H_{free}=H_{total}-D", "Trừ tổng dư nợ hiện tại trong hạn mức khỏi hạn mức được cấp."], "Lãi gốc quá hạn = Dư nợ gốc quá hạn × (≤ 150% × r_trong_hạn) × (n_qh / 365); Lãi chậm trả lãi = Tiền lãi chậm trả × (≤ 10%/năm) × (n_ct / 365)": ["I_g=G r_g\\frac{n_g}{365}", "r_g\\leq1{,}5r", "I_l=L r_l\\frac{n_l}{365}", "r_l\\leq10\\%", "Tách gốc quá hạn và lãi chậm trả. Kiểm tra mức áp dụng thực tế theo đề."], "Tỷ lệ nợ xấu = (Tổng dư nợ Nhóm 3 + Nhóm 4 + Nhóm 5) / Tổng dư nợ cho vay khách hàng × 100%": ["NPL=\\frac{D_3+D_4+D_5}{D}\\times100\\%", "Cộng dư nợ nhóm 3 đến 5 rồi chia cho tổng dư nợ cho vay khách hàng."], "R_i = max(0, A_i − C_i) × r_i, với C_i = Giá trị định giá TSBĐ × Tỷ lệ khấu trừ tối đa": ["R_i=\\max(0,A_i-C_i)r_i", "C_i=V_i k_i", "Giá trị được khấu trừ bằng định giá tài sản nhân tỷ lệ khấu trừ được áp dụng."], "DP chung = 0,75% × Tổng dư nợ từ Nhóm 1 đến Nhóm 4": ["DP=0{,}75\\%\\times\\sum_{j=1}^{4}D_j", "Chỉ cộng các dư nợ nhóm 1 đến 4 thuộc diện lập dự phòng chung."], "I = [ Σ (D_i × n_i) ] × (r / 365)": ["I=\\frac{r}{365}\\sum_{i=1}^{n}D_i n_i", "Tính tổng tích số dư nợ và số ngày theo từng kỳ khi lãi suất năm không đổi."], "PMT = P × [ r / (1 − (1 + r)^(-n)) ]": ["PMT=\\frac{P r}{1-(1+r)^{-n}}", "Dùng cùng đơn vị kỳ cho lãi suất và số lần trả."], "Tổng lãi = P × r_kỳ × (n + 1) / 2": ["I=P r\\frac{n+1}{2}", "Áp dụng cho trả gốc đều cuối kỳ với lãi suất kỳ không đổi."], "HMTD = min [ (Tổng CP kinh doanh − Khấu hao) / Vòng quay VLĐ − Vốn VLĐ tự có − Vốn vay NH khác/vốn khác ; LTV × Giá trị TSBĐ ]": ["H_1=\\frac{CP-DA}{V}-E-K", "H_2=A\\times LTV", "H=\\min(H_1,H_2)", "Chi phí trừ khấu hao, chia vòng quay rồi trừ vốn tự có và vốn khác. So với trần theo tài sản."], "Mức cho vay = min (Tổng nhu cầu vốn − Vốn tự có − Vốn khác ; LTV × Giá trị TSBĐ ; Nhu cầu đề nghị vay)": ["L=\\min(N-E-K,\\ A\\times LTV,\\ Q)", "So sánh phần vốn còn thiếu, trần theo tài sản và khoản đề nghị vay."], "r_thực = [ (Tiền chiết khấu + Phí) / Số tiền thực nhận ] × (365 / t)": ["r=\\frac{D+F}{P}\\times\\frac{365}{t}", "Chia tiền chiết khấu cộng phí cho tiền thực nhận rồi quy đổi theo năm."], "EAR = (1 + r / m)^m − 1": ["EAR=\\left(1+\\frac{r}{m}\\right)^m-1", "Chia lãi suất danh nghĩa cho số kỳ ghép lãi trong năm."], "CFO = LNST + Khấu hao − ΔPhải thu − ΔHàng tồn kho + ΔPhải trả ngắn hạn": ["CFO=NI+DA-\\Delta AR-\\Delta Inv+\\Delta AP", "Từ lãi ròng cộng khấu hao, trừ tăng phải thu và tồn kho, cộng tăng phải trả hoạt động."], "DSCR = Nguồn tiền dành cho trả nợ (LNST + Khấu hao + Lãi vay) / (Nợ gốc đến hạn + Lãi vay phải trả trong kỳ)": ["DSCR=\\frac{NI+DA+I}{G+I}", "Dùng ước tính dòng tiền của đề gồm lãi ròng, khấu hao và lãi vay. Mẫu số gồm gốc đến hạn và lãi cùng kỳ."], "Trả nợ tối đa/tháng (khoản mới) = (Trần DTI × Thu nhập ròng hàng tháng) − Nghĩa vụ trả nợ hiện hữu/tháng": ["M=DTI_{max}\\times Y-D", "Từ trần nghĩa vụ theo thu nhập ròng tháng trừ khoản trả nợ hiện có trong tháng."], "V = NOI / R": ["V=\\frac{NOI}{R}", "Chia thu nhập hoạt động ròng cho tỷ suất vốn hóa."], "Phí bảo lãnh = Σ [ Số dư bảo lãnh giai đoạn i × Tỷ lệ phí (%/năm) × (Số ngày giai đoạn i / 365) ]": ["F=\\sum_{i=1}^{n}\\frac{B_i r_i d_i}{365}", "Với mỗi giai đoạn, nhân số dư bảo lãnh với tỷ lệ phí năm và số ngày rồi chia cho 365."], "Mức vay tối đa theo TSBĐ = Giá trị định giá TSBĐ × Tỷ lệ LTV tối đa": ["L_{max}=V\\times LTV_{max}", "Nhân giá trị tài sản bảo đảm được chấp nhận với tỷ lệ cho vay tối đa."], "Mức cấp thêm tối đa = min [ (Tỷ lệ 1 KH × Vốn tự có − Dư nợ hiện tại của KH) ; (Tỷ lệ Nhóm × Vốn tự có − Tổng dư nợ hiện tại của cả Nhóm) ]": ["H_1=r_1 C-D_1", "H_G=r_G C-D_G", "H=\\min(H_1,H_G)", "So sánh dư địa của một khách hàng và của nhóm liên quan sau khi trừ dư nợ tương ứng."], "CAR = Vốn tự có / [ RWA_tín_dụng + 12,5 × (K_hoạt_động + K_thị_trường) ] ≥ 8%": ["CAR=\\frac{C}{RWA+12{,}5(K_o+K_m)}\\geq8\\%", "Vốn tự có chia tổng tài sản có rủi ro sau quy đổi. Đối chiếu phạm vi quy định mà đề áp dụng."]};

function numberLine11(v){
 if(!/[=×÷≈≥≤±√∑Σ^_+−]/.test(v)||v.includes('$')||v.includes('**')||v.includes('`'))return null
 let bits=tokens13(v)
 if(!bits.some(x=>x[1]))return null
 return mathBits(bits,x=>x.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;'))
}
function tidy15(root){
 for(const box of root.querySelectorAll('li,p,td,th,li strong,p strong,li b,p b,.equation,.ideas, .answer11, .pane, .formula-flow-step,h3')){
  if(box.closest('math,pre,code'))continue
  for(let node of [...box.childNodes]){
   if(node.nodeType!==3||!node.data.trim())continue
   let prev=node.previousSibling,next=node.nextSibling
   let first=(!prev&&(!box.matches('b,strong')||!box.previousSibling))||prev?.matches?.('.equation,br')
   if(/^[\s,;.:]+$/.test(node.data)&&(first||next?.matches?.('.equation'))){node.remove();continue}
   if(/https?:|\w+\(\w+[,;]/.test(node.data))continue
   let t=prose15((first?'':'@')+node.data).slice(first?0:1)
   if(first)t=t.replace(/^\s*[,;.]\s*(?=\p{L})/u,'').replace(/^(\s*)(\p{Ll})(?=\p{L})/u,(_,p,c)=>p+c.toUpperCase())
   if(prev?.matches?.('.symbol,strong,b')&&/^[\p{L}\d(]/u.test(t))t=' '+t
   if(next?.matches?.('.symbol,strong,b')&&/[\p{L}\d)]$/u.test(t))t+=' '
   if(t!==node.data)node.data=t
  }
 }
 for(const box of root.querySelectorAll('.equation')){
  for(const node of [box.previousSibling,box.nextSibling])if(node?.nodeType===3&&/^[\s.;,]+$/.test(node.data))node.remove()
 }
}
