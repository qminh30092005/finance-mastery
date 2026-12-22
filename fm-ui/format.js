// Apply only to escaped display markup. Never edit the question or its answer.
function fmStem(id,html){
 if(id==='vcb2026-d6-q80')return html.replace(/\babolish\b/,'<u>abolish</u>')
 if(id==='vcb2026-d6-q81')return html.replace(/\bsurged\b/,'<u>surged</u>')
 if(id==='bank-pay-021')return html.replace('T/T trả trước trước khi','T/T trước khi')
 return html
}
