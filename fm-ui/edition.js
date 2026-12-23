// Each edition is an incremental PDF update. Only apply it to identical source bytes.
async function edition29(input) {
 const digest=async data=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',data)).slice(0,9),v=>v.toString(16).padStart(2,'0')).join('')
 const id=await digest(input),entry=editions29[id]
 if(!entry)return
 const [part,at,expected,pages]=entry
 const load=async file=>{
  const r=await fetch('fm-ui/read29/'+file)
  if(!r.ok)throw Error('Không tải được bản đọc.')
  return new Uint8Array(await r.arrayBuffer())
 }
 const [zip,font]=await Promise.all([load(part+'.zip'),at<0?null:load('type.bin')])
 const tail=fflate.unzipSync(zip,{filter:item=>item.name===id})[id]
 const blob=new Blob(at<0?[input,tail]:[input,tail.subarray(0,at),fflate.unzlibSync(font),tail.subarray(at)],{type:'application/pdf'})
 const bytes=new Uint8Array(await blob.arrayBuffer())
 if(await digest(bytes)!==expected)throw Error('Không khớp bản đọc.')
 return {bytes,blob,pages}
}
