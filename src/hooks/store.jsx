import { products } from '../data/products'
import { createContext, useContext, useEffect, useMemo, useState, useRef } from 'react'
import { onAuthStateChanged, createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut, deleteUser } from 'firebase/auth'
import { doc, getDoc, setDoc, addDoc, collection, serverTimestamp, deleteDoc } from 'firebase/firestore'
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage'
import { auth, db, storage } from '../config/firebase'

const C = createContext()
const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d } catch { return d } }
const put = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)) } catch {} }

export function Store({ children }) {
  const [cart, setCart] = useState(() => load('jp_cart', []).filter(i => products.some(p => p.id === i.id)))
  const [profile, setProfile] = useState(null)
  const [user, setUser] = useState(null)
  const [authReady, setAuthReady] = useState(false)
  const [recent, setRecent] = useState(() => load('jp_recent', []))
  const [toast, setToast] = useState('')
  const [busy, setBusy] = useState(false)
  const lastAddAt = useRef(0)

  useEffect(() => put('jp_cart', cart), [cart])
  useEffect(() => put('jp_recent', recent), [recent])
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async current => {
      setUser(current)
      if (!current) { setProfile(null); setAuthReady(true); return }
      try {
        const snap = await getDoc(doc(db, 'users', current.uid))
        setProfile(snap.exists() ? snap.data() : { email: current.email })
      } catch (e) { console.error(e); setProfile({ email: current.email }) }
      setAuthReady(true)
    })
    return unsub
  }, [])

  const note = message => { setToast(message); window.clearTimeout(note.timer); note.timer = window.setTimeout(() => setToast(''), 3200) }
  const add = (id, qty, opts = {}) => {
    const key = id + JSON.stringify(opts)
    setCart(c => c.some(i => i.key === key) ? c.map(i => i.key === key ? { ...i, qty: i.qty + qty } : i) : [...c, { key, id, qty, opts }])
    note('Added to cart')
  }
  const setQty = (key, q) => setCart(c => c.map(i => i.key === key ? { ...i, qty: Math.max(1, Number(q) || 1) } : i))
  const remove = key => setCart(c => c.filter(i => i.key !== key))
  const view = id => setRecent(r => [id, ...r.filter(x => x !== id)].slice(0, 8))

  const register = async data => {
    setBusy(true)
    try {
      const cred = await createUserWithEmailAndPassword(auth, data.email.trim().toLowerCase(), data.password)
      const safe = { name: data.name, mobile: data.mobile, email: data.email.trim().toLowerCase(), pincode: data.pincode, address: data.address, state: data.state, city: data.city }
      await setDoc(doc(db, 'users', cred.user.uid), { ...safe, createdAt: serverTimestamp() })
      setProfile(safe); note('Account created successfully')
      return true
    } catch (e) { note(authMessage(e)); return false }
    finally { setBusy(false) }
  }
  const login = async data => {
    setBusy(true)
    try {
      await signInWithEmailAndPassword(auth, data.email.trim().toLowerCase(), data.password)
      note('Signed in successfully'); return true
    } catch (e) { note(authMessage(e)); return false }
    finally { setBusy(false) }
  }
  const logout = async () => { await signOut(auth); note('Signed out') }
  const forget = async () => {
    if (!auth.currentUser) return
    try {
      await deleteUser(auth.currentUser)
      note('Authentication account deleted. Contact us to request removal of retained order records.')
    } catch (e) { note(authMessage(e)) }
  }
  const save = async (type, data) => {
    setBusy(true)
    try {
      const payload = { type, ...data, uid: user?.uid || null, status: 'new', createdAt: serverTimestamp() }
      if (data.file instanceof File) {
        const file = data.file
        const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_')
        const path = `enquiries/${user?.uid || 'guest'}/${Date.now()}-${safeName}`
        const fileRef = ref(storage, path)
        await uploadBytes(fileRef, file, { contentType: file.type })
        payload.artworkUrl = await getDownloadURL(fileRef)
        payload.artworkName = file.name
        delete payload.file
      }
      await addDoc(collection(db, 'submissions'), payload)
      note(type === 'order' ? 'Order request submitted successfully' : type === 'quote' ? 'Quote request submitted successfully' : 'Message sent successfully')
      return { data: { ...data, file: undefined } }
    } catch (e) { console.error(e); note(firebaseMessage(e)); return { error: 'We could not submit this right now. Please check your connection and try again.' } }
    finally { setBusy(false) }
  }
  const prefill = profile ? { name: profile.name, email: profile.email, phone: profile.mobile, address: profile.address, city: [profile.city, profile.state].filter(Boolean).join(', ') } : undefined
  const value = useMemo(() => ({ cart, add, setQty, remove, clear: () => setCart([]), toast, note, save, profile, user, signed: !!user, authReady, busy, register, login, logout, forget, prefill, recent, view }), [cart, toast, profile, user, authReady, busy, recent])
  return <C.Provider value={value}>{children}</C.Provider>
}
function authMessage(e) {
  const map = { 'auth/email-already-in-use': 'This email is already registered. Please sign in.', 'auth/invalid-email': 'Please enter a valid email address.', 'auth/weak-password': 'Password must contain at least 6 characters.', 'auth/invalid-credential': 'Email or password is incorrect.', 'auth/user-not-found': 'No account found. Please create an account.', 'auth/network-request-failed': 'Network error. Check your internet connection.', 'auth/too-many-requests': 'Too many attempts. Please wait and try again.' }
  return map[e?.code] || 'Something went wrong. Please try again.'
}
function firebaseMessage(e) { return e?.code === 'storage/unauthorized' ? 'Artwork upload blocked. Check Firebase Storage rules.' : e?.code === 'unavailable' || e?.code === 'auth/network-request-failed' ? 'Network error. Check your internet connection.' : 'Could not connect to Firebase. Check your Firebase setup and try again.' }
export const useStore = () => useContext(C)
export const usePage = t => useEffect(() => { document.title = t ? `${t} | JP Paper & Packaging Industries` : 'JP Paper & Packaging Industries' }, [t])
