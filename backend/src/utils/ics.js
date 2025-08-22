export function buildICS({ uid, title, start, end, location, description }){
  function fmt(dt){
    const pad=(n)=> String(n).padStart(2,'0');
    return dt.getUTCFullYear()
      + pad(dt.getUTCMonth()+1)
      + pad(dt.getUTCDate()) + 'T'
      + pad(dt.getUTCHours())
      + pad(dt.getUTCMinutes())
      + pad(dt.getUTCSeconds()) + 'Z';
  }
  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//CNPS Rooms//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    `UID:${uid}`,
    `DTSTAMP:${fmt(new Date())}`,
    `DTSTART:${fmt(start)}`,
    `DTEND:${fmt(end)}`,
    `SUMMARY:${title}`,
    `LOCATION:${location || ''}`,
    `DESCRIPTION:${(description||'').replace(/\n/g,'\\n')}`,
    "END:VEVENT",
    "END:VCALENDAR"
  ].join("\r\n");
}
