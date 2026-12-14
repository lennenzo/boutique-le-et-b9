'use client';
import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useCart } from '@/components/CartProvider';
import { euros, displayProductName } from '@/lib/format';

function TagIcon() {
  return <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round"><path d="M3 3h9l9 9-9 9-9-9V3Z"/><circle cx="7.5" cy="7.5" r=".8"/></svg>;
}
export default function Panier() {
  const { items, remove, loaded } = useCart();
  const [drafts,setDrafts] = useState({});
  const [codes,setCodes] = useState({});
  const [result,setResult] = useState(null);
  const [revision,setRevision] = useState(0);
  const [busy,setBusy] = useState(false);
  const [err,setErr] = useState('');
  const request = useMemo(()=>({ids:items.map(x=>x.id),codes:Object.fromEntries(items.filter(x=>codes[x.id]).map(x=>[x.id,codes[x.id]]))}),[items,codes]);
  const key = JSON.stringify(request)+':'+revision;
  const quote = result?.key===key ? result.data : null;
  const quoteError = result?.key===key ? result.error : null;
  const byId = new Map((quote?.lines||[]).map(line=>[line.id,line]));
  const total = quote?.total ?? items.reduce((s,x)=>s+(x.price_cents||0),0);
  useEffect(()=>{
    if (!loaded || !request.ids.length) return;
    const controller = new AbortController();
    async function load() {
      try {
        const r=await fetch('/api/cart/quote',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(request),signal:controller.signal});
        const data=await r.json();
        if(!r.ok) throw new Error(data.error||'Prix indisponibles.');
        if(!controller.signal.aborted) setResult({key,data});
      } catch(e) { if(!controller.signal.aborted) setResult({key,error:e.message}); }
    }
    load();
    return ()=>controller.abort();
  },[key,request,loaded]);
  function apply(id) {
    const code = (drafts[id] || '').trim().toUpperCase();
    if (!code) return;
    setErr('');
    setCodes(prev=>({...prev,[id]:code}));
    setRevision(n=>n+1);
  }
  function clearCode(id) {
    setErr('');
    setCodes(prev=>{const next={...prev};delete next[id];return next;});
    setDrafts(prev=>({...prev,[id]:''}));
  }
  function removeItem(id) { clearCode(id); remove(id); }
  async function payer() {
    if(!quote || quote.hasInvalid || busy || total<50) return;
    setBusy(true);setErr('');
    try {
      const r=await fetch('/api/checkout',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...request,expectedTotal:quote.total})});
      const j=await r.json();
      if (!r.ok || !j.url) {
        setRevision(n=>n+1);
        throw new Error(j.error||'Paiement indisponible');
      }
      window.location.href=j.url;
    } catch(e) {setErr(e.message);setBusy(false);}
  }
  return <section className="wrap section cart-polished">
    <Link href="/#scripts" className="cart-back">← Continuer mes achats</Link>
    <div className="cart-page-head"><div><h1>Ton panier</h1><p>{items.length} script{items.length===1?'':'s'}</p></div></div>
    {!loaded ? <p className="muted">Chargement du panier…</p> : items.length===0 ? <div className="empty"><div className="display" style={{fontSize:24}}>Ton panier est vide</div><p style={{margin:'8px 0 20px'}}>Jette un œil au catalogue.</p><Link href="/#scripts" className="btn btn-primary">Voir les scripts</Link></div> :
      <div className="cart-checkout-grid">
        <div className="cart-lines">
          {items.map(x=>{
            const line=byId.get(x.id);
            const price=line?.final_cents??x.price_cents;
            const active=codes[x.id];
            const status=line?.code_status;
            return <article key={x.id} className="card cart-line">
              <div className="cart-line-top">
                <Link href={'/script/'+x.slug} className="cart-line-image">{x.image?<img src={x.image} alt=""/>:<span className="thumb"/>}</Link>
                <div className="cart-line-info"><Link href={'/script/'+x.slug}>{displayProductName(x.name)}</Link><span>Script FiveM</span>{line?.discount_type==='offer'&&<span className="cart-offer-tag">Promotion du catalogue</span>}{line?.discount_type==='code'&&<span className="cart-offer-tag">Code {line.promo_code}</span>}</div>
                <div className="cart-line-price">{line?.regular_cents>price&&<s>{euros(line.regular_cents)}</s>}<strong>{euros(price)}</strong><button className="cart-remove" type="button" disabled={busy} onClick={()=>removeItem(x.id)}>Retirer</button></div>
              </div>
              <form className="cart-code-row" onSubmit={e=>{e.preventDefault();apply(x.id);}}>
                <label htmlFor={'code-'+x.id}><TagIcon/> Code promo</label>
                <div className="cart-code-controls"><input id={'code-'+x.id} className="input" placeholder="Saisir un code" value={drafts[x.id]||''} onChange={e=>setDrafts(prev=>({...prev,[x.id]:e.target.value.toUpperCase()}))} maxLength={32} autoComplete="off" disabled={busy}/><button className="btn btn-ghost btn-sm" disabled={busy||!(drafts[x.id]||'').trim()}>Appliquer</button>{active&&<button type="button" className="cart-code-clear" title="Retirer le code" aria-label="Retirer le code promo" disabled={busy} onClick={()=>clearCode(x.id)}>×</button>}</div>
              </form>
              {active&&<p className={'cart-code-status '+(status==='invalid'?'invalid':status==='applied'?'valid':'')} role="status">{!quote&&!quoteError?'Vérification du code…':status==='invalid'?'Code invalide, désactivé ou non applicable à ce script.':status==='applied'?'Code appliqué · '+euros(line.saved_cents)+' d’économie.':status==='better_offer'?'Le prix actuel est déjà plus avantageux ou identique. Aucune réduction cumulée.':null}</p>}
            </article>;
          })}
          <p className="cart-rule"><TagIcon/> Un seul code par article. En cas de promotion, seul le meilleur prix s’applique.</p>
        </div>
        <aside className="card cart-summary">
          <h2>Résumé de commande</h2>
          {quote&&<><div className="cart-summary-row"><span>Prix habituel</span><span>{euros(total+quote.savings)}</span></div>{quote.savings>0&&<div className="cart-summary-row cart-saving"><span>Économies</span><span>− {euros(quote.savings)}</span></div>}</>}
          <div className="cart-total"><span>Total TTC</span><strong>{euros(total)}</strong></div>
          {!quote&&!quoteError&&<p className="muted" role="status">Vérification des prix…</p>}
          {quoteError&&<div className="alert alert-err" role="alert">{quoteError}<button className="btn btn-ghost btn-sm" type="button" onClick={()=>setRevision(n=>n+1)}>Réessayer</button></div>}
          {quote?.hasInvalid&&<p className="cart-code-status invalid" role="alert">Retire ou corrige le code invalide avant de payer.</p>}
          {quote&&total<50&&<p className="cart-code-status invalid">Le paiement nécessite un minimum de 0,50 €.</p>}
          {err&&<div className="alert alert-err" role="alert">{err}</div>}
          <button type="button" className="btn btn-primary cart-pay" onClick={payer} disabled={busy||!quote||quote.hasInvalid||total<50}>{busy?'Redirection…':'Payer par carte'} <span aria-hidden="true">→</span></button>
          <p className="cart-secure">Paiement sécurisé par Stripe<br/>Téléchargement immédiat après paiement</p>
        </aside>
      </div>}
  </section>;
}
