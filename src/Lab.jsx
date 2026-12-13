import {useEffect,useState} from 'react';import {sb,ci,cb,cb2} from './lib';import {Sec,Paciente} from './Print';
export default function Lab({p,imprimir}){
  const [cat,setCat]=useState([]);const [sel,setSel]=useState([]);const [otros,setOtros]=useState('');const [gest,setGest]=useState(false);
  const [nv,setNv]=useState({nombre:'',categoria:''});const [ords,setOrds]=useState([]);
  const load=async()=>{setCat((await sb.from('catalogo_pruebas').select('*').order('orden').order('id')).data||[]);
    setOrds((await sb.from('ordenes_laboratorio').select('*').eq('paciente_id',p.id).order('fecha',{ascending:false})).data||[])};
  useEffect(()=>{load()},[p.id]);
  const act=cat.filter(x=>x.activo),grupos=[...new Set(act.map(x=>x.categoria))];
  const tog=v=>setSel(s=>s.includes(v)?s.filter(x=>x!==v):[...s,v]);
  const upd=async(id,v)=>{await sb.from('catalogo_pruebas').update(v).eq('id',id);load()};
  const add=async()=>{if(!nv.nombre)return;await sb.from('catalogo_pruebas').insert({nombre:nv.nombre,categoria:nv.categoria||'Otros',orden:cat.length+1});setNv({nombre:'',categoria:''});load()};
  const del=async id=>{if(confirm('¿Quitar del catálogo? Las órdenes anteriores no se modifican.')){await sb.from('catalogo_pruebas').delete().eq('id',id);load()}};
  const hoja=o=><><h2 className="mb-2 text-center font-serif text-xl font-semibold">SOLICITUD DE LABORATORIO</h2><Paciente p={p}/>
    <Sec t="Estudios solicitados">{(o.estudios||[]).map(e=>'☐ '+e).join('\n')+(o.otros?'\n☐ '+o.otros:'')}</Sec></>;
  const guardar=async(imp)=>{if(!sel.length&&!otros)return alert('Marca al menos un estudio');
    const o={paciente_id:p.id,estudios:sel,otros};const {error}=await sb.from('ordenes_laboratorio').insert(o);if(error)return alert(error.message);
    if(imp)imprimir(hoja(o));setSel([]);setOtros('');load()};
  const subir=async(o,f)=>{if(!f)return;const path=`${p.id}/${o.id}-${Date.now()}.pdf`;
    const {error}=await sb.storage.from('resultados_pdf').upload(path,f,{contentType:'application/pdf'});if(error)return alert(error.message);
    await sb.from('ordenes_laboratorio').update({archivos:[...(o.archivos||[]),path]}).eq('id',o.id);load()};
  const ver=async path=>{const {data}=await sb.storage.from('resultados_pdf').createSignedUrl(path,300);if(data)window.open(data.signedUrl,'_blank')};
  return(<div className="space-y-4"><div className="flex items-center justify-between"><h3 className="font-serif text-lg font-semibold">Solicitar estudios</h3>
    <button className={cb2} onClick={()=>setGest(!gest)}>{gest?'Cerrar catálogo':'Editar catálogo'}</button></div>
    {!gest?grupos.map(g=><div key={g}><b className="text-sm text-[#8a6d1d]">{g}</b><div className="flex flex-wrap gap-x-4 text-sm">{act.filter(x=>x.categoria===g).map(x=>
      <label key={x.id}><input type="checkbox" checked={sel.includes(x.nombre)} onChange={()=>tog(x.nombre)}/> {x.nombre}</label>)}</div></div>)
    :<div className="space-y-1 rounded border border-bosque/20 p-2">{cat.map(x=><div key={x.id} className="flex gap-1">
      <input className={ci} defaultValue={x.nombre} onBlur={e=>e.target.value!==x.nombre&&upd(x.id,{nombre:e.target.value})}/>
      <input className={ci+' !w-32'} defaultValue={x.categoria} onBlur={e=>e.target.value!==x.categoria&&upd(x.id,{categoria:e.target.value})}/>
      <button className={cb2} onClick={()=>upd(x.id,{activo:!x.activo})}>{x.activo?'Ocultar':'Mostrar'}</button>
      <button className={cb2} onClick={()=>del(x.id)}>Quitar</button></div>)}
      <div className="flex gap-1 pt-2"><input className={ci} placeholder="Nueva prueba" value={nv.nombre} onChange={e=>setNv({...nv,nombre:e.target.value})}/>
        <input className={ci+' !w-32'} placeholder="Categoría" value={nv.categoria} onChange={e=>setNv({...nv,categoria:e.target.value})}/><button className={cb} onClick={add}>Agregar</button></div></div>}
    <input className={ci} placeholder="Otros estudios (texto libre)" value={otros} onChange={e=>setOtros(e.target.value)}/>
    <div className="flex gap-2"><button className={cb} onClick={()=>guardar(true)}>Guardar e imprimir orden</button><button className={cb2} onClick={()=>guardar(false)}>Solo guardar</button></div>
    <h3 className="font-serif text-lg font-semibold">Órdenes y resultados</h3>
    {ords.map(o=><div key={o.id} className="rounded border border-bosque/20 p-2 text-sm"><b>{new Date(o.fecha).toLocaleDateString('es-BO')}</b>: {[...(o.estudios||[]),o.otros].filter(Boolean).join(', ')}
      <div className="mt-1 flex flex-wrap items-center gap-2"><button className={cb2} onClick={()=>imprimir(hoja(o))}>Imprimir</button>
        <label className={cb2+' cursor-pointer'}>Subir PDF<input type="file" accept="application/pdf" hidden onChange={e=>subir(o,e.target.files[0])}/></label>
        {(o.archivos||[]).map((a,i)=><button key={a} className="text-[#8a6d1d] underline" onClick={()=>ver(a)}>Resultado {i+1}</button>)}</div>
      <textarea rows={2} className={ci+' mt-1'} placeholder="Resumen / interpretación clínica" defaultValue={o.interpretacion||''}
        onBlur={e=>sb.from('ordenes_laboratorio').update({interpretacion:e.target.value}).eq('id',o.id)}/></div>)}</div>);
}
