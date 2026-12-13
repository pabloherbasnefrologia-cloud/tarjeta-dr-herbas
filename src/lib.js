import {createClient} from '@supabase/supabase-js';
export const sb=createClient(import.meta.env.VITE_SUPABASE_URL,import.meta.env.VITE_SUPABASE_ANON_KEY);
export const WA='59164029348';
export const DIR='Calle Pedro Blanco No. 1344, esq. Av. Santa Cruz, Edificio Continental, Cochabamba, Bolivia';
export const MAPS='https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(DIR);
export const RECO='Asistir preferentemente 10 minutos antes de la hora de consulta, traer estudios de laboratorio previos, control de presión arterial y carnet de identidad.';
export const HORAS=['09:00','09:30','10:00','10:30','11:00','11:30','12:00','15:00','15:30','16:00','16:30','17:00','17:30','18:00'];
export const waLink=(tel,msg)=>`https://wa.me/${tel}?text=${encodeURIComponent(msg)}`;
export function descargarICS(fecha,hora){
  const d=fecha.replaceAll('-',''),h=hora.replace(':','');
  const [hh,mm]=hora.split(':').map(Number),f=hh*60+mm+30,fin=String(Math.floor(f/60)).padStart(2,'0')+String(f%60).padStart(2,'0');
  const al=t=>`BEGIN:VALARM\r\nACTION:DISPLAY\r\nDESCRIPTION:Cita con Dr. Pablo Herbas C.\r\nTRIGGER:${t}\r\nEND:VALARM`;
  const ics=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Herbas//ES','BEGIN:VEVENT',`UID:${Date.now()}@herbas`,
  `DTSTART:${d}T${h}00`,`DTEND:${d}T${fin}00`,'SUMMARY:Cita - Dr. Pablo Herbas C. (Nefrología)',`LOCATION:${DIR}`,
  `DESCRIPTION:${RECO}`,al('-P1D'),al('-PT1H'),'END:VEVENT','END:VCALENDAR'].join('\r\n');
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([ics],{type:'text/calendar'}));a.download='cita.ics';a.click();
}
export function csv(rows){if(!rows.length)return'';const k=Object.keys(rows[0]);
  return [k.join(','),...rows.map(r=>k.map(c=>JSON.stringify(r[c]??'')).join(','))].join('\n');}
export function bajar(nombre,txt,tipo='text/csv'){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([txt],{type:tipo}));a.download=nombre;a.click();}
export const ci='w-full rounded border border-bosque/30 bg-white px-2 py-1 text-bosque outline-none focus:border-oro';
export const cb='rounded-full bg-bosque px-4 py-1.5 text-sm text-oro2 hover:bg-bosque2';
export const cb2='rounded-full border border-bosque px-3 py-1 text-sm text-bosque hover:bg-bosque/10';
