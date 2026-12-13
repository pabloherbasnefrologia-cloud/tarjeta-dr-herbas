const S={fill:'none',stroke:'currentColor',strokeWidth:1.6,strokeLinecap:'round',strokeLinejoin:'round'};
const K='M9 4C5 4 3 8 4 13c1 4 3 6 5 5 2-1 1-3 0-4-1-2 0-4 2-4 0-3-1-6-2-6z';
export const Logo=({className})=><svg viewBox="0 0 100 50" className={className} {...S} strokeWidth="2.2" aria-label="Logo">
  <g transform="scale(1.6) translate(2 1)"><path d={K}/></g><g transform="translate(100 0) scale(-1 1)"><g transform="scale(1.6) translate(2 1)"><path d={K}/></g></g>
  <path d="M50 20v12M44 26h12"/><path d="M19 14l6 6M25 14l-6 6M22 12v10" strokeWidth="1.2"/><path d="M81 14l-6 6M75 14l6 6M78 12v10" strokeWidth="1.2"/></svg>;
export const IconoRed=({k})=><svg viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor">{
  k==='facebook'?<path d="M14 8h2V5h-2.5C11 5 10 6.600 10 8.500V10H8v3h2v7h3v-7h2.300l.5-3H13V8.700c0-.500.200-.700 1-.700z"/>
  :k==='instagram'?<g {...S} strokeWidth="2"><rect x="4" y="4" width="16" height="16" rx="5"/><circle cx="12" cy="12" r="3.600"/><circle cx="17" cy="7" r=".6" fill="currentColor"/></g>
  :<path d="M16 3c.3 2.200 1.700 3.600 4 3.800v3c-1.500 0-2.900-.5-4-1.300V15a6 6 0 11-6-6c.3 0 .7 0 1 .1v3.100a3 3 0 102 2.800V3h3z"/>}</svg>;
const P=[<><path d={K}/><path d="M15 4c4 0 6 4 5 9-1 4-3 6-5 5"/></>,
 <><circle cx="10" cy="11" r="7"/><path d="M10 11l3-4M17 17h3v-4"/></>,
 <><path d={K}/><circle cx="16" cy="9" r="1"/><circle cx="19" cy="12" r="1"/><circle cx="16" cy="15" r="1"/></>,
 <><path d="M5 19l9-9-3-3-8 8z"/><path d="M17 3c2 2.500 3 4 3 5.500a3 3 0 01-6 0c0-1.500 1-3 3-5.500z"/></>,
 <path d="M12 3c4 5 6 8 6 11a6 6 0 01-12 0c0-3 2-6 6-11z"/>,
 <><rect x="3" y="9" width="18" height="7" rx="3.500" transform="rotate(-35 12 12)"/><path d="M9.500 7.500l5 9"/></>];
export const Icono=({i,className})=><svg viewBox="0 0 24 24" className={className} {...S}>{P[i]}</svg>;
