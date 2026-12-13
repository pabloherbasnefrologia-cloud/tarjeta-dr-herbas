import {useEffect,useState} from 'react';
import Expediente from './Expediente';import {Logo,Icono,IconoRed} from './icons';
import {sb,WA,MAPS,DIR,HORAS,RECO,waLink,descargarICS,csv,bajar} from './lib';
const oro='text-oro',btn='rounded-full border border-oro px-5 py-2 text-oro hover:bg-oro hover:text-bosque transition';
const inp='w-full rounded-md border border-oro/40 bg-bosque px-3 py-2 text-marfil outline-none focus:border-oro';
const hoy=()=>new Date().toISOString().slice(0,10);

function Card({cfg,onCita,onAviso}){
  const red=k=>cfg[k]?window.open(cfg[k],'_blank'):onAviso('Próximamente disponible');
  return(<div className="mx-auto max-w-md space-y-4 p-4">
    <section className="rounded-lg border border-oro/40 bg-bosque2 p-6 text-center">
      <Logo className="mx-auto h-16 w-28 text-oro"/>
      <h1 className="mt-2 font-serif text-3xl font-semibold text-oro2">DR. PABLO HERBAS C.</h1>
      <p className="mt-1 border-t border-oro/60 pt-2 font-serif text-sm tracking-wide text-oro2">ESPECIALISTA EN NEFROLOGÍA<br/>E HIPERTENSIÓN ARTERIAL</p>
      <a href={MAPS} target="_blank" rel="noreferrer" className="mt-5 block font-serif text-lg text-marfil">📍 Calle Pedro Blanco No. 1344,<br/>esq. Av. Santa Cruz, Edificio “Continental”,<br/>Piso 6, Consultorio 6“A”</a>
      <button onClick={onCita} className="mt-3 font-serif text-xl text-marfil">📞 (+591) 64029348</button>
      <div className="mt-3 flex justify-center gap-3">{['facebook','instagram','tiktok'].map(k=>
        <button key={k} aria-label={k} onClick={()=>red(k)} className="flex h-9 w-9 items-center justify-center rounded-full bg-oro text-bosque"><IconoRed k={k}/></button>)}</div>
      <button onClick={onCita} className={btn+' mt-5'}>Agendar cita</button>
    </section>
    <section className="rounded-lg border border-oro/40 bg-bosque2 p-6 text-center">
      <h2 className="font-serif text-2xl tracking-[0.35em] text-oro2">NEFROLOGÍA</h2>
      <p className="font-serif italic text-oro2">Prevención, diagnóstico y tratamiento de enfermedades renales</p>
      <ul className="mt-4 grid grid-cols-2 gap-3 text-sm">{['Enfermedad Renal Crónica','Hipertensión Arterial','Litiasis Renal','Enfermedad Renal Diabética','Proteinuria y alteraciones urinarias','Otras patologías renales'].map((t,i)=>
        <li key={t} className="rounded border border-oro/30 p-3 font-serif text-base text-oro2"><Icono i={i} className="mx-auto mb-1 h-8 w-8"/>{t}</li>)}</ul>
      <p className="mt-5 font-serif tracking-[0.3em] text-oro2">CUIDADO RENAL INTEGRAL</p>
    </section></div>);
}

