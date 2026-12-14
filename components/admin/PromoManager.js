'use client';
import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { savePromoCode, setPromoCodeActive, deletePromoCode, saveProductOffer } from '@/lib/actions';
import { euros, displayProductName } from '@/lib/format';
import AdminIcon from './AdminIcon';

const blank = {id:null,code:'',kind:'percent',value:'',product_id:'',active:true};
export default function PromoManager({ products, codes }) {
  const router = useRouter();
  const [form,setForm] = useState(blank);
  const [offerId,setOfferId] = useState(products[0]?.id ? String(products[0].id) : '');
  const [offerAmount,setOfferAmount] = useState('');
  const [feedback,setFeedback] = useState(null);
  const [pending,start] = useTransition();
  const selected = products.find(p=>String(p.id)===offerId);
  const names = new Map(products.map(p=>[p.id,displayProductName(p.name)]));
  const offers = products.filter(p=>p.compare_cents>p.price_cents);
  const set = (key,value) => setForm(f=>({...f,[key]:value}));
  function perform(task,success,reset) {
    setFeedback(null);
    start(async()=>{
      try {
        const result = await task();
        if (result.error) return setFeedback({error:true,text:result.error});
        reset?.();
        setFeedback({text:success});
        router.refresh();
      } catch { setFeedback({error:true,text:'Impossible d’enregistrer. Réessaie.'}); }
    });
  }
  const edit = c => {
    setForm({id:c.id,code:c.code,kind:c.kind,value:String(c.kind==='percent'?c.value:c.value/100),product_id:c.product_id?String(c.product_id):'',active:c.active});
    document.getElementById('promo-code-form')?.scrollIntoView({behavior:'smooth',block:'center'});
  };
  return <div className="promotion-admin">
    <div className="promo-admin-rule"><AdminIcon name="tag" size={20}/><div><strong>Une seule réduction par article</strong><p>Le panier compare le code au prix promotionnel existant et garde le moins cher. Aucun cumul.</p></div></div>
    {feedback && <div role={feedback.error?'alert':'status'} className={'alert '+(feedback.error?'alert-err':'alert-ok')}>{feedback.text}</div>}
    <section className="card admin-section">
      <div className="admin-section-head"><h2>Offres automatiques</h2><span className="admin-status neutral">{offers.length} active{offers.length===1?'':'s'}</span></div>
      <form className="promo-admin-fields" onSubmit={e=>{e.preventDefault();perform(()=>saveProductOffer({id:offerId,amount:offerAmount}), 'Promotion enregistrée.',()=>setOfferAmount(''));}}>
        <label className="field">Script<select className="input" value={offerId} onChange={e=>{setOfferId(e.target.value);setOfferAmount('');}} required><option value="">Sélectionner</option>{products.map(p=><option key={p.id} value={p.id}>{displayProductName(p.name)}{!p.visible?' (masqué)':''}</option>)}</select></label>
        <label className="field">Prix promotionnel (€)<input className="input" type="number" step="0.01" min="0.01" placeholder="14,99" value={offerAmount} onChange={e=>setOfferAmount(e.target.value)} required/></label>
        <button className="btn btn-primary" disabled={pending||!selected}>Enregistrer l’offre</button>
      </form>
      {selected && <p className="admin-field-note promo-note">Prix habituel déclaré : <b>{euros(Math.max(selected.price_cents,selected.compare_cents||0))}</b> · Prix actuel : {euros(selected.price_cents)}. Utilise un prix de référence réel.</p>}
      {offers.length ? <div className="promo-offer-list">{offers.map(p=><div key={p.id} className="promo-offer-row"><div><strong>{displayProductName(p.name)}</strong><small>{!p.visible?'Masqué':'Visible'}</small></div><div className="promo-offer-prices"><s>{euros(p.compare_cents)}</s> <b>{euros(p.price_cents)}</b><span className="admin-status off">-{Math.round(100*(p.compare_cents-p.price_cents)/p.compare_cents)} %</span></div><button className="btn btn-ghost btn-sm" type="button" disabled={pending} onClick={()=>{if(confirm('Terminer cette promotion et restaurer le prix habituel ?'))perform(()=>saveProductOffer({id:p.id,remove:true}),'Promotion terminée.');}}>Terminer</button></div>)}</div>:<p className="muted">Aucune offre automatique pour le moment.</p>}
    </section>
    <section className="card admin-section" id="promo-code-form">
      <div className="admin-section-head"><h2>{form.id?'Modifier le code':'Créer un code promo'}</h2>{form.id&&<button className="btn btn-ghost btn-sm" onClick={()=>setForm(blank)}>Annuler</button>}</div>
      <form onSubmit={e=>{e.preventDefault();perform(()=>savePromoCode(form),form.id?'Code modifié.':'Code créé.',()=>setForm(blank));}}>
        <div className="promo-admin-code-grid">
          <label className="field">Code<input className="input promo-code-input" value={form.code} onChange={e=>set('code',e.target.value.toUpperCase())} placeholder="NOEL2026" pattern="[A-Z0-9_\-]{3,32}" maxLength={32} required/></label>
          <label className="field">Type<select className="input" value={form.kind} onChange={e=>{set('kind',e.target.value);set('value','');}}><option value="percent">Pourcentage (%)</option><option value="fixed">Montant (€)</option></select></label>
          <label className="field">Valeur<input className="input" type="number" min={form.kind==='percent'?1:0.01} max={form.kind==='percent'?99:100000} step={form.kind==='percent'?1:0.01} value={form.value} onChange={e=>set('value',e.target.value)} required placeholder={form.kind==='percent'?'20':'5,00'}/></label>
          <label className="field">Valable sur<select className="input" value={form.product_id} onChange={e=>set('product_id',e.target.value)}><option value="">Tous les scripts</option>{products.map(p=><option key={p.id} value={p.id}>{displayProductName(p.name)}</option>)}</select></label>
        </div>
        <div className="promo-admin-submit"><label><input type="checkbox" checked={form.active} onChange={e=>set('active',e.target.checked)}/> Actif immédiatement</label><button className="btn btn-primary" disabled={pending}><AdminIcon name={form.id?'check':'plus'}/>{form.id?'Enregistrer':'Créer le code'}</button></div>
        <p className="admin-field-note promo-note">La réduction s’applique au prix habituel sans cumul. Le montant final d’un article ne descend pas sous 0,50 € (ou son prix habituel s’il est inférieur).</p>
      </form>
    </section>
    <section className="card admin-section">
      <div className="admin-section-head"><h2>Codes enregistrés</h2><span className="muted">{codes.length} code{codes.length!==1?'s':''}</span></div>
      {codes.length ? <div className="table-box"><table className="t"><thead><tr><th>Code</th><th>Réduction</th><th>Scripts</th><th>Utilisations payées</th><th>Statut</th><th>Actions</th></tr></thead><tbody>{codes.map(c=><tr key={c.id}>
        <td><strong className="promo-code-text">{c.code}</strong></td><td>{c.kind==='percent'?'-'+c.value+' %':'-'+euros(c.value)}</td><td>{c.product_id?names.get(c.product_id)||'Script supprimé':'Tous'}</td><td>{c.uses}</td><td><button className={'admin-status '+(c.active?'ok':'off')} disabled={pending} onClick={()=>perform(()=>setPromoCodeActive(c.id,!c.active),c.active?'Code désactivé.':'Code activé.')}>{c.active?'Actif':'Inactif'}</button></td>
        <td><div className="admin-table-actions"><button className="admin-icon-btn" aria-label={'Modifier '+c.code} disabled={pending} onClick={()=>edit(c)}><AdminIcon name="edit"/></button><button className="admin-icon-btn danger" disabled={pending} aria-label={'Supprimer '+c.code} onClick={()=>{if(confirm('Supprimer le code '+c.code+' ? Les commandes déjà payées restent intactes.'))perform(()=>deletePromoCode(c.id),'Code supprimé.');}}><AdminIcon name="trash"/></button></div></td>
      </tr>)}</tbody></table></div>:<div className="admin-empty"><AdminIcon name="tag" size={28}/><strong>Aucun code pour l’instant</strong><p>Crée ton premier code ci-dessus.</p></div>}
    </section>
  </div>;
}
