import React from 'react'
import API from '../services/api.js'

function startOfMonth(d){ return new Date(d.getFullYear(), d.getMonth(), 1) }
function endOfMonth(d){ return new Date(d.getFullYear(), d.getMonth()+1, 0) }
function padStart(d){ const s = startOfMonth(d); const day = s.getDay() || 7; return new Date(s.getFullYear(), s.getMonth(), s.getDate() - (day-1)) }

export default function Calendar(){
  const [date,setDate]=React.useState(new Date())
  const [rooms,setRooms]=React.useState([])
  const [roomId,setRoomId]=React.useState('')
  const [items,setItems]=React.useState([])

  React.useEffect(()=>{ API.rooms().then(setRooms) },[])
  React.useEffect(()=>{
    const frm = new Date(date.getFullYear(), date.getMonth(), 1);
    const to = new Date(date.getFullYear(), date.getMonth()+1, 0, 23,59,59);
    const params = { frm: frm.toISOString(), to: to.toISOString() };
    API.reservations(params).then(setItems)
  },[date])

  const gridStart = padStart(date)
  const days = Array.from({length:42}).map((_,i)=> new Date(gridStart.getFullYear(), gridStart.getMonth(), gridStart.getDate()+i))

  const filtered = roomId ? items.filter(i=> i.roomId===Number(roomId)) : items

  function dayItems(day){
    return filtered.filter(i=>{
      const d = new Date(i.start)
      return d.getFullYear()===day.getFullYear() && d.getMonth()===day.getMonth() && d.getDate()===day.getDate()
    })
  }

  return (
    <div className="container">
      <div className="card">
        <div className="topbar" style={{justifyContent:'space-between'}}>
          <div className="topbar">
            <button className="btn" onClick={()=>setDate(new Date(date.getFullYear(), date.getMonth()-1, 1))}>◀</button>
            <h3 style={{margin:'0 10px'}}>{date.toLocaleString('fr-FR',{ month:'long', year:'numeric' })}</h3>
            <button className="btn" onClick={()=>setDate(new Date(date.getFullYear(), date.getMonth()+1, 1))}>▶</button>
          </div>
          <select className="input" value={roomId} onChange={e=>setRoomId(e.target.value)}>
            <option value="">Toutes les salles</option>
            {rooms.map(r => <option key={r.id} value={r.id}>{r.name}</option>)}
          </select>
        </div>
        <div className="calendar" style={{marginTop:12}}>
          {["Lun","Mar","Mer","Jeu","Ven","Sam","Dim"].map(h=>(<div key={h} style={{fontWeight:700}}>{h}</div>))}
          {days.map((d,idx)=>(
            <div key={idx} className="cell">
              <div style={{fontSize:12, opacity:.7}}>{d.getDate()}</div>
              {dayItems(d).map(ev=>(
                <span key={ev.id} className="tag">{ev.Room?.name} — {new Date(ev.start).toLocaleTimeString().slice(0,5)} → {new Date(ev.end).toLocaleTimeString().slice(0,5)} ({ev.status})</span>
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
