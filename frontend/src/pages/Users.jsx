import React from 'react'
import API from '../services/api.js'

export default function Users(){
  const [list,setList]=React.useState([])
  const [err,setErr]=React.useState(null)

  React.useEffect(()=>{ API.users().then(setList).catch(e=>setErr(e.message)) },[])

  return (
    <div className="container">
      <div className="card">
        <h3>Annuaire interne</h3>
        <table className="table">
          <thead><tr><th>#</th><th>Email</th><th>Département</th><th>Téléphone</th></tr></thead>
          <tbody>
            {list.map(u=>(
              <tr key={u.id}>
                <td>{u.id}</td><td>{u.email}</td><td>{u.department||''}</td><td>{u.phone||''}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {err && <p style={{color:"crimson"}}>{err}</p>}
      </div>
    </div>
  )
}
