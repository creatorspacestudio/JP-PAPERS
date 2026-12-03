import {useState,useEffect} from 'react'
import {Link,useParams,useSearchParams,useNavigate} from 'react-router-dom'
import {cats,products,faqs} from '../data/products'
import {biz} from '../config/business'
import {useStore,usePage} from '../hooks/store'
import {Card,Crumbs,Qty,Accordion,Form,Sent,Ph,Img,Price,Select,catName,money,defQty} from '../components/Parts'
const person=[{n:'name',l:'Name',req:1},{n:'company',l:'Company name (optional)'},{n:'email',l:'Email',t:'email',req:1},{n:'phone',l:'Phone',t:'tel',req:1}]
export const CTA=()=><section className="cta wrap"><h2>Need packaging made to your specification?</h2><p>Tell us what you need and request a quotation.</p><Link className="btn" to="/quote">Request a Quote</Link></section>
export function Shop({cat}){
 const [sp,setSp]=useSearchParams(),[fil,setFil]=useState(false)
 const q=(sp.get('q')||'').toLowerCase(),c=cat||sp.get('cat')||'',sort=sp.get('sort')||'featured'
 usePage(cat?catName(cat):'Shop')
 const set=(k,v)=>{const n=new URLSearchParams(sp);v?n.set(k,v):n.delete(k);setSp(n)}
 let list=products.filter(p=>(!c||p.cat===c)&&(!q||(p.name+p.desc+catName(p.cat)+Object.values(p.specs).join(' ')).toLowerCase().includes(q)))
 if(sort==='az')list=[...list].sort((a,b)=>a.name.localeCompare(b.name));if(sort==='newest')list=[...list].reverse()
 const info=cats.find(x=>x.id===cat)
 return <div className="wrap sec"><Crumbs items={[['Home','/'],cat?['Shop','/shop']:null,[info?info.name:'Shop']].filter(Boolean)}/>
  <h1>{info?info.name:'All products'}</h1>{info&&<p className="lead">{info.blurb}</p>}
  <div className="bar2"><input aria-label="Search" placeholder="Search products" value={sp.get('q')||''} onChange={e=>set('q',e.target.value)}/>
   <button className="btn alt fbtn" onClick={()=>setFil(!fil)} aria-expanded={fil}>Filters</button>
   <Select label="Sort" className="sortsel" value={sort} onChange={v=>set('sort',v)} options={[{v:'featured',l:'Sort: Featured'},{v:'newest',l:'Sort: Newest'},{v:'az',l:'Sort: Name A–Z'}]}/></div>
  <div className="shopgrid"><aside className={'fpanel'+(fil?' open':'')}><h3>Category</h3>
   {!cat&&<><label><input type="radio" name="c" checked={!c} onChange={()=>set('cat','')}/> All</label>{cats.map(x=><label key={x.id}><input type="radio" name="c" checked={c===x.id} onChange={()=>set('cat',x.id)}/> {x.name}</label>)}</>}
   {cat&&<Link to="/shop">View all categories</Link>}</aside>
   <div><p className="count">{list.length} product{list.length===1?'':'s'} {q&&<button className="chip" onClick={()=>set('q','')}>“{q}” ✕</button>}{!cat&&c&&<button className="chip" onClick={()=>set('cat','')}>{catName(c)} ✕</button>}</p>
    {list.length?<div className="grid">{list.map(p=><Card key={p.id} p={p}/>)}</div>:<div className="empty"><p>No products match your filters.</p><button className="btn" onClick={()=>setSp({})}>Reset filters</button></div>}</div></div>
  <CTA/></div>}
export const CategoryPage=()=>{const {id}=useParams();return cats.some(c=>c.id===id)?<Shop key={id} cat={id}/>:<NotFound/>}
const useLines=()=>{const {cart}=useStore();const lines=cart.map(i=>({...i,p:products.find(x=>x.id===i.id)})).filter(l=>l.p)
 return {lines,total:lines.reduce((s,l)=>s+l.p.price*l.qty,0)}}
