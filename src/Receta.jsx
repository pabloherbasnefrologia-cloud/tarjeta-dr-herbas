import {useEffect,useState} from 'react';import {sb,ci,cb,cb2} from './lib';import {Sec,Paciente} from './Print';
const vacio={medicamento:'',concentracion:'',dosis:'',via:'VO',frecuencia:'',duracion:'',indicaciones:''};
const CAMPOS=[['concentracion','Concentración'],['dosis','Dosis'],['via','Vía'],['frecuencia','Frecuencia'],['duracion','Duración']];
export default function Receta({p,imprimir}){
  const [cat,setCat]=useState([]);const [it,setIt]=useState([{...vacio}]);const [rs,setRs]=useState([]);const [gest,setGest]=useState(false);
  const load=async()=>{setCat((await sb.from('catalogo_medicamentos').select('*').order('nombre')).data||[]);
    setRs((await sb.from('recetas').select('*').eq('paciente_id',p.id).order('fecha',{ascending:false})).data||[])};
  useEffect(()=>{load()},[p.id]);
  const set=(i,k,v)=>setIt(a=>a.map((r,j)=>{if(j!==i)return r;const n={...r,[k]:v};
    if(k==='medicamento'){const m=cat.find(c=>c.nombre.toLowerCase()===v.toLowerCase());if(m){n.concentracion=n.concentracion||m.concentracion||'';n.dosis=n.dosis||m.dosis_habitual||''}}return n}));
  const guardarCat=async r=>{if(!r.medicamento)return;await sb.from('catalogo_medicamentos').upsert({nombre:r.medicamento,concentracion:r.concentracion,dosis_habitual:r.dosis},{onConflict:'nombre'});load()};
  const updM=async(id,v)=>{await sb.from('catalogo_medicamentos').update(v).eq('id',id);load()};
  const delM=async id=>{if(confirm('¿Eliminar del catálogo?')){await sb.from('catalogo_medicamentos').delete().eq('id',id);load()}};
  const hoja=items=><><h2 className="mb-2 text-center font-serif text-xl font-semibold">RECETA MÉDICA</h2><Paciente p={p}/>
    <div className="text-sm">{items.map((r,i)=><div key={i} className="mb-3 break-inside-avoid"><b>{i+1}. {r.medicamento} {r.concentracion}</b>
      <div>{[r.dosis,r.via,r.frecuencia,r.duracion&&'por '+r.duracion].filter(Boolean).join(' · ')}</div>{r.indicaciones&&<i>{r.indicaciones}</i>}</div>)}</div></>;
  const guardar=async()=>{const items=it.filter(r=>r.medicamento);if(!items.length)return alert('Agrega al menos un medicamento');
    const {error}=await sb.from('recetas').insert({paciente_id:p.id,items});if(error)return alert(error.message);imprimir(hoja(items));setIt([{...vacio}]);load()};
  return(<div className="space-y-3"><datalist id="meds">{cat.map(c=><option key={c.id} value={c.nombre}>{c.concentracion}</option>)}</datalist>
    <div className="flex items-center justify-between"><h3 className="font-serif text-lg font-semibold">Receta actual</h3><button className={cb2} onClick={()=>setGest(!gest)}>{gest?'Cerrar catálogo':'Editar catálogo'}</button></div>
    {gest&&<div className="space-y-1 rounded border border-bosque/20 p-2">{cat.map(c=><div key={c.id} className="flex gap-1">
      <input className={ci} defaultValue={c.nombre} onBlur={e=>e.target.value!==c.nombre&&updM(c.id,{nombre:e.target.value})}/>
      <input className={ci+' !w-24'} placeholder="Conc." defaultValue={c.concentracion||''} onBlur={e=>updM(c.id,{concentracion:e.target.value})}/>
      <input className={ci} placeholder="Dosis habitual" defaultValue={c.dosis_habitual||''} onBlur={e=>updM(c.id,{dosis_habitual:e.target.value})}/>
      <button className={cb2} onClick={()=>delM(c.id)}>Eliminar</button></div>)}</div>}
    {it.map((r,i)=><div key={i} className="rounded border border-bosque/20 p-2"><input list="meds" className={ci} placeholder="Medicamento (escribe o elige)" value={r.medicamento} onChange={e=>set(i,'medicamento',e.target.value)}/>
      <div className="mt-1 grid grid-cols-2 gap-1 sm:grid-cols-5">{CAMPOS.map(([k,l])=><input key={k} className={ci} placeholder={l} value={r[k]} onChange={e=>set(i,k,e.target.value)}/>)}</div>
      <input className={ci+' mt-1'} placeholder="Indicaciones al paciente" value={r.indicaciones} onChange={e=>set(i,'indicaciones',e.target.value)}/>
      <div className="mt-1 flex gap-2"><button className={cb2} onClick={()=>guardarCat(r)}>Guardar en catálogo</button>
        {it.length>1&&<button className={cb2} onClick={()=>setIt(a=>a.filter((_,j)=>j!==i))}>Quitar</button>}</div></div>)}
    <div className="flex gap-2"><button className={cb2} onClick={()=>setIt([...it,{...vacio}])}>+ Medicamento</button><button className={cb} onClick={guardar}>Guardar e imprimir receta</button></div>
    <h3 className="font-serif text-lg font-semibold">Recetas anteriores</h3>
    {rs.map(r=><div key={r.id} className="flex items-center justify-between rounded border border-bosque/20 p-2 text-sm"><span>{new Date(r.fecha).toLocaleDateString('es-BO')}: {r.items.map(x=>x.medicamento).join(', ')}</span>
      <button className={cb2} onClick={()=>imprimir(hoja(r.items))}>Imprimir</button></div>)}</div>);
}
