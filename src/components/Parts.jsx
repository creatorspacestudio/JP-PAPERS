import {useState,useEffect,useRef,Fragment} from 'react'
import {Link} from 'react-router-dom'
import {cats} from '../data/products'
import {useStore} from '../hooks/store'
import {biz} from '../config/business'
export const catName=id=>cats.find(c=>c.id===id)?.name
const tone={kraft:['#eadfc8','#c49a5b'],shopping:['#e4e8da','#b08a4c'],food:['#efe3d2','#c9a064']}
// Replaceable product illustration. Set `img` in src/data/products.js to use real photos.
export const Ph=({label='',cat='kraft'})=>{const [bg,fg]=tone[cat]||tone.kraft
 return <svg className="ph" viewBox="0 0 200 200" role={label?'img':'presentation'} aria-label={label||undefined}><rect width="200" height="200" fill={bg}/>
 {cat==='food'?<><path d="M52 90h96l-10 64H62z" fill={fg}/><path d="M46 78h108v14H46z" fill="#a9803f"/></>
 :<><path d="M62 70h76l8 92H54z" fill={fg}/><path d="M62 70h76l1 12H61z" fill="#a9803f"/><path d="M84 70c0-32 32-32 32 0" fill="none" stroke={cat==='shopping'?'#f3e6c4':'#8a6a35'} strokeWidth="5"/></>}
 {label&&<text x="100" y="188" textAnchor="middle" fontSize="9" fill="#6b5430">{label}</text>}</svg>}
export const money=n=>'₹'+n.toLocaleString('en-IN',{minimumFractionDigits:n%1?2:0,maximumFractionDigits:2})
export const defQty=p=>p.unit==='Kg'?10:100
export const Img=({p})=>p.img?<img className="pimg" src={p.img} alt={p.name} loading="lazy"/>:<Ph cat={p.cat}/>
export const Price=({p})=><p className="price"><b>{money(p.price)}</b> / {p.unit}<small>Indicative price. Final pricing is confirmed in your quotation.</small></p>
export function Card({p}){const {add}=useStore()
 return <article className="card"><Link to={'/product/'+p.id} className="cimg" aria-label={p.name}><Img p={p}/></Link>
  <small>{catName(p.cat)}</small><h3><Link to={'/product/'+p.id}>{p.name}</Link></h3><Price p={p}/>
  <dl className="mini">{Object.entries(p.specs).slice(0,3).map(([k,v])=><Fragment key={k}><dt>{k}</dt><dd>{v}</dd></Fragment>)}</dl>
  <div className="cbtns"><button className="btn sm" onClick={()=>add(p.id,defQty(p),{print:'As listed'})}>Add to cart</button><Link className="btn alt sm" to={'/product/'+p.id}>Details</Link></div></article>}
export function Row({title,to,children}){const r=useRef()
 const sc=d=>r.current.scrollBy({left:d*r.current.clientWidth*.8,behavior:'smooth'})
 return <section className="wrap rs"><div className="head"><h2>{title}</h2>{to&&<Link to={to}>See all</Link>}</div>
  <div className="rs-wrap"><button className="rs-btn l" aria-label="Scroll left" onClick={()=>sc(-1)}>‹</button><div className="rs-row" ref={r}>{children}</div><button className="rs-btn r" aria-label="Scroll right" onClick={()=>sc(1)}>›</button></div></section>}
export const Crumbs=({items})=><nav className="crumbs" aria-label="Breadcrumb">{items.map(([l,t])=>t?<span key={l}><Link to={t}>{l}</Link> / </span>:<span key={l} aria-current="page">{l}</span>)}</nav>
export function Qty({v,set}){return <div className="qty"><button type="button" aria-label="Decrease" onClick={()=>set(Math.max(1,v-1))}>−</button>
 <input aria-label="Quantity" type="number" min="1" value={v} onChange={e=>set(Math.max(1,parseInt(e.target.value)||1))}/><button type="button" aria-label="Increase" onClick={()=>set(v+1)}>+</button></div>}