export function Product(){
 const {id}=useParams(),p=products.find(x=>x.id===id),{add,view}=useStore(),go=useNavigate()
 const [qty,setQty]=useState(null),[pr,setPr]=useState('As listed'),[t,setT]=useState(0)
 usePage(p?.name)
 useEffect(()=>{setQty(null);setT(0);if(p)view(p.id)},[id])
 if(!p)return <NotFound/>
 const q=qty??defQty(p),imgs=p.imgs||(p.img?[p.img]:[]),rel=products.filter(x=>x.cat===p.cat&&x.id!==p.id)
 return <div className="wrap sec"><Crumbs items={[['Home','/'],['Shop','/shop'],[catName(p.cat),'/category/'+p.cat],[p.name]]}/>
  <div className="pd"><div><div className="main">{imgs[t]?<img className="pimg" src={imgs[t]} alt={p.name}/>:<Ph cat={p.cat}/>}</div>
   {imgs.length>1&&<div className="thumbs">{imgs.map((s,i)=><button key={s} aria-label={`View image ${i+1}`} aria-pressed={t===i} className={t===i?'on':''} onClick={()=>setT(i)}><img src={s} alt=""/></button>)}</div>}</div>
  <div><small>{catName(p.cat)}</small><h1>{p.name}</h1><Price p={p}/><p>{p.desc}</p>
   <div className="opts"><div className="of"><span className="lb">Printing</span><Select label="Printing" value={pr} onChange={setPr} options={['As listed','Plain','One-side','Two-side','Custom']}/></div>
   <div className="of"><span className="lb">Quantity ({p.unit})</span><Qty v={q} set={setQty}/></div></div>
   <p className="muted">Estimated total: <b>{money(p.price*q)}</b> (indicative)</p>
   <div className="row"><button className="btn" onClick={()=>add(p.id,q,{print:pr})}>Add to cart</button><button className="btn alt" onClick={()=>go('/quote?product='+p.id)}>Request a Quote</button></div>
   <table className="specs"><tbody>{Object.entries(p.specs).map(([k,v])=><tr key={k}><th>{k}</th><td>{v}</td></tr>)}</tbody></table></div></div>
  {rel.length>0&&<><h2>Related products</h2><div className="grid">{rel.map(x=><Card key={x.id} p={x}/>)}</div></>}
  <h2>Questions</h2><Accordion items={faqs.slice(0,4)}/></div>}
export function Cart(){usePage('Cart');const {setQty,remove}=useStore(),{lines,total}=useLines()
 return <div className="wrap sec"><h1>Your cart</h1>{!lines.length?<div className="empty"><p>Your cart is empty.</p><Link className="btn" to="/shop">Continue shopping</Link></div>:<>
  {lines.map(({key,qty,opts,p})=><div className="line" key={key}><Img p={p}/><div><Link to={'/product/'+p.id}><b>{p.name}</b></Link><p className="muted">{money(p.price)} / {p.unit} · Printing: {opts.print}</p><p className="muted">Line total: <b>{money(p.price*qty)}</b></p></div>
   <Qty v={qty} set={q=>setQty(key,q)}/><button className="link" onClick={()=>remove(key)}>Remove</button></div>)}
  <p className="total">Indicative subtotal: <b>{money(total)}</b></p><p className="muted">Prices are indicative. Final pricing, delivery and taxes are confirmed in your quotation.</p>
  <div className="row"><Link className="btn alt" to="/shop">Continue shopping</Link><Link className="btn" to="/checkout">Proceed to checkout</Link></div></>}</div>}
const qf=[...person,{n:'category',l:'Product category',o:cats.map(c=>c.name),req:1},{n:'type',l:'Product type',req:1},{n:'qty',l:'Approximate quantity',t:'number',req:1},{n:'size',l:'Size / dimensions'},{n:'paper',l:'Paper / material preference'},{n:'handle',l:'Handle type',o:['Flat paper','Twisted paper','Rope','Die-cut','None']},{n:'print',l:'Printing requirement',o:['Plain','One-side','Two-side','Custom'],req:1},{n:'city',l:'Delivery city / state',req:1},{n:'file',l:'Artwork (optional, PNG/JPG/PDF up to 5 MB)',t:'file',w:1},{n:'notes',l:'Additional notes',t:'area',w:1}]
export function Quote(){usePage('Request a Quote');const {save,prefill}=useStore(),[sp]=useSearchParams(),pp=products.find(x=>x.id===sp.get('product'))
 const init={...prefill,...(pp?{category:catName(pp.cat),type:pp.name}:{})}
 return <div className="wrap sec narrow"><h1>Request a quote</h1><p className="lead">Share your requirements for custom paper packaging.</p>
  <Form key={pp?.id||'q'} init={init} fields={qf} submit="Submit quote request" onSubmit={async d=>{const r=await save('quote',d);return r?.error?{error:r.error}:r}} done={d=><Sent title="Thank you for your request" kind="Quote request" data={d}/>}/></div>}
