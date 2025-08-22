import React from 'react'
import API, { setToken } from '../services/api.js'

export default function Login({ onLogin, theme, setTheme }){
  const [email,setEmail]=React.useState('admin@cnps.com')
  const [password,setPassword]=React.useState('Admin1234')
  const [error,setError]=React.useState(null)
  const [loading,setLoading]=React.useState(false)

  async function handleSubmit(e){
    e.preventDefault()
    setError(null); setLoading(true)
    try{
      const res = await API.login(email,password)
      setToken(res.token)
      onLogin(res.user)
    }catch(err){ setError(err.message) }
    finally{ setLoading(false) }
  }

  return (
    <div className="container">
      <div className="card" style={{maxWidth:420, margin:"60px auto"}}>
        <div className="topbar" style={{justifyContent:'space-between'}}>
          <h2>Connexion CNPS</h2>
          <label className="switch">
            <input type="checkbox" onChange={e=>setTheme(e.target.checked?'dark':'light')} />
            <span>🌙</span>
          </label>
        </div>
        <p style={{color:"#666"}}>Admin: <b>admin@cnps.com / Admin1234</b> • Utilisateur: <b>user@cnps.com / User1234</b></p>
        <form onSubmit={handleSubmit}>
          <div>
            <label>Email</label>
            <input className="input" value={email} onChange={e=>setEmail(e.target.value)} />
          </div>
          <div style={{marginTop:8}}>
            <label>Mot de passe</label>
            <input className="input" type="password" value={password} onChange={e=>setPassword(e.target.value)} />
          </div>
          {error && <p style={{color:"crimson"}}>{error}</p>}
          <button className="btn" disabled={loading} style={{marginTop:12}}>{loading? 'Patiente...' : 'Se connecter'}</button>
        </form>
      </div>
    </div>
  )
}