export function Accordion({items}){const [o,setO]=useState(-1)
 return <div className="acc">{items.map(([q,a],i)=><div key={q}><h3><button aria-expanded={o===i} aria-controls={'a'+i} onClick={()=>setO(o===i?-1:i)}>{q}<span>{o===i?'−':'+'}</span></button></h3>{o===i&&<p id={'a'+i}>{a}</p>}</div>)}</div>}
// App-styled dropdown (replaces the browser's native <select>). Bottom sheet on phones.
export function Select({id,value,onChange,options,placeholder='Select…',label,className=''}){
 const [open,setOpen]=useState(false),[hi,setHi]=useState(-1),ref=useRef()
 const opts=options.map(o=>typeof o==='string'?{v:o,l:o}:o),cur=opts.find(o=>o.v===value)
 useEffect(()=>{if(!open)return;const f=e=>{if(!ref.current?.contains(e.target))setOpen(false)};document.addEventListener('pointerdown',f);return()=>document.removeEventListener('pointerdown',f)},[open])
 const pick=o=>{onChange(o.v);setOpen(false)}
 const key=e=>{if(e.key==='Escape')setOpen(false)
  else if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();const d=e.key==='ArrowDown'?1:-1
   if(!open){setOpen(true);setHi(Math.max(0,opts.findIndex(o=>o.v===value)))}else setHi(h=>Math.min(opts.length-1,Math.max(0,h+d)))}
  else if((e.key==='Enter'||e.key===' ')&&open&&hi>=0){e.preventDefault();pick(opts[hi])}}
 return <div className={'sel '+className} ref={ref}>
  <button type="button" id={id} className="selbtn" aria-haspopup="listbox" aria-expanded={open} aria-label={label} onKeyDown={key} onClick={()=>{setOpen(!open);setHi(opts.findIndex(o=>o.v===value))}}>
   <span className={cur?'':'ph-t'}>{cur?cur.l:placeholder}</span><i aria-hidden="true">▾</i></button>
  {open&&<><div className="selscrim" onClick={()=>setOpen(false)}/><ul className="sellist" role="listbox">{opts.map((o,i)=><li key={o.v} role="option" aria-selected={o.v===value} className={(i===hi?'hi ':'')+(o.v===value?'on':'')} onClick={()=>pick(o)}>{o.l}</li>)}</ul></>}</div>}
