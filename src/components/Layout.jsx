import {useState,useEffect} from 'react'
import {Link,NavLink,useNavigate} from 'react-router-dom'
import {biz} from '../config/business'
import {cats} from '../data/products'
import {useStore} from '../hooks/store'
import {Select} from './Parts'
const P={search:<path d="M20 20l-4-4M11 18a7 7 0 100-14 7 7 0 000 14z"/>,cart:<path d="M3 4h2l2.4 11h10.2L20 7H6.2M9 19.5h.01M17 19.5h.01"/>,user:<path d="M12 12a4 4 0 100-8 4 4 0 000 8zM4 21c0-4 4-6 8-6s8 2 8 6"/>,menu:<path d="M4 6h16M4 12h16M4 18h16"/>,close:<path d="M5 5l14 14M19 5L5 19"/>}
const Ic=({n,s=22})=><svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{P[n]}</svg>
function SearchBar({withCat}){
 const go=useNavigate(),[q,setQ]=useState(''),[c,setC]=useState('')
 const sub=e=>{e.preventDefault();const p=new URLSearchParams();if(q.trim())p.set('q',q.trim());if(c)p.set('cat',c);go('/shop?'+p)}
 return <form className="sbar" role="search" onSubmit={sub}>
  {withCat&&<Select className="cs" label="Search category" value={c} onChange={setC} options={[{v:'',l:'All'},...cats.map(x=>({v:x.id,l:x.name}))]}/>}
  <input aria-label="Search products" placeholder="Search products" value={q} onChange={e=>setQ(e.target.value)}/>
  <button className="go" aria-label="Search"><Ic n="search"/></button></form>}
export function Header(){
 const [open,setOpen]=useState(false),{cart,signed,profile}=useStore()
 const n=cart.reduce((sum,item)=>sum+(Number(item.qty)||0),0),hi=signed&&profile?profile.name.split(' ')[0]:'Sign in',close=()=>setOpen(false)
 useEffect(()=>{if(!open)return;const f=e=>e.key==='Escape'&&close();addEventListener('keydown',f);return()=>removeEventListener('keydown',f)},[open])
 const links=[['/shop','All products'],...cats.map(c=>['/category/'+c.id,c.name]),['/quote','Custom Packaging'],['/about','About'],['/faq','FAQ'],['/contact','Contact']]
 return <><div className="strip">{biz.announcement}</div>
  <header className="hdr"><div className="wrap hrow">
   <button className="icon menu" aria-label="Open menu" aria-expanded={open} onClick={()=>setOpen(true)}><Ic n="menu" s={26}/></button>
   <Link to="/" className="logo"><img src="/brand/logo-horizontal.webp" alt={biz.name} width="170" height="57"/></Link>
   <div className="dsb"><SearchBar withCat/></div>
   <Link className="hb" to="/account" aria-label={'Account, '+hi}><Ic n="user" s={24}/><span className="lbl"><small>Hello, {hi}</small><b>Account</b></span></Link>
   <Link className="hb" to="/cart" aria-label={`Cart, ${n} items`}><span className="cic"><Ic n="cart" s={26}/><em>{n}</em></span><span className="lbl"><b>Cart</b></span></Link></div>
   <div className="wrap mrow"><SearchBar/></div></header>
  <nav className="sub" aria-label="Main"><div className="wrap">{links.map(([t,l])=><NavLink key={t} to={t}>{l}</NavLink>)}</div></nav>
  {open&&<div className="drawer" role="dialog" aria-modal="true" aria-label="Menu"><div className="dpanel">
   <div className="dtop"><Link to="/account" onClick={close}><Ic n="user" s={20}/> Hello, {hi}</Link><button className="icon" aria-label="Close menu" onClick={close}><Ic n="close"/></button></div>
   <h4>Shop by category</h4>{cats.map(c=><Link key={c.id} to={'/category/'+c.id} onClick={close}>{c.name}</Link>)}<Link to="/shop" onClick={close}>All products</Link>
   <h4>Help &amp; company</h4>{[['/quote','Custom Packaging'],['/cart','Cart'],['/account','Account'],['/about','About'],['/faq','FAQ'],['/contact','Contact']].map(([t,l])=><Link key={t} to={t} onClick={close}>{l}</Link>)}</div>
   <div className="scrim" onClick={close}/></div>}</>}
export function Footer(){
 const rows=[['Email',biz.email,'mailto:'],['Phone',biz.phone,'tel:'],['Location',[biz.address,biz.city].filter(Boolean).join(', ')]].filter(r=>r[1])
 return <footer className="ftr"><div className="wrap fgrid">
  <div><img src="/brand/logo-primary.webp" alt={biz.name} width="190" height="127" loading="lazy"/></div>
  <div><h4>Shop</h4>{cats.map(c=><Link key={c.id} to={'/category/'+c.id}>{c.name}</Link>)}<Link to="/shop">All products</Link></div>
  <div><h4>Company</h4><Link to="/about">About</Link><Link to="/quote">Request a quote</Link><Link to="/faq">FAQ</Link><Link to="/contact">Contact</Link></div>
  <div><h4>Contact</h4>{rows.map(([l,v,h])=><p key={l}>{l}: {h?<a href={h+v}>{v}</a>:v}</p>)}{biz.hours&&<p>Hours: {biz.hours}</p>}</div></div>
  <div className="wrap legal"><span>© {new Date().getFullYear()} {biz.name}</span><span><Link to="/privacy">Privacy</Link> · <Link to="/terms">Terms</Link></span></div></footer>}
export function Fab(){
 if(!biz.whatsapp&&!biz.phone)return null
 return <div className="fab">{biz.whatsapp&&<a className="wa" href={`https://wa.me/${biz.whatsapp}`} target="_blank" rel="noreferrer">WhatsApp</a>}{biz.phone&&<a className="call" href={`tel:${biz.phone}`}>Call</a>}</div>}
export const Toast=()=>{const {toast}=useStore();return toast?<div className="toast" role="status">{toast}</div>:null}
