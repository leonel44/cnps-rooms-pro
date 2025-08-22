import React from 'react'
import API from '../services/api.js'

export default function Reservations({ user }){
  const [list,setList]=React.useState([])
  const [rooms,setRooms]=React.useState([])
  const [form,setForm]=React.useState({ roomId:'', start:'', end:'', purpose:'', recurrence:{ type:'none', count:1 } })
  const [err,setErr]=React.useState(null)

  const load = ()=> API.reservations().then(setList).catch(e=>setErr(e.message))
  React.useEffect(()=>{ load(); API.rooms().then(setRooms) },[])

  return (
    <div className="container">
      <div className="card">
        <h3>Réservations</h3>
        <table className="table">
          <thead><tr><th>#</th><th>Salle</th><th>Début</th><th>Fin</th><th>Objet</th><th>Statut</th><th>Série</th><th></th></tr></thead>
          <tbody>
            {list.map(r=>(
              <tr key={r.id}>
                <td>{r.id}</td>
                <td>{r.Room?.name}</td>
                <td>{new Date(r.start).toLocaleString()}</td>
                <td>{new Date(r.end).toLocaleString()}</td>
                <td>{r.purpose||''}</td>
                <td>{r.status}</td>
                <td>{r.seriesId ? <span className="pill">{r.seriesId}</span> : ''}</td>
                <td style={{textAlign:'right'}}>
                  <button className="btn" onClick={async()=>{ await API.cancelReservation(r.id); load(); }}>Annuler</button>{' '}
                  <button className="btn secondary" onClick={async(e)=>{ e.preventDefault(); const res = await API.ics(r.id); const blob = await res.blob(); const url=URL.createObjectURL(blob); const a=document.createElement('a'); a.href=url; a.download=`reservation-${r.id}.ics`; a.click(); URL.revokeObjectURL(url); }}>iCal</button>{' '}
                  {user?.role==='admin' && r.status==='pending' && (<>
                    <button className="btn" onClick={async()=>{ await API.approve(r.id); load(); }}>Approuver</button>{' '}
                    <button className="btn danger" onClick={async()=>{ await API.decline(r.id); load(); }}>Refuser</button>
                  </>)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <div style={{marginTop:12}}>
          <a className="btn" href="#" onClick={(e)=>{ e.preventDefault(); API.exportCSV().then(res=>res.blob()).then(blob=>{ const url=URL.createObjectURL(blob); const a=document.createElement('a'); a.href=url; a.download='reservations.csv'; a.click(); URL.revokeObjectURL(url); }); }}>Exporter CSV</a>{' '}
          <a className="btn secondary" href="#" onClick={(e)=>{ e.preventDefault(); API.pdf().then(res=>res.blob()).then(blob=>{ const url=URL.createObjectURL(blob); const a=document.createElement('a'); a.href=url; a.download='rapport-cnps.pdf'; a.click(); URL.revokeObjectURL(url); }); }}>Rapport PDF</a>
        </div>
        {err && <p style={{color:"crimson"}}>{err}</p>}
      </div>

      <div className="card" style={{marginTop:16}}>
        <h3>Nouvelle réservation</h3>
        <p style={{marginTop:-6, color:'#666'}}>Règles: Jours ouvrés (lun–ven) • 08:00–18:00 • 30 min à 4 h • Pas de chevauchement • Répétition possible</p>
        <div className="grid">
          <select className="input" value={form.roomId} onChange={e=>setForm({...form,roomId:e.target.value})}>
            <option value="">Choisir une salle</option>
            {rooms.map(r=> <option key={r.id} value={r.id}>{r.name} — {r.location} (cap. {r.capacity})</option>)}
          </select>
          <input className="input" type="datetime-local" value={form.start} onChange={e=>setForm({...form,start:e.target.value})} />
          <input className="input" type="datetime-local" value={form.end} onChange={e=>setForm({...form,end:e.target.value})} />
          <input className="input" placeholder="Objet (facultatif)" value={form.purpose} onChange={e=>setForm({...form,purpose:e.target.value})} />
          <select className="input" value={form.recurrence.type} onChange={e=>setForm({...form,recurrence:{...form.recurrence, type:e.target.value}})}>
            <option value="none">Pas de répétition</option>
            <option value="daily">Quotidien</option>
            <option value="weekly">Hebdomadaire</option>
            <option value="monthly">Mensuel</option>
          </select>
          <input className="input" type="number" min="1" max="50" value={form.recurrence.count} onChange={e=>setForm({...form,recurrence:{...form.recurrence, count:Number(e.target.value)}})} placeholder="Nombre d'occurrences" />
          <button className="btn" onClick={async()=>{
            try{ await API.reserve({ ...form, roomId: Number(form.roomId) }); setForm({ roomId:'', start:'', end:'', purpose:'', recurrence:{ type:'none', count:1 } }); load(); }
            catch(e){ alert(e.message) }
          }}>Réserver</button>
        </div>
      </div>
    </div>
  )
}
