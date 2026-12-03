import {useState,useEffect} from 'react'
import {Link} from 'react-router-dom'
import {cats,products,faqs} from '../data/products'
import {usePage,useStore} from '../hooks/store'
import {Card,Row,Img,money,Accordion} from '../components/Parts'
import {CTA} from './pages'
const slides=[
 {h:'Custom kraft paper bags',t:'Plain and printed kraft bags in the sizes you need.',to:'/category/kraft',bg:'#1d4a2c',ids:['brown-kraft-carry-bag-12x10x4','white-kraft-paper-bag-10x8x4','100-gsm-brown-paper-bag']},
 {h:'Carry, gift and shopping bags',t:'Printed carry bags and gift bags for retail and gifting.',to:'/category/shopping',bg:'#7a5a2e',ids:['8x6x3-printed-carry-bags','wine-gift-bag','brown-kraft-carry-bag-12x10x4']},
 {h:'Grocery and food packaging',t:'Paper grocery bags in plain and printed kraft.',to:'/category/food',bg:'#4f5f33',ids:['6x10-brown-kraft-grocery-bag','10x6x4-printed-kraft-grocery-bag','70-gsm-brown-kraft-paper-bag']}]
function Hero(){
 const [i,setI]=useState(0),[pause,setP]=useState(false),s=slides[i],n=slides.length
 useEffect(()=>{if(pause||matchMedia('(prefers-reduced-motion: reduce)').matches)return;const t=setInterval(()=>setI(x=>(x+1)%n),6000);return()=>clearInterval(t)},[pause,n])
 const items=s.ids.map(id=>products.find(p=>p.id===id)).filter(Boolean)
 return <section className="hero2" style={{background:s.bg}} onMouseEnter={()=>setP(true)} onMouseLeave={()=>setP(false)} aria-roledescription="carousel" aria-label="Featured products">
  <div className="wrap hcont"><div><p className="eyebrow">JP Paper &amp; Packaging Industries</p><h1>{s.h}</h1><p>{s.t}</p>
   <div className="row"><Link className="btn light" to={s.to}>Explore Products</Link><Link className="btn ghost" to="/quote">Request a Quote</Link></div></div>
   <div className="hgrid">{items.map(p=><Link key={p.id} to={'/product/'+p.id} className="ht"><Img p={p}/><span>{p.name}</span><b>{money(p.price)} / {p.unit}</b></Link>)}</div></div>
  <button className="hnav l" aria-label="Previous slide" onClick={()=>setI((i+n-1)%n)}>‹</button><button className="hnav r" aria-label="Next slide" onClick={()=>setI((i+1)%n)}>›</button>
  <div className="dots">{slides.map((_,k)=><button key={k} aria-label={`Slide ${k+1}`} aria-current={k===i} className={k===i?'on':''} onClick={()=>setI(k)}/>)}</div></section>}
export default function Home(){usePage('');const {recent,signed}=useStore()
 const rec=recent.map(id=>products.find(p=>p.id===id)).filter(Boolean)
 return <>
 <Hero/>
 <section className="wrap boxes">{cats.map(c=><div className="box" key={c.id}><h2>{c.name}</h2>
  <div className="mg">{products.filter(p=>p.cat===c.id).slice(0,4).map(p=><Link key={p.id} to={'/product/'+p.id}><Img p={p}/><span>{p.name}</span></Link>)}</div>
  <Link to={'/category/'+c.id}>See all →</Link></div>)}
  <div className="box"><h2>Need it custom?</h2><p>Tell us the size, material, handle and print. We will respond with a quotation.</p><Link className="btn" to="/quote">Request a Quote</Link>
   {!signed&&<><p className="muted">Create an account to prefill your details.</p><Link className="btn alt" to="/account">Sign in / Create account</Link></>}</div></section>
 <Row title="Featured products" to="/shop">{products.map(p=><Card key={p.id} p={p}/>)}</Row>
 {rec.length>0&&<Row title="Recently viewed">{rec.map(p=><Card key={p.id} p={p}/>)}</Row>}
 {cats.map(c=><Row key={c.id} title={c.name} to={'/category/'+c.id}>{products.filter(p=>p.cat===c.id).map(p=><Card key={p.id} p={p}/>)}</Row>)}
 <section className="band"><div className="wrap sec"><h2>Why choose paper packaging</h2><ul className="cols"><li><b>Renewable material</b>Paper is made from a renewable resource.</li><li><b>Recyclable</b>Plain paper packaging can generally be recycled where facilities exist.</li><li><b>Brandable</b>Paper takes print well, so your brand travels with every order.</li></ul></div></section>
 <section className="wrap sec"><h2>How customization works</h2><ol className="steps"><li>Choose a product</li><li>Select size, material and print</li><li>Request a quote</li></ol><p className="uses"><span>Retail</span><span>Food service</span><span>Gifting</span><span>Events</span></p></section>
 <section className="wrap sec two"><div><h2>About JP Paper &amp; Packaging Industries</h2><p>We supply kraft paper bags, shopping bags and food packaging, with customization to suit your business.</p><Link to="/about">Read more →</Link></div>
  <div><h2>Common questions</h2><Accordion items={faqs.slice(0,3)}/><Link to="/faq">All FAQs →</Link></div></section>
 <CTA/></>}
