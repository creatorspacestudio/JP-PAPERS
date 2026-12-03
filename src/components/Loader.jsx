import {useEffect,useRef,useState} from 'react'
const N=48,D=2400 // frames, animation length (ms)
// Time-based playback: finishes in ~2.5s on any network. Frames not downloaded yet are skipped and the
// nearest two loaded frames are cross-faded, so slow connections degrade gracefully instead of stalling.
// The % shown is the real share of frames downloaded (the download starts in index.html).
export default function Loader({onDone}){
 const ref=useRef(),[pct,setPct]=useState(()=>window.__jp?Math.round(window.__jp.got/N*100):0)
 useEffect(()=>{
  const J=window.__jp||{got:0,fr:[],load(){}},root=document.documentElement
  root.classList.add('lock');window.scrollTo(0,0)
  const c=ref.current,ctx=c.getContext('2d'),W=c.width,H=c.height
  const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches
  let dead=false,t0=0;const start=performance.now()
  const finish=()=>{if(!dead){dead=true;onDone()}}
  J.load&&J.load();J.boost&&J.boost();const late=performance.now()>5000 // app took long to arrive: don't make the visitor wait more
  J.cb=()=>setPct(Math.round(J.got/N*100));J.cb()
  const near=(i,d)=>{for(let k=i;k>=0&&k<N;k+=d)if(J.fr[k])return k;return -1}
  const draw=p=>{const a=Math.min(N-1,Math.floor(p)),lo=near(a,-1),hi=near(Math.min(N-1,a+1),1),L=lo>=0?lo:hi
   if(L<0)return;const M=hi>=0?hi:lo;ctx.globalAlpha=1;ctx.drawImage(J.fr[L],0,0,W,H)
   if(M!==L){ctx.globalAlpha=Math.max(0,Math.min(1,(p-L)/(M-L)));ctx.drawImage(J.fr[M],0,0,W,H);ctx.globalAlpha=1}}
  const step=now=>{if(dead)return
   if(late)return finish()
   if(now-start>9000)return finish()
   if(reduce){if(J.fr[N-1]){draw(N-1);return void setTimeout(finish,700)}}
   else if(near(0,1)>=0){
    if(!t0)t0=now
    const p=Math.min(N-1,(now-t0)/D*(N-1));draw(p)
    if(p>=N-1&&(J.fr[N-1]||now-t0>D+2000))return void setTimeout(finish,350)}
   requestAnimationFrame(step)}
  requestAnimationFrame(step)
  return()=>{dead=true;J.cb=null;root.classList.remove('lock')}
 },[])
 return <div className="loader" onContextMenu={e=>e.preventDefault()} role="status" aria-label="Loading JP Paper & Packaging Industries">
  <div className="lwrap"><canvas ref={ref} width="672" height="384"/></div>
  <div className="lw"><div className="lnum">{pct}%</div>
   <div className="ltrack" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow={pct}><i style={{width:pct+'%'}}/></div>
   <p className="lmsg">Please wait while the website is loading…</p><span className="lline"/></div>
  <button className="skip" onClick={onDone}>Skip</button></div>}
