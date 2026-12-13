import {useEffect,useState} from 'react';
import {sb,ci,cb,cb2} from './lib';import {usePrint,Sec,Paciente} from './Print';
import Lab from './Lab';import Receta from './Receta';
const n=parseFloat;
export const imcDe=(p,t)=>n(p)&&n(t)?(n(p)/n(t)**2).toFixed(1):'';
export function ckdepi(cr,edad,sexo){cr=n(cr);edad=n(edad);if(!cr||!edad||!sexo)return'';
  const f=sexo==='F',k=f?0.7:0.9,a=f?-0.241:-0.302;
  return String(Math.round(142*Math.min(cr/k,1)**a*Math.max(cr/k,1)**-1.2*0.9938**edad*(f?1.012:1)));}
const SIS=[['general','Estado general'],['cardio','Cardiovascular'],['resp','Respiratorio'],['abdomen','Abdomen'],['renal','Renal / puño percusión'],['ext','Extremidades / edemas'],['neuro','Neurológico'],['piel','Piel y mucosas']];
const ANT=[['hta','Hipertensión'],['dm','Diabetes'],['litiasis','Litiasis'],['renal','Patología renal previa']];
const SV=[['pa_s','PA sist.'],['pa_d','PA diast.'],['fc','FC'],['fr','FR'],['temp','Temp °C'],['peso','Peso kg'],['talla','Talla m'],['creat','Creatinina mg/dL']];
const Campo=({l,o,k,set,area,type})=><label className="block text-xs">{l}
  {area?<textarea rows={2} className={ci} value={o[k]??''} onChange={e=>set({...o,[k]:e.target.value})}/>
  :<input type={type||'text'} className={ci} value={o[k]??''} onChange={e=>set({...o,[k]:e.target.value})}/>}</label>;
const signosTxt=s=>[['PA',s.pa_s&&`${s.pa_s}/${s.pa_d} mmHg`],['FC',s.fc&&s.fc+' lpm'],['FR',s.fr&&s.fr+' rpm'],['T',s.temp&&s.temp+' °C'],['Peso',s.peso&&s.peso+' kg'],['Talla',s.talla&&s.talla+' m'],['IMC',s.imc],['Creat',s.creat&&s.creat+' mg/dL'],['TFG',s.tfg&&s.tfg+' mL/min/1.73m²']].filter(x=>x[1]).map(x=>x.join(' ')).join(' · ');
const EvPrint=e=><div key={e.id} className="mb-4"><b className="text-sm">Evolución — {new Date(e.fecha).toLocaleString('es-BO')}</b>
  <Sec t="Motivo de consulta">{e.motivo}</Sec><Sec t="Enfermedad actual">{e.enfermedad_actual}</Sec>
  <Sec t="Signos vitales y antropometría">{signosTxt(e.signos||{})}</Sec><Sec t="Examen físico">{e.examen_fisico}</Sec>
  <Sec t="Diagnóstico">{e.diagnostico}</Sec><Sec t="Plan terapéutico">{e.plan}</Sec></div>;

