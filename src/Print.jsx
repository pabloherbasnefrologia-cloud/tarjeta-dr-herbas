import {useState} from 'react';import {createPortal} from 'react-dom';
const D='#8a6d1d';
export const Membrete=()=><header className="mb-4 border-b-2 pb-2 text-center" style={{borderColor:D}}>
  <div className="font-serif text-2xl font-semibold text-[#072614]">DR. PABLO HERBAS C.</div>
  <div className="text-xs text-[#072614]">Especialista en Nefrología e Hipertensión Arterial</div>
  <div className="text-[11px] text-gray-700">Calle Pedro Blanco No. 1344, esq. Av. Santa Cruz, Edif. “Continental”, Piso 6, Consultorio 6“A” · Cochabamba · Tel/WhatsApp (+591) 64029348</div></header>;
export const Paciente=({p})=><p className="mb-3 text-sm"><b>Paciente:</b> {p.nombre} · <b>CI:</b> {p.cedula} · <b>Edad:</b> {p.edad} años · <b>Fecha:</b> {new Date().toLocaleDateString('es-BO')}</p>;
export const Sec=({t,children})=><div className="mb-3 break-inside-avoid"><h3 className="border-b font-serif text-lg font-semibold text-[#072614]" style={{borderColor:D}}>{t}</h3><div className="whitespace-pre-wrap text-sm">{children}</div></div>;
export function usePrint(){
  const [n,setN]=useState(null);
  const imprimir=node=>{setN(node);setTimeout(()=>window.print(),200)};
  const portal=n?createPortal(<div className="print-area"><Membrete/>{n}
    <div className="mt-16 w-56 border-t border-black pt-1 text-center text-xs">Dr. Pablo Herbas C.<br/>Nefrología e Hipertensión Arterial</div></div>,document.body):null;
  return [portal,imprimir];
}
