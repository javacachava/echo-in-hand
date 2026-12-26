'use client';
import {useEffect,useRef,useState} from 'react';
import {initialState,stateSchema,STORAGE_KEY,type Locale,type State} from '@/lib/domain';
export function useDemo(locale:Locale){
 const [state,setState]=useState<State>(initialState),current=useRef(state),persisted=useRef<string|null>(null),[ready,setReady]=useState(false),[conflict,setConflict]=useState(false),stale=useRef(false),[volatile,setVolatile]=useState(false),[status,setStatus]=useState('');
 const t=(es:string,en:string)=>locale==='es'?es:en;
 // Browser storage must be read after hydration to avoid mismatched server HTML.
 // eslint-disable-next-line react-hooks/set-state-in-effect
 useEffect(()=>{try{const raw=localStorage.getItem(STORAGE_KEY);persisted.current=raw;if(raw){try{const parsed=stateSchema.safeParse(JSON.parse(raw));if(parsed.success){current.current=parsed.data;setState(parsed.data)}else{stale.current=true;setConflict(true)}}catch{stale.current=true;setConflict(true)}}}catch{setVolatile(true)}setReady(true)},[]);
 useEffect(()=>{const watch=(event:StorageEvent)=>{if(event.key===STORAGE_KEY&&event.newValue!==persisted.current){stale.current=true;setConflict(true)}};window.addEventListener('storage',watch);return()=>window.removeEventListener('storage',watch)},[]);
 function commit(next:State|null,es:string,en:string){if(!ready||stale.current)return false;if(!next||!stateSchema.safeParse(next).success){setStatus(t('No se pudo guardar el cambio de demo. Comprueba los límites.','Could not save the demo change. Check the limits.'));return false}const updated={...next,revision:current.current.revision+1};let saved=false;try{const raw=localStorage.getItem(STORAGE_KEY);if(raw!==persisted.current){stale.current=true;setConflict(true);return false}const value=JSON.stringify(updated);localStorage.setItem(STORAGE_KEY,value);persisted.current=value;saved=true}catch{}current.current=updated;setState(updated);setVolatile(!saved);setStatus(t(es,en));return true}
 function reset(){if(!window.confirm(t('¿Borrar conversaciones, notas, tareas y muestras de esta demo?','Erase this demo’s conversations, notes, tasks and samples?')))return false;const next=initialState();let saved=false;try{const value=JSON.stringify(next);localStorage.setItem(STORAGE_KEY,value);persisted.current=value;saved=true}catch{}current.current=next;setState(next);stale.current=false;setConflict(false);setVolatile(!saved);setStatus(t('Demo reiniciada.','Demo reset.'));return true}
 return {state,current,ready,conflict,volatile,status,commit,reset,setStatus};
}