function Reserva({onClose}){
  const [f,setF]=useState({tipo:'Primera Consulta',fecha:'',hora:'',nombre:'',edad:'',cedula:'',tel:''});
  const [ocup,setOcup]=useState([]);const [ok,setOk]=useState(null);const [err,setErr]=useState('');
  const set=k=>e=>setF({...f,[k]:e.target.value});
  useEffect(()=>{if(f.fecha)sb.rpc('horas_ocupadas',{f:f.fecha}).then(({data})=>setOcup(data||[]))},[f.fecha]);
  async function enviar(e){e.preventDefault();setErr('');
    const {error}=await sb.rpc('crear_cita',{p_tipo:f.tipo,p_fecha:f.fecha,p_hora:f.hora,p_nombre:f.tipo==='Reconsulta'?f.nombre:f.nombre,p_edad:+f.edad||null,p_cedula:f.cedula,p_tel:f.tel});
    if(error)return setErr(error.message.includes('slot')?'Ese horario acaba de ser reservado. Elige otro.':'No se pudo agendar: '+error.message);
    setOk(f);}
  if(ok){const msg=`Hola Dr. Herbas, soy ${ok.nombre}, ${ok.edad} años. Solicito ${ok.tipo} el ${ok.fecha} a las ${ok.hora}.`;
    return(<Modal onClose={onClose}><h3 className="font-serif text-2xl text-oro2">Cita registrada como pendiente</h3>
      <p className="my-3 text-sm">{ok.fecha} · {ok.hora}. {RECO}</p>
      <button className={btn+' w-full'} onClick={()=>descargarICS(ok.fecha,ok.hora)}>Agregar recordatorio a mi calendario</button>
      <a className={btn+' mt-3 block text-center'} href={waLink(WA,msg)} target="_blank" rel="noreferrer">Enviar por WhatsApp</a></Modal>);}
  return(<Modal onClose={onClose}><form onSubmit={enviar} className="space-y-3">
    <h3 className="font-serif text-2xl text-oro2">Agendar cita</h3>
    <div className="grid grid-cols-2 gap-2">{['Primera Consulta','Reconsulta'].map(t=>
      <button type="button" key={t} onClick={()=>setF({...f,tipo:t})} className={`rounded-md border border-oro py-2 ${f.tipo===t?'bg-oro text-bosque':'text-oro'}`}>{t}</button>)}</div>
    {f.tipo==='Reconsulta'&&<p className="text-xs text-oro2">Ingresa tu cédula para vincular la cita a tu expediente.</p>}
    <input required className={inp} placeholder="Cédula de identidad" value={f.cedula} onChange={set('cedula')}/>
    <input required className={inp} placeholder="Nombre completo" value={f.nombre} onChange={set('nombre')}/>
    <div className="grid grid-cols-2 gap-2"><input required type="number" min="0" className={inp} placeholder="Edad" value={f.edad} onChange={set('edad')}/>
      <input required type="tel" className={inp} placeholder="Celular" value={f.tel} onChange={set('tel')}/></div>
    <input required type="date" min={hoy()} className={inp} value={f.fecha} onChange={e=>setF({...f,fecha:e.target.value,hora:''})}/>
    {f.fecha&&<div className="grid grid-cols-4 gap-2">{HORAS.map(h=>{const x=ocup.includes(h);return(
      <button type="button" disabled={x} key={h} onClick={()=>setF({...f,hora:h})}
        className={`rounded border py-1 text-sm ${x?'border-white/10 text-white/30 line-through':f.hora===h?'border-oro bg-oro text-bosque':'border-oro/50 text-oro'}`}>{h}</button>)})}</div>}
    {err&&<p className="text-sm text-red-300">{err}</p>}
    <button disabled={!f.hora} className={btn+' w-full disabled:opacity-40'}>Confirmar solicitud</button></form></Modal>);
}
const Modal=({children,onClose})=><div className="fixed inset-0 z-20 flex items-end justify-center bg-black/70 sm:items-center">
  <div className="max-h-[92vh] w-full max-w-md overflow-auto rounded-t-2xl border border-oro/50 bg-bosque2 p-5 sm:rounded-2xl">
  <button onClick={onClose} className="float-right text-oro" aria-label="Cerrar">✕</button>{children}</div></div>;