// Generic validated form. Field: {n,l,t,k,req,o,w,p}. onSubmit may return {field,error} to block.
export function Form({fields,submit,onSubmit,done,init}){
 const [v,setV]=useState(init||{}),[e,setE]=useState({}),[ok,setOk]=useState(false),[busy,setBusy]=useState(false)
 const set=(n,x)=>setV(s=>({...s,[n]:x}))
 const go=async ev=>{
  ev.preventDefault();if(busy)return
  const er={}
  fields.forEach(f=>{const x=v[f.n],value=typeof x==='string'?x.trim():''
   if(f.req&&!value&&!(f.t==='file'&&x))er[f.n]=f.o?'Please choose an option':'This field is required'
   else if(f.t==='email'&&value&&!/^\S+@\S+\.\S+$/.test(value))er[f.n]='Enter a valid email address'
   else if(f.t==='tel'&&!f.k&&value&&!/^[+\d][\d\s-]{6,}$/.test(value))er[f.n]='Enter a valid phone number'
   else if(f.k==='mobile'&&value&&!/^[6-9]\d{9}$/.test(value))er[f.n]='Enter a valid 10-digit mobile number'
   else if(f.k==='pin'&&value&&!/^[1-9]\d{5}$/.test(value))er[f.n]='Enter a valid 6-digit pincode'
   else if(f.t==='number'&&value&&+value<1)er[f.n]='Enter a quantity of 1 or more'
   else if(f.t==='file'&&x&&!/^(image\/(png|jpe?g)|application\/pdf)$/.test(x.type))er[f.n]='Use a PNG, JPG or PDF file'
   else if(f.t==='file'&&x&&x.size>5e6)er[f.n]='File must be under 5 MB'
   else if(f.t==='password'&&value&&value.length<6)er[f.n]='Password must contain at least 6 characters'
  })
  setE(er);if(Object.keys(er).length)return
  setBusy(true)
  try{
   const result=await onSubmit({...v})
   if(result?.error){setE({form:result.error});return}
   if(result===false)return
   setOk(result?.data||{...v})
  }catch(err){console.error('Form submission failed:',err);setE({form:'Network error. Please check your connection and try again.'})}
  finally{setBusy(false)}
 }
 if(ok)return typeof done==='function'?done(ok):done
 const on=n=>x=>set(n,x.target.value)
 return <form className="form" onSubmit={go} noValidate>
  {fields.map(f=><div key={f.n} className={'fld'+(f.w?' full':'')}>
   <label htmlFor={f.n}>{f.l}{f.req?' *':''}</label>
   {f.o?<Select id={f.n} value={v[f.n]||''} onChange={x=>set(f.n,x)} options={f.o} label={f.l}/>
   :f.t==='area'?<textarea id={f.n} rows="3" value={v[f.n]||''} onChange={on(f.n)} aria-invalid={!!e[f.n]}/>
   :f.t==='file'?<div className="file"><input className="vh" id={f.n} type="file" accept=".png,.jpg,.jpeg,.pdf" onChange={x=>set(f.n,x.target.files[0])}/><label htmlFor={f.n} className="btn alt sm">Choose file</label><span className="muted">{v[f.n]?.name||'No file chosen'}</span></div>
   :<input id={f.n} type={f.t||'text'} value={v[f.n]||''} onChange={on(f.n)} aria-invalid={!!e[f.n]} aria-describedby={e[f.n]?f.n+'-e':undefined} {...f.p}/>}
   {e[f.n]&&<span id={f.n+'-e'} className="err" role="alert">{e[f.n]}</span>}
  </div>)}
  {e.form&&<p className="err full" role="alert">{e.form}</p>}
  <button className="btn" type="submit" disabled={busy}>{busy?<><span className="spinner" aria-hidden="true"/> Processing…</>:submit}</button>
 </form>
}

const LBL={name:'Name',company:'Company',email:'Email',phone:'Phone',mobile:'Mobile',category:'Category',type:'Product',qty:'Quantity',size:'Size',paper:'Material',handle:'Handle',print:'Printing',city:'City / state',address:'Address',notes:'Notes',msg:'Message'}
// Confirmation with a copy of the details and one-tap send options (shown when contact details are set in config/business.js).
export function Sent({title,kind,data}){
 const rows=Object.entries(data).filter(([k,v])=>v&&k!=='order'&&k!=='file').map(([k,v])=>[LBL[k]||k,String(v)])
 const text=`${kind} - ${biz.name}\n`+rows.map(([k,v])=>`${k}: ${v}`).join('\n')+(data.order?`\n\nItems:\n${data.order}`:'')
 return <div className="ok" role="status"><h2>{title}</h2><p>Thank you{data.name?`, ${String(data.name).split(' ')[0]}`:''}. Here is a copy of your details.</p>
  <dl className="mini wide">{rows.map(([k,v])=><Fragment key={k}><dt>{k}</dt><dd>{v}</dd></Fragment>)}</dl>
  {data.order&&<pre className="ord">{data.order}</pre>}
  <div className="row">{biz.whatsapp&&<a className="btn" target="_blank" rel="noreferrer" href={`https://wa.me/${biz.whatsapp}?text=${encodeURIComponent(text)}`}>Send on WhatsApp</a>}
   {biz.email&&<a className="btn alt" href={`mailto:${biz.email}?subject=${encodeURIComponent(kind)}&body=${encodeURIComponent(text)}`}>Send by email</a>}
   <Link className="btn alt" to="/shop">Continue browsing</Link></div></div>}
