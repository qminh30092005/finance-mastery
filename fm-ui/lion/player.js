(()=>{
 const flight=document.querySelector('#flight'),hero=flight.closest('.cover'),button=document.querySelector('#film'),restart=document.querySelector('#restart')
 const base=new URL('.',document.currentScript.src),motion=matchMedia('(prefers-reduced-motion: reduce)')
 const loop=document.createElement('video')
 loop.id='summit-loop';loop.setAttribute('aria-hidden','true');loop.loop=true;loop.style.cssText='position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:80% center;z-index:-1;visibility:hidden'
 flight.after(loop)
 for(const v of [flight,loop]){v.muted=true;v.playsInline=true;v.preload='auto'}
 const low=navigator.connection?.saveData
 const prefer4k=new URLSearchParams(location.search).get('quality')==='4k'
 let quality=prefer4k||(Math.max(screen.width,innerWidth)*devicePixelRatio>=2400&&!low)?'4k':'1080'
 let current=flight,wants=false,started=false,token=0,noLoop=false,url,controller
 function paint(){
  button.title=wants?'Tạm dừng':current.currentTime?'Tiếp tục':'Phát'
  button.setAttribute('aria-label',button.title)
  button.querySelector('path').setAttribute('d',wants?'M5 4h5v16H5zM14 4h5v16h-5z':'M6 3l14 9-14 9Z')
  const t=flight.currentTime
  hero.classList.toggle('flying',current===flight&&t<17.5&&(wants||t>0))
  const s=x=>{x=Math.min(1,Math.max(0,x));return x*x*(3-2*x)}
  flight.style.objectPosition=(50+40*s((t-11.5)/2.12)-27*s((t-13.62)/1.55)+17*s((t-15.17)/4.83))+'% center'
  if(t>13&&!loop.hasAttribute('src')&&!noLoop)loop.src=new URL('hold-'+quality+'.mp4',base)
 }
 function stop(){wants=false;current.pause();paint()}
 function play(){
  wants=true;paint()
  if(!started){load();return}
  if(!current.hasAttribute('src'))return
  const v=current
  v.play().catch(e=>{if(v===current&&e.name==='NotAllowedError')stop()})
 }
 function fallback(n){
  if(n!==token)return
  ++token;controller?.abort()
  if(quality==='4k'){
   quality='1080';loop.removeAttribute('src');noLoop=false;load()
  }else{
   stop();hero.classList.remove('flying')
   document.querySelector('#fallback').hidden=false
  }
 }
 function event(obj,type){return new Promise((ok,fail)=>{
  function done(e){obj.removeEventListener(type,done);obj.removeEventListener('error',done);e.type===type?ok():fail(e)}
  obj.addEventListener(type,done);obj.addEventListener('error',done)
 })}
 async function load(){
  const n=++token,q=quality,count=q==='4k'?19:6
  started=true;controller=new AbortController()
  const signal=controller.signal
  const mime='video/mp4; codecs="avc1.'+(q==='4k'?'640033':'640028')+'"'
  async function part(i){
   const r=await fetch(new URL(q+'-'+i+'.mp4',base),{signal})
   if(!r.ok)throw Error('Media '+r.status)
   return r.arrayBuffer()
  }
  function attach(obj){
   if(url)URL.revokeObjectURL(url)
   url=URL.createObjectURL(obj)
   flight.onerror=()=>fallback(n);flight.src=url
   if(wants)play()
  }
  try{
   if(!window.MediaSource||!MediaSource.isTypeSupported(mime)){
    const chunks=[]
    for(let i=0;i<count;i++)chunks.push(await part(i))
    if(token===n)attach(new Blob(chunks,{type:'video/mp4'}))
    return
   }
   const media=new MediaSource(),ready=event(media,'sourceopen')
   attach(media);await ready
   if(n!==token)return
   const sb=media.addSourceBuffer(mime)
   for(let i=0;i<count;i++){
    const data=await part(i);if(n!==token)return
    const appended=event(sb,'updateend');sb.appendBuffer(data);await appended
   }
   if(n===token&&media.readyState==='open')media.endOfStream()
  }catch(e){fallback(n)}
 }
 flight.ontimeupdate=paint
 flight.onended=()=>{if(!wants)return;if(noLoop){flight.currentTime=20}else current=loop;play()}
 loop.onplaying=()=>{if(current===loop)loop.style.visibility='visible'}
 loop.onerror=()=>{if(!loop.hasAttribute('src'))return;noLoop=true;if(current===loop){loop.style.visibility='hidden';current=flight;flight.currentTime=20;if(wants)play()}}
 button.onclick=()=>wants?stop():play()
 restart.onclick=()=>{stop();loop.style.visibility='hidden';loop.currentTime=0;current=flight
  if(started&&flight.buffered.length&&flight.buffered.start(0)>.25){
   controller?.abort();started=false
  }
  flight.currentTime=0;play()}
 motion.onchange=()=>{if(motion.matches)stop()}
 paint();if(!motion.matches&&!low&&location.hash!=='#goals')play()
})()