function Admin({cfg,recargar}){
  const [sesion,setSesion]=useState(null);const [em,setEm]=useState('');const [pw,setPw]=useState('');const [e,setE]=useState('');
  const [fecha,setFecha]=useState(hoy());const [estado,setEstado]=useState('Pendiente');const [citas,setCitas]=useState([]);const [c,setC]=useState(cfg);const [exp,setExp]=useState(null);const [q,setQ]=useState('');const [res,setRes]=useState([]);
  useEffect(()=>{if(q.length<2)return setRes([]);sb.from('pacientes').select('*').or(`nombre.ilike.%${q}%,cedula.ilike.%${q}%`).limit(8).then(({data})=>setRes(data||[]))},[q]);
  useEffect(()=>{sb.auth.getSession().then(({data})=>setSesion(data.session));sb.auth.onAuthStateChange((_,s)=>setSesion(s))},[]);
  const cargar=async()=>{const {data}=await sb.from('citas').select('*,pacientes(nombre,cedula,telefono,edad)').eq('fecha',fecha).eq('estado',estado).order('hora');setCitas(data||[])};
  useEffect(()=>{if(sesion)cargar()},[sesion,fecha,estado]);useEffect(()=>setC(cfg),[cfg]);
  const login=async ev=>{ev.preventDefault();const {error}=await sb.auth.signInWithPassword({email:em,password:pw});if(error)setE('Correo o contraseña incorrectos')};
  const cambiar=async(id,est)=>{await sb.from('citas').update({estado:est}).eq('id',id);cargar()};
  const guardar=async()=>{await sb.from('configuracion').upsert(Object.entries(c).map(([clave,valor])=>({clave,valor})));recargar();alert('Configuración guardada')};
  async function respaldo(){const t=['pacientes','citas','historias_clinicas','evoluciones','ordenes_laboratorio','recetas'];const o={};
    for(const x of t)o[x]=(await sb.from(x).select('*')).data||[];bajar(`respaldo_${hoy()}.json`,JSON.stringify(o,null,1),'application/json');}
  async function excel(){const {data}=await sb.from('citas').select('fecha,hora,tipo,estado,precio,pacientes(nombre,cedula)').gte('fecha',fecha.slice(0,7)+'-01').lte('fecha',fecha.slice(0,7)+'-31');
    bajar(`reporte_${fecha.slice(0,7)}.csv`,csv((data||[]).map(({pacientes:p,...r})=>({...r,...p}))));}
  if(!sesion)return(<form onSubmit={login} className="mx-auto max-w-sm space-y-3 p-6"><h2 className="font-serif text-2xl text-oro2">Acceso del médico</h2>
    <input className={inp} type="email" placeholder="Correo" value={em} onChange={x=>setEm(x.target.value)}/>
    <input className={inp} type="password" placeholder="Contraseña" value={pw} onChange={x=>setPw(x.target.value)}/>
    {e&&<p className="text-sm text-red-300">{e}</p>}<button className={btn+' w-full'}>Ingresar</button></form>);
  if(exp)return <Expediente p={exp} onBack={()=>setExp(null)}/>;
  const ing=citas.filter(x=>['Atendida','Confirmada'].includes(x.estado)).reduce((s,x)=>s+Number(x.precio),0);
  return(<div className="mx-auto max-w-3xl space-y-5 p-4">
    <div className="flex flex-wrap items-center gap-2"><h2 className="font-serif text-2xl text-oro2">Agenda</h2>
      <input type="date" className={inp+' !w-auto'} value={fecha} onChange={x=>setFecha(x.target.value)}/>
      <select className={inp+' !w-auto'} value={estado} onChange={x=>setEstado(x.target.value)}>{['Pendiente','Confirmada','Atendida','Cancelada'].map(s=><option key={s}>{s}</option>)}</select>
      <button className={btn} onClick={()=>sb.auth.signOut()}>Salir</button></div>
    <p className="text-sm text-oro2">{citas.length} citas · Bs {ing}</p>
    <input className={inp} placeholder="Buscar paciente por nombre o cédula" value={q} onChange={x=>setQ(x.target.value)}/>
    {res.map(x=><button key={x.id} onClick={()=>setExp(x)} className="block w-full rounded border border-oro/30 p-2 text-left">{x.nombre} · CI {x.cedula}</button>)}
    {citas.map(x=>{const p=x.pacientes;const msg=`Estimado/a ${p.nombre}, su cita (${x.tipo}) está confirmada para el ${x.fecha} a las ${x.hora}. Dirección: ${DIR}. ${RECO}`;
      return(<div key={x.id} className="rounded-lg border border-oro/30 bg-bosque2 p-4"><div className="flex justify-between"><b>{x.hora} · {p.nombre}</b>
        <span className="rounded-full bg-oro px-2 text-xs text-bosque">{x.tipo}</span></div>
        <p className="text-sm text-marfil/70">CI {p.cedula} · {p.edad} años · {p.telefono}</p>
        <div className="mt-2 flex flex-wrap gap-2 text-sm">
          <button className={btn} onClick={()=>setExp({...p,id:x.paciente_id,cita_id:x.id})}>Abrir historia clínica</button>
          {x.estado==='Pendiente'&&<button className={btn} onClick={()=>cambiar(x.id,'Confirmada')}>Confirmar cita</button>}
          <a className={btn} target="_blank" rel="noreferrer" href={waLink('591'+p.telefono.replace(/\D/g,'').replace(/^591/,''),msg)}>Enviar recordatorio WhatsApp</a>
          {x.estado!=='Atendida'&&<button className={btn} onClick={()=>cambiar(x.id,'Atendida')}>Atendida</button>}
          {x.estado!=='Cancelada'&&<button className={btn} onClick={()=>cambiar(x.id,'Cancelada')}>Cancelar</button>}</div></div>)})}
    {!citas.length&&<p className="text-marfil/60">No hay citas con estos filtros.</p>}
    <div className="rounded-lg border border-oro/30 bg-bosque2 p-4"><h3 className="mb-2 font-serif text-xl text-oro2">Tarifas y redes</h3>
      <div className="grid gap-2 sm:grid-cols-2">{[['precio_consulta','Precio consulta (Bs)'],['precio_reconsulta','Precio reconsulta (Bs)'],['facebook','URL Facebook'],['instagram','URL Instagram'],['tiktok','URL TikTok']].map(([k,l])=>
        <label key={k} className="text-xs text-oro2">{l}<input className={inp} value={c[k]||''} onChange={x=>setC({...c,[k]:x.target.value})}/></label>)}</div>
      <div className="mt-3 flex flex-wrap gap-2"><button className={btn} onClick={guardar}>Guardar</button><button className={btn} onClick={excel}>Exportar mes (CSV)</button><button className={btn} onClick={respaldo}>Copia de seguridad (JSON)</button></div></div></div>);
}

export default function App(){
  const [cfg,setCfg]=useState({});const [modal,setModal]=useState(false);const [admin,setAdmin]=useState(false);const [aviso,setAviso]=useState('');
  const recargar=()=>sb.from('configuracion').select('*').then(({data})=>setCfg(Object.fromEntries((data||[]).map(r=>[r.clave,r.valor]))));
  useEffect(()=>{recargar()},[]);
  useEffect(()=>{if(aviso){const t=setTimeout(()=>setAviso(''),2200);return()=>clearTimeout(t)}},[aviso]);
  return(<div className="min-h-screen pb-16">
    {admin?<Admin cfg={cfg} recargar={recargar}/>:<Card cfg={cfg} onCita={()=>setModal(true)} onAviso={setAviso}/>}
    {modal&&<Reserva onClose={()=>setModal(false)}/>}
    {aviso&&<div className="fixed bottom-16 left-1/2 -translate-x-1/2 rounded-full bg-oro px-4 py-2 text-bosque">{aviso}</div>}
    <button onClick={()=>setAdmin(!admin)} aria-label="Administración" className="fixed bottom-3 right-3 text-oro/60">{admin?'← Tarjeta':'🔒'}</button></div>);
}
