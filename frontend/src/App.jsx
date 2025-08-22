import React from 'react'
import { Routes, Route, Link, useNavigate } from 'react-router-dom'
import Login from './components/Login.jsx'
import Dashboard from './pages/Dashboard.jsx'
import Rooms from './pages/Rooms.jsx'
import Reservations from './pages/Reservations.jsx'
import Calendar from './pages/Calendar.jsx'
import Users from './pages/Users.jsx'
import API, { setToken } from './services/api.js'

export default function App(){
  const [user,setUser]=React.useState(null)
  const [theme,setTheme]=React.useState(localStorage.getItem('theme') || 'light')
  const nav = useNavigate()

  React.useEffect(()=>{
    document.documentElement.setAttribute('data-theme', theme)
    localStorage.setItem('theme', theme)
  },[theme])

  React.useEffect(()=>{
    const t = localStorage.getItem('token')
    if(t){
      try{
        const payload = JSON.parse(atob(t.split('.')[1]))
        setUser({ id: payload.id, email: payload.email, role: payload.role })
      }catch{}
    }
  },[])

  if(!user) return <div className="backdrop"><Login onLogin={(u)=>setUser(u)} theme={theme} setTheme={setTheme} /></div>

  function logout(){ setToken(null); setUser(null); nav('/') }

  return (
    <div className="backdrop">
      <div className="container">
        <div className="card">
          <header style={{display:'flex',justifyContent:'space-between',alignItems:'center'}}>
            <h2 style={{margin:0}}>🏢 CNPS — Gestion des salles (Pro)</h2>
            <nav>
              <Link to="/">Dashboard</Link>
              <Link to="/calendar">Calendrier</Link>
              <Link to="/rooms">Salles</Link>
              <Link to="/reservations">Réservations</Link>
              {user?.role==='admin' && <Link to="/users">Annuaire</Link>}
              <button className="btn" onClick={()=> setTheme(theme==='dark'?'light':'dark')}>{theme==='dark'?'☀️':'🌙'}</button>
              <button className="btn" onClick={logout}>Déconnexion</button>
            </nav>
          </header>
        </div>

        <div style={{marginTop:16}}>
          <Routes>
            <Route path="/" element={<div className="card"><Dashboard/></div>} />
            <Route path="/calendar" element={<Calendar />} />
            <Route path="/rooms" element={<Rooms user={user} />} />
            <Route path="/reservations" element={<Reservations user={user} />} />
            <Route path="/users" element={<Users />} />
          </Routes>
        </div>
      </div>
    </div>
  )
}
