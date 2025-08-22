const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:4002';

let token = localStorage.getItem('token') || null;
export function setToken(t){ token = t; t ? localStorage.setItem('token',t) : localStorage.removeItem('token'); }

async function request(path, opts={}){
  const headers = { 'Content-Type':'application/json', ...(opts.headers||{}) };
  if (token) headers['Authorization'] = `Bearer ${token}`;
  const res = await fetch(API_URL + path, { ...opts, headers });
  if (!res.ok) throw new Error((await res.json()).message || 'Erreur réseau');
  return res.headers.get('content-type')?.includes('application/json') ? res.json() : res.text();
}

const API = {
  login: (email,password)=> request('/api/auth/login',{ method:'POST', body: JSON.stringify({email,password}) }),
  register: (email,password,role='user')=> request('/api/auth/register',{ method:'POST', body: JSON.stringify({email,password,role}) }),
  me: ()=> request('/api/users/me'),
  users: ()=> request('/api/users'),
  updateUser: (id,data)=> request(`/api/users/${id}`,{ method:'PUT', body: JSON.stringify(data) }),
  stats: ()=> request('/api/stats'),
  occ: ()=> request('/api/stats/occupancy'),
  rooms: (params={})=> { const q = new URLSearchParams(params).toString(); return request('/api/rooms' + (q?`?${q}`:'')); },
  addRoom: (r)=> request('/api/rooms',{ method:'POST', body: JSON.stringify(r) }),
  updateRoom: (id,r)=> request(`/api/rooms/${id}`,{ method:'PUT', body: JSON.stringify(r) }),
  deleteRoom: (id)=> request(`/api/rooms/${id}`,{ method:'DELETE' }),
  reservations: (params={})=> { const q = new URLSearchParams(params).toString(); return request('/api/reservations' + (q?`?${q}`:'')); },
  reserve: (r)=> request('/api/reservations',{ method:'POST', body: JSON.stringify(r) }),
  cancelReservation: (id)=> request(`/api/reservations/${id}`,{ method:'DELETE' }),
  cancelSeries: (seriesId)=> request(`/api/reservations/series/${seriesId}/cancel`,{ method:'POST' }),
  approve: (id)=> request(`/api/reservations/${id}/approve`,{ method:'POST' }),
  decline: (id)=> request(`/api/reservations/${id}/decline`,{ method:'POST' }),
  exportCSV: ()=> fetch(API_URL + '/api/export/reservations.csv', { headers: token ? { Authorization: `Bearer ${token}` } : {} }),
  ics: (id)=> fetch(API_URL + `/api/export/reservation/${id}.ics`, { headers: token ? { Authorization: `Bearer ${token}` } : {} }),
  pdf: ()=> fetch(API_URL + '/api/export/report.pdf', { headers: token ? { Authorization: `Bearer ${token}` } : {} }),
}
export default API;
export { API_URL };
