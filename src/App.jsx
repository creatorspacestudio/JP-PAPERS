import { Component, useState, useEffect } from 'react'
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom'
import Loader from './components/Loader'
import { Header, Footer, Toast, Fab } from './components/Layout'
import Home from './pages/Home'
import Account from './pages/Account'
import { Shop, CategoryPage, Product, Cart, Quote, Checkout, Contact, About, Faq, Legal, NotFound } from './pages/pages'
import { Store } from './hooks/store'

class AppErrorBoundary extends Component {
  constructor(props) { super(props); this.state = { failed: false } }
  static getDerivedStateFromError() { return { failed: true } }
  componentDidCatch(error) { console.error('JP Papers page error:', error) }
  render() {
    if (this.state.failed) return <div className="wrap sec empty"><h1>Something went wrong</h1><p>The page could not be displayed. Please try again.</p><button className="btn" onClick={() => window.location.assign('/')}>Return to home</button></div>
    return this.props.children
  }
}
const Top = () => {
  const { pathname, search } = useLocation()
  useEffect(() => { window.scrollTo(0, 0) }, [pathname, search])
  return null
}
export default function App() {
  const [load, setLoad] = useState(() => !!(window.__jp && window.__jp.show))
  const done = () => { try { localStorage.setItem('jp_seen', String(Date.now())) } catch {} setLoad(false) }
  return <Store><BrowserRouter>
    {load && <Loader onDone={done} />}
    <Top/><Header/>
    <main><AppErrorBoundary><Routes>
      <Route path="/" element={<Home/>}/><Route path="/shop" element={<Shop/>}/><Route path="/category/:id" element={<CategoryPage/>}/><Route path="/product/:id" element={<Product/>}/>
      <Route path="/cart" element={<Cart/>}/><Route path="/quote" element={<Quote/>}/><Route path="/checkout" element={<Checkout/>}/><Route path="/contact" element={<Contact/>}/><Route path="/about" element={<About/>}/><Route path="/faq" element={<Faq/>}/>
      <Route path="/account" element={<Account/>}/><Route path="/privacy" element={<Legal k="p"/>}/><Route path="/terms" element={<Legal k="t"/>}/><Route path="*" element={<NotFound/>}/>
    </Routes></AppErrorBoundary></main>
    <Footer/><Fab/><Toast/>
  </BrowserRouter></Store>
}
