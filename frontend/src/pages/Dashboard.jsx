import React from 'react'
import API from '../services/api.js'

export default function Dashboard(){
  const [stats,setStats]=React.useState(null)
  const [occ,setOcc]=React.useState([])
  const [err,setErr]=React.useState(null)

  React.useEffect(()=>{
    API.stats().then(setStats).catch(e=>setErr(e.message))
    API.occ().then(setOcc).catch(()=>{})
  },[])

  return (
    <div className="container">
      <div className="grid">
        <div className="card"><h3>Utilisateurs</h3><div style={{fontSize:36}}>{stats?.users ?? '-'}</div></div>
        <div className="card"><h3>Salles</h3><div style={{fontSize:36}}>{stats?.rooms ?? '-'}</div></div>
        <div className="card"><h3>Réservations</h3><div style={{fontSize:36}}>{stats?.reservations ?? '-'}</div></div>
        <div className="card"><h3>Approuvées</h3><div style={{fontSize:36}}>{stats?.approved ?? '-'}</div></div>
      </div>
      <div className="card" style={{marginTop:16}}>
        <h3>Taux par salle</h3>
        <div className="grid">
          {occ.map(o => (
            <div key={o.room} className="card" style={{background:'transparent', boxShadow:'none', border:'1px solid rgba(13,110,253,.2)'}}>
              <div style={{fontWeight:700}}>{o.room}</div>
              <div>Total: {o.total} • Approuvées: {o.approved}</div>
            </div>
          ))}
        </div>
      </div>
      {err && <p style={{color:"crimson"}}>{err}</p>}
    </div>
  )
}
