(()=>{
 const flight=document.querySelector('#flight'),hero=flight.closest('.cover'),button=document.querySelector('#film'),restart=document.querySelector('#restart')
 const base=new URL('.',document.currentScript.src),motion=matchMedia('(prefers-reduced-motion: reduce)')
 const loop=document.createElement('video')
 loop.id='summit-loop';loop.setAttribute('aria-hidden','true');loop.loop=true;loop.style.cssText='position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:80% center;z-index:-1;visibility:hidden'
 flight.after(loop)
 for(const v of [flight,loop]){v.muted=true;v.playsInline=true;v.preload='auto'}
 const low=navigator.connection?.saveData
 const prefer4k=new URLSearchParams(location.search).get('quality')==='4k'
 const slow=/2g|3g/.test(navigator.connection?.effectiveType||'')
 // 'm': portrait film for phones. The camera pan is baked into the file, so nothing moves in CSS.
 const portrait=matchMedia('(max-aspect-ratio:1/1) and (max-width:900px)')
 const phone=Math.min(screen.width,screen.height)<=500
 const pick=()=>prefer4k?'4k':portrait.matches?'m':Math.max(screen.width,innerWidth)*devicePixelRatio>=2400&&!low&&!phone?'4k':'1080'
 let quality=pick()
 let current=flight,wants=false,started=false,token=0,noLoop=false,url,loopUrl,controller,seen=true
 const s=x=>{x=Math.min(1,Math.max(0,x));return x*x*(3-2*x)}
 function aim(t){loop.style.objectPosition=quality==='m'?'50% center':'80% center';flight.style.objectPosition=quality==='m'?'50% center':(50+40*s((t-11.5)/2.12)-27*s((t-13.62)/1.55)+17*s((t-15.17)/4.83))+'% center'}
 async function loadLoop(){
  if(loop.hasAttribute('src')||loopUrl==='loading'||noLoop)return
  const q=quality,src=new URL((q==='m'?'m-hold':'hold-'+q)+'.mp4',base)
  if(q!=='m'&&window.MediaSource){loop.src=src;return}
  // iOS needs byte ranges, which some hosts do not serve, so hand it a complete blob.
  loopUrl='loading'
  try{
   const r=await fetch(src);if(!r.ok)throw Error('Media '+r.status)
   const b=await r.blob();if(q!==quality)return
   loop.src=loopUrl=URL.createObjectURL(b)
   if(current===loop&&wants)play()
  }catch{if(q===quality){loopUrl=null;noLoop=true}}
 }
 function paint(){
  button.title=wants?'Tạm dừng':current.currentTime?'Tiếp tục':'Phát'
  button.setAttribute('aria-label',button.title)
  button.querySelector('path').setAttribute('d',wants?'M5 4h5v16H5zM14 4h5v16h-5z':'M6 3l14 9-14 9Z')
  const t=flight.currentTime
  hero.classList.toggle('flying',current===flight&&t<17.5&&(t>0||wants&&quality!=='m'))
  aim(t)
  if(t>(quality==='m'?4:13))loadLoop()
 }
 function stop(){wants=false;current.pause();paint()}
 function play(){
  wants=true;paint()
  if(!started){load();return}
  if(!current.hasAttribute('src')||!seen)return
  const v=current
  v.play().catch(e=>{if(v===current&&e.name==='NotAllowedError')stop()})
 }
 function fallback(n){
  if(n!==token)return
  ++token;controller?.abort()
  if(quality==='4k'){
   quality='1080';loop.removeAttribute('src');noLoop=false;load()
  }else if(quality==='m'){
   stop();hero.classList.remove('flying')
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
   if(q==='m'){
    const r=await fetch(new URL('m-flight.mp4',base),{signal})
    if(!r.ok)throw Error('Media '+r.status)
    const b=await r.blob();if(token===n)attach(b)
    return
   }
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
 flight.onended=()=>{if(!wants)return;if(noLoop){if(quality==='m'){stop();return}flight.currentTime=20}else current=loop;play()}
 loop.onplaying=()=>{if(current===loop)loop.style.visibility='visible'}
 loop.onerror=()=>{if(!loop.hasAttribute('src'))return;noLoop=true;if(current===loop){loop.style.visibility='hidden';current=flight;if(quality==='m'){stop();return}flight.currentTime=20;if(wants)play()}}
 button.onclick=()=>wants?stop():play()
 restart.onclick=()=>{stop();loop.style.visibility='hidden';loop.currentTime=0;current=flight
  if(started&&flight.buffered.length&&flight.buffered.start(0)>.25){
   controller?.abort();started=false
  }
  flight.currentTime=0;play()}
 motion.onchange=()=>{if(motion.matches)stop()}
 if(flight.requestVideoFrameCallback){const tick=(_,m)=>{aim(m.mediaTime);flight.requestVideoFrameCallback(tick)};flight.requestVideoFrameCallback(tick)}
 // Rest while out of view, carry on when back.
 function look(v){if(v===seen)return;seen=v;if(!wants)return;if(v)play();else current.pause()}
 let near=true;const check=()=>look(near&&!document.hidden)
 if(window.IntersectionObserver)new IntersectionObserver(e=>{near=e.at(-1).intersectionRatio>=.3;check()},{threshold:[0,.3]}).observe(hero)
 document.addEventListener('visibilitychange',check)
 // Rotating the phone swaps between the portrait and the wide film.
 portrait.addEventListener?.('change',()=>{
  const q=pick();if(q===quality)return
  const again=wants;stop();++token;controller?.abort();quality=q;started=false;noLoop=false;loopUrl=null;current=flight
  loop.style.visibility='hidden'
  for(const v of [flight,loop]){v.removeAttribute('src');v.load()}
  paint();if(again)play()
 })
 paint();if(!motion.matches&&!low&&!(slow&&quality==='m')&&location.hash!=='#goals')play()
})()
