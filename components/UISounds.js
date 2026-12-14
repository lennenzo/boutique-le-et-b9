'use client';
import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';

const Context = createContext(null);
const KEY = 'b9r_ui_sound';
const INTERACTIVE = 'a[href],button,select,[role="button"],[role="tab"],input[type="checkbox"],input[type="radio"]';
export default function UISounds({children}) {
  const [enabled,setEnabled] = useState(true);
  const enabledRef = useRef(true);
  const audio = useRef(null);
  const lastSound = useRef(0);
  useEffect(()=>{
    try { enabledRef.current=localStorage.getItem(KEY)!=='off'; setEnabled(enabledRef.current); }catch{}
    const unlock=()=>{
      if(!enabledRef.current) return;
      try {
        const Audio = window.AudioContext || window.webkitAudioContext;
        if(!Audio) return;
        if(!audio.current || audio.current.state==='closed') audio.current = new Audio();
        if(audio.current.state==='suspended') audio.current.resume().catch(()=>{});
      }catch{}
    };
    const tone=(type)=>{
      const ctx=audio.current;
      if(!enabledRef.current || !ctx || ctx.state!=='running') return;
      const now=ctx.currentTime;
      if(type==='hover'&&now-lastSound.current<.085) return;
      lastSound.current=now;
      try {
        const osc=ctx.createOscillator(), gain=ctx.createGain();
        osc.type='sine';
        osc.frequency.setValueAtTime(type==='click'?640:440,now);
        osc.frequency.exponentialRampToValueAtTime(type==='click'?320:620,now+.043);
        gain.gain.setValueAtTime(.0001,now);
        gain.gain.exponentialRampToValueAtTime(type==='click'?.035:.014,now+.007);
        gain.gain.exponentialRampToValueAtTime(.0001,now+.065);
        osc.connect(gain);gain.connect(ctx.destination);osc.start(now);osc.stop(now+.07);
        osc.onended=()=>{osc.disconnect();gain.disconnect();};
      }catch{}
    };
    const targetFor=e=>e.target instanceof Element?e.target.closest(INTERACTIVE):null;
    const usable=t=>t&&!t.matches(':disabled,[aria-disabled="true"],[data-sound-toggle]');
    const hover=e=>{
      if(e.pointerType!=='mouse')return;
      const t=targetFor(e);
      if(usable(t)&&!(e.relatedTarget instanceof Node&&t.contains(e.relatedTarget)))tone('hover');
    };
    const click=e=>{const t=targetFor(e);if(usable(t))tone('click');};
    window.addEventListener('pointerdown',unlock,{passive:true,capture:true});
    window.addEventListener('keydown',unlock,{capture:true});
    document.addEventListener('pointerover',hover,{passive:true});
    document.addEventListener('click',click,true);
    return ()=>{
      window.removeEventListener('pointerdown',unlock,true);window.removeEventListener('keydown',unlock,true);
      document.removeEventListener('pointerover',hover);document.removeEventListener('click',click,true);
      if(audio.current){audio.current.close().catch(()=>{});audio.current=null;}
    };
  },[]);
  const toggle=useCallback(()=>{
    const next=!enabledRef.current;
    enabledRef.current=next;setEnabled(next);
    try{localStorage.setItem(KEY,next?'on':'off');}catch{}
    if(next) {
      try{
        const Audio=window.AudioContext||window.webkitAudioContext;
        if(Audio&&!audio.current)audio.current=new Audio();
        if(audio.current?.state==='suspended')audio.current.resume().catch(()=>{});
      }catch{}
    }
  },[]);
  return <Context.Provider value={{enabled,toggle}}>{children}</Context.Provider>;
}
export function SoundToggle() {
  const ctx=useContext(Context);
  if(!ctx)return null;
  return <button type="button" className="sound-toggle" data-sound-toggle title={ctx.enabled?'Couper les sons':'Activer les sons'} aria-label="Sons de l’interface" aria-pressed={ctx.enabled} onClick={ctx.toggle}>
    <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d="M11 5 6 9H3v6h3l5 4V5Z"/>{ctx.enabled?<><path d="M15 9a4 4 0 0 1 0 6"/><path d="M18 6a8 8 0 0 1 0 12"/></>:<path d="m16 9 6 6m0-6-6 6"/>}</svg>
  </button>;
}
