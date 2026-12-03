import { useState } from 'react'
import { usePage, useStore } from '../hooks/store'
import { Form } from '../components/Parts'
import { states } from '../data/products'

const reg = [
 {n:'name',l:'Full name',req:1,p:{autoComplete:'name'}},
 {n:'mobile',l:'Mobile number',t:'tel',k:'mobile',req:1,p:{inputMode:'numeric',maxLength:10,autoComplete:'tel-national'}},
 {n:'email',l:'Email address',t:'email',req:1,p:{autoComplete:'email'}},
 {n:'password',l:'Password (minimum 6 characters)',t:'password',req:1,p:{minLength:6,autoComplete:'new-password'}},
 {n:'pincode',l:'Pincode',k:'pin',req:1,p:{inputMode:'numeric',maxLength:6,autoComplete:'postal-code'}},
 {n:'address',l:'Address',t:'area',req:1,w:1},{n:'state',l:'State',o:states,req:1},{n:'city',l:'City',req:1}
]
export default function Account() {
 usePage('Account')
 const {profile:p,signed,register,login,logout,forget,busy}=useStore()
 const [mode,setMode]=useState('login')
 if(signed&&p) return <div className="wrap sec narrow"><h1>Hello, {(p.name||'Customer').split(' ')[0]}</h1>
  <div className="ok"><h3>Your details</h3><p>{p.name}<br/>{p.mobile} · {p.email}<br/>{p.address}, {p.city}, {p.state} {p.pincode}</p></div>
  <div className="row"><button className="btn" disabled={busy} onClick={logout}>Sign out</button><button className="btn alt" disabled={busy} onClick={forget}>Delete account</button></div>
 </div>
 return <div className={'wrap sec '+(mode==='login'?'auth':'narrow')}>
  {mode==='login'?<><div className="authbox"><h1>Sign in</h1>
   <Form key="l" fields={[{n:'email',l:'Email address',t:'email',req:1,p:{autoComplete:'email'}},{n:'password',l:'Password',t:'password',req:1,p:{autoComplete:'current-password'}}]} submit="Sign in" onSubmit={login} done={null}/>
  </div><p className="div"><span>New to JP Paper &amp; Packaging?</span></p>
   <button className="btn alt full" disabled={busy} onClick={()=>setMode('register')}>Create your account</button></>
  :<><h1>Create account</h1><Form key="r" fields={reg} submit="Create account" onSubmit={register} done={null}/>
   <p>Already have an account? <button className="link" disabled={busy} onClick={()=>setMode('login')}>Sign in</button></p></>}
 </div>
}
