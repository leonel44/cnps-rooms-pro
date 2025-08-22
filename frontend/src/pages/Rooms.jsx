import React from 'react'
import API from '../services/api.js'

export default function Rooms({ user }){
  const [list,setList]=React.useState([])
  const [q,setQ]=React.useState('')
  const [status,setStatus]=React.useState('')
  const [minCap,setMinCap]=React.useState('')
  const [form,setForm]=React.useState({ name:'', capacity:4, location:'', equipment:'TV,Projecteur' })
  const [err,setErr]=React.useState(null)

  const load=()=> API.rooms({ q, status, minCap }).then(setList).catch(e=>setErr(e.message))
  React.useEffect(()=>{ load() },[])

  return (
    <div className="container">
      <div className="card">
        <h3>Salles</h3>
        <div className="grid">
          <input className="input" placeholder="Rechercher (nom, lieu)..." value={q} onChange={e=>setQ(e.target.value)} />
          <select className="input" value={status} onChange={e=>setStatus(e.target.value)}>
            <option value="">Toutes</option>
            <option value="active">Actives</option>
            <option value="inactive">Inactives</option>
          </select>
          <input className="input" type="number" placeholder="Capacité min" value={minCap} onChange={e=>setMinCap(e.target.value)} />
          <button className="btn" onClick={load}>Filtrer</button>
        </div>
        <table className="table" style={{marginTop:12}}>
          <thead><tr><th>#</th><th>Nom</th><th>Lieu</th><th>Capacité</th><th>Équipements</th><th>Statut</th><th></th></tr></thead>
          <tbody>
            {list.map(r=>(
              <tr key={r.id}>
                <td>{r.id}</td><td>{r.name}</td><td>{r.location}</td><td>{r.capacity}</td><td>{r.equipment}</td><td>{r.status}</td>
                <td style={{textAlign:'right'}}>
                  {user?.role==='admin' && (
                    <>
                      <button className="btn" onClick={async()=>{ await API.updateRoom(r.id,{ status: r.status==='active'?'inactive':'active' }); load(); }}>Basculer</button>{' '}
                      <button className="btn danger" onClick={async()=>{ await API.deleteRoom(r.id); load(); }}>Supprimer</button>
                    </>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {err && <p style={{color:"crimson"}}>{err}</p>}
      </div>

      {user?.role==='admin' && (
        <div className="card" style={{marginTop:16}}>
          <h3>Ajouter une salle</h3>
          <div className="grid">
            <input className="input" placeholder="Nom" value={form.name} onChange={e=>setForm({...form,name:e.target.value})} />
            <input className="input" type="number" placeholder="Capacité" value={form.capacity} onChange={e=>setForm({...form,capacity:Number(e.target.value)})} />
            <input className="input" placeholder="Lieu" value={form.location} onChange={e=>setForm({...form,location:e.target.value})} />
            <input className="input" placeholder="Équipements (séparés par ,)" value={form.equipment} onChange={e=>setForm({...form,equipment:e.target.value})} />
            <button className="btn" onClick={async()=>{ await API.addRoom(form); setForm({ name:'', capacity:4, location:'', equipment:'' }); load(); }}>Ajouter</button>
          </div>
        </div>
      )}
    </div>
  )
}