export default function Expediente({p,onBack}){
  const [pac,setPac]=useState(p);const [ant,setAnt]=useState({});const [evs,setEvs]=useState([]);const [tab,setTab]=useState('hc');
  const [ev,setEv]=useState({});const [s,setS]=useState({});const [ex,setEx]=useState({});const [portal,imprimir]=usePrint();
  const cargar=async()=>{
    const [a,e,q]=await Promise.all([sb.from('historias_clinicas').select('antecedentes').eq('paciente_id',p.id).maybeSingle(),
      sb.from('evoluciones').select('*').eq('paciente_id',p.id).order('fecha',{ascending:false}),sb.from('pacientes').select('*').eq('id',p.id).single()]);
    setAnt(a.data?.antecedentes||{});setEvs(e.data||[]);if(q.data)setPac(q.data);};
  useEffect(()=>{cargar()},[p.id]);
  const imc=imcDe(s.peso,s.talla),auto=ckdepi(s.creat,pac.edad,pac.sexo),tfg=s.tfg??auto;
  const guardarPac=async()=>{const {id,creado,...r}=pac;await sb.from('pacientes').update(r).eq('id',p.id);alert('Filiación guardada')};
  const guardarAnt=async()=>{await sb.from('historias_clinicas').upsert({paciente_id:p.id,antecedentes:ant},{onConflict:'paciente_id'});alert('Antecedentes guardados')};
  const guardarEv=async()=>{if(!ev.motivo)return alert('Escribe el motivo de consulta');
    const {error}=await sb.from('evoluciones').insert({paciente_id:p.id,cita_id:p.cita_id||null,motivo:ev.motivo,enfermedad_actual:ev.ea,
      signos:{...s,imc,tfg},examen_fisico:SIS.filter(([k])=>ex[k]).map(([k,l])=>`${l}: ${ex[k]}`).join('\n'),diagnostico:ev.dx,plan:ev.plan});
    if(error)return alert(error.message);if(p.cita_id)await sb.from('citas').update({estado:'Atendida'}).eq('id',p.cita_id);
    setEv({});setS({});setEx({});cargar();};
  const histCompleta=()=>imprimir(<><h2 className="mb-2 text-center font-serif text-xl font-semibold">HISTORIA CLÍNICA</h2><Paciente p={pac}/>
    <Sec t="Filiación">{`Sexo: ${pac.sexo==='F'?'Femenino':pac.sexo==='M'?'Masculino':'—'}\nTeléfono: ${pac.telefono||'—'}\nOcupación: ${pac.ocupacion||'—'}\nDirección: ${pac.direccion||'—'}`}</Sec>
    <Sec t="Antecedentes">{ANT.filter(([k])=>ant[k]).map(([,l])=>'• '+l).join('\n')+`\nAlergias: ${ant.alergias||'—'}\nMedicación habitual: ${ant.medicacion||'—'}\nOtros: ${ant.otros||'—'}`}</Sec>
    {[...evs].reverse().map(EvPrint)}</>);
  return(<div className="mx-auto max-w-3xl p-3">{portal}
    <div className="rounded-lg bg-white p-4 text-bosque">
      <div className="mb-3 flex flex-wrap items-center gap-2"><button className={cb2} onClick={onBack}>← Agenda</button>
        <h2 className="flex-1 font-serif text-2xl font-semibold">{pac.nombre} <span className="text-sm font-normal">CI {pac.cedula}</span></h2>
        <button className={cb} onClick={histCompleta}>Imprimir historia completa</button></div>
      <div className="mb-4 flex gap-2">{[['hc','Historia clínica'],['lab','Laboratorio'],['rx','Receta']].map(([k,l])=>
        <button key={k} onClick={()=>setTab(k)} className={tab===k?cb:cb2}>{l}</button>)}</div>
      {tab==='lab'&&<Lab p={pac} imprimir={imprimir}/>}{tab==='rx'&&<Receta p={pac} imprimir={imprimir}/>}
      {tab==='hc'&&<div className="space-y-5">
        <section><h3 className="font-serif text-lg font-semibold">Filiación</h3><div className="grid grid-cols-2 gap-2">
          <Campo l="Nombre" o={pac} k="nombre" set={setPac}/><Campo l="Cédula" o={pac} k="cedula" set={setPac}/>
          <Campo l="Edad" o={pac} k="edad" set={setPac} type="number"/>
          <label className="text-xs">Sexo<select className={ci} value={pac.sexo||''} onChange={e=>setPac({...pac,sexo:e.target.value})}><option value="">—</option><option value="F">Femenino</option><option value="M">Masculino</option></select></label>
          <Campo l="Teléfono" o={pac} k="telefono" set={setPac}/><Campo l="Ocupación" o={pac} k="ocupacion" set={setPac}/></div>
          <div className="mt-2"><Campo l="Dirección" o={pac} k="direccion" set={setPac}/></div><button className={cb+' mt-2'} onClick={guardarPac}>Guardar filiación</button></section>
        <section><h3 className="font-serif text-lg font-semibold">Antecedentes</h3><div className="flex flex-wrap gap-3 text-sm">{ANT.map(([k,l])=>
          <label key={k}><input type="checkbox" checked={!!ant[k]} onChange={e=>setAnt({...ant,[k]:e.target.checked})}/> {l}</label>)}</div>
          <div className="mt-2 grid gap-2"><Campo l="Alergias" o={ant} k="alergias" set={setAnt}/><Campo l="Medicación habitual" o={ant} k="medicacion" set={setAnt} area/><Campo l="Otros antecedentes" o={ant} k="otros" set={setAnt} area/></div>
          <button className={cb+' mt-2'} onClick={guardarAnt}>Guardar antecedentes</button></section>
        <section className="rounded-lg border-2 border-oro p-3"><h3 className="font-serif text-lg font-semibold">Nueva evolución / consulta</h3>
          <div className="grid gap-2"><Campo l="Motivo de consulta" o={ev} k="motivo" set={setEv} area/><Campo l="Enfermedad actual" o={ev} k="ea" set={setEv} area/></div>
          <h4 className="mt-3 text-sm font-bold">Signos vitales y antropometría</h4>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">{SV.map(([k,l])=><Campo key={k} l={l} o={s} k={k} set={setS} type="number"/>)}
            <div className="text-xs">IMC<div className="rounded bg-bosque/10 px-2 py-1 font-bold">{imc||'—'}</div></div>
            <label className="text-xs">TFG CKD-EPI (editable)<input className={ci} value={tfg} onChange={e=>setS({...s,tfg:e.target.value})}/></label>
            {s.tfg!==undefined&&<button className={cb2+' self-end'} onClick={()=>{const {tfg:_,...r}=s;setS(r)}}>Recalcular</button>}</div>
          {!pac.sexo&&s.creat&&<p className="text-xs text-red-700">Indica el sexo en la filiación para calcular la TFG.</p>}
          <h4 className="mt-3 text-sm font-bold">Examen físico por sistemas</h4>
          <div className="grid gap-2 sm:grid-cols-2">{SIS.map(([k,l])=><Campo key={k} l={l} o={ex} k={k} set={setEx} area/>)}</div>
          <div className="mt-3 grid gap-2"><Campo l="Diagnóstico" o={ev} k="dx" set={setEv} area/><Campo l="Plan terapéutico" o={ev} k="plan" set={setEv} area/></div>
          <button className={cb+' mt-3'} onClick={guardarEv}>Guardar evolución</button></section>
        <section><h3 className="font-serif text-lg font-semibold">Evoluciones anteriores ({evs.length})</h3>
          {evs.map(e=><details key={e.id} className="my-1 rounded border border-bosque/20 p-2"><summary className="cursor-pointer text-sm">
            {new Date(e.fecha).toLocaleDateString('es-BO')} — {e.motivo}</summary><div className="mt-2 text-sm"><p><b>Dx:</b> {e.diagnostico}</p><p><b>Signos:</b> {signosTxt(e.signos||{})}</p>
            <p className="whitespace-pre-wrap"><b>Plan:</b> {e.plan}</p><button className={cb2+' mt-2'} onClick={()=>imprimir(<><Paciente p={pac}/>{EvPrint(e)}</>)}>Imprimir esta evolución</button></div></details>)}
          {!evs.length&&<p className="text-sm text-gray-500">Aún no hay evoluciones registradas.</p>}</section></div>}
    </div></div>);
}