export function Checkout(){usePage('Checkout');const {save,clear,prefill}=useStore(),{lines,total}=useLines(),[placed,setPlaced]=useState(null)
 const f=[...person,{n:'address',l:'Delivery address',req:1,w:1},{n:'city',l:'City / state',req:1},{n:'notes',l:'Notes',t:'area',w:1}]
 const place=async d=>{const order=lines.map(l=>`${l.p.name} x ${l.qty} ${l.p.unit} (${money(l.p.price*l.qty)})`).join('\n')+`\nIndicative subtotal: ${money(total)}`
  const data={...d,order};const result=await save('order',data);if(result?.error)return {error:result.error};setPlaced(data);clear();return result}
 if(placed)return <div className="wrap sec narrow"><Sent title="Thank you for your order request" kind="Order request" data={placed}/></div>
 if(!lines.length)return <div className="wrap sec"><div className="empty"><p>Your cart is empty.</p><Link className="btn" to="/shop">Browse products</Link></div></div>
 return <div className="wrap sec narrow"><h1>Checkout</h1><div className="sum"><h3>Order summary</h3>{lines.map(l=><p key={l.key}>{l.p.name} × {l.qty} {l.p.unit} <span className="muted">{money(l.p.price*l.qty)}</span></p>)}<p><b>Indicative subtotal: {money(total)}</b></p></div>
  <p className="muted">No payment is taken here. Prices are indicative; the final quotation is provided after review.</p>
  <Form init={prefill} fields={f} submit="Place order request" onSubmit={place} done={null}/></div>}
export function Contact(){usePage('Contact');const {save,prefill}=useStore()
 const items=[['Email',biz.email,'mailto:'],['Phone',biz.phone,'tel:'],['WhatsApp',biz.whatsapp,'https://wa.me/'],['Location',[biz.address,biz.city].filter(Boolean).join(', ')],['Hours',biz.hours]].filter(x=>x[1])
 return <div className="wrap sec narrow"><h1>Contact us</h1><ul className="clist">{items.map(([l,v,h])=><li key={l}><b>{l}:</b> {h?<a href={h+v}>{v}</a>:v}</li>)}</ul>
  <Form init={prefill} fields={[...person.filter(x=>x.n!=='company'),{n:'msg',l:'Message',t:'area',req:1,w:1}]} submit="Send message" onSubmit={async d=>{const r=await save('contact',d);return r?.error?{error:r.error}:r}} done={d=><Sent title="Thank you for your message" kind="Contact message" data={d}/>}/></div>}
export const About=()=>{usePage('About');return <div className="wrap sec narrow"><h1>About us</h1><p className="lead">{biz.name}, {biz.city}. {biz.tagline}</p>
 <p>We supply paper packaging for retail, gifting and food businesses: kraft paper carry bags, printed carry bags, gift bags and grocery bags in plain and printed finishes.</p>
 <h2>What we offer</h2><ul className="cols">{cats.map(c=><li key={c.id}><b>{c.name}</b>{c.blurb} <Link to={'/category/'+c.id}>Browse</Link></li>)}</ul>
 <h2>How to order</h2><ol className="steps"><li>Choose a product</li><li>Tell us size, material and print</li><li>Receive your quotation</li></ol><CTA/></div>}
export const Faq=()=>{usePage('FAQ');return <div className="wrap sec narrow"><h1>Frequently asked questions</h1><Accordion items={faqs}/><CTA/></div>}
export const Legal=({k})=>{const p=k==='p';usePage(p?'Privacy Policy':'Terms of Use')
 return <div className="wrap sec narrow legalp"><h1>{p?'Privacy Policy':'Terms of Use'}</h1>
 {p?<><h3>Information we collect</h3><p>When you create an account, request a quote, place an order request or contact us, we collect the details you enter, such as your name, mobile number, email, address and order details.</p><h3>How we use it</h3><p>We use these details only to respond to your enquiry, prepare quotations and fulfil orders.</p><h3>Your choices</h3><p>You can remove your account details at any time from the Account page, or contact us to ask about the information we hold.</p></>
 :<><h3>Products and prices</h3><p>Product details and prices shown on this site are indicative. The final price, quantity, specification and delivery terms are confirmed in a written quotation.</p><h3>Orders</h3><p>An order request is not a confirmed order until we confirm it with you. Custom and printed products are made to the specification you approve.</p><h3>Changes</h3><p>We may update products, prices and these terms from time to time.</p></>}</div>}
export const NotFound=()=>{usePage('Page not found');return <div className="wrap sec empty"><h1>Page not found</h1><p>The page you are looking for does not exist.</p><Link className="btn" to="/">Back to home</Link></div>}
