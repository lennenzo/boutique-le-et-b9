'use client';
import {useState,useTransition,useRef,useEffect} from 'react';
import {useRouter} from 'next/navigation';
import Link from 'next/link';
import {upload} from '@vercel/blob/client';
import {saveProduct} from '@/lib/actions';
import {STICKERS} from '@/lib/stickers';
import Sticker from '@/components/Sticker';
import {CATEGORIES as CATS} from '@/lib/categories';
import AdminIcon from './AdminIcon';
import {MAX_MEDIA,MAX_MEDIA_BYTES,IMAGE_TYPES,VIDEO_TYPES,isImage,isMedia,isVideoUrl,pastedImage,namedImage,setCover} from '@/lib/admin-media.mjs';

const FWS=['ESX','QBCore','Qbox','ESX + QBCore','ESX + QBCore + Qbox','Standalone'];
const fmt=c=>(c||c===0?(c/100).toFixed(2).replace('.',','):'');
const blank={name:'',resource:'',short_desc:'',description:'',price:'',compare:'',framework:'ESX',category:'Serveur',version:'1.0.0',images:[],zip_url:'',zip_name:'',visible:true,position:0,stickers:[]};

export default function ProductForm({product}){
  const router=useRouter();
  const editing=!!product;
  const [f,setF]=useState(()=>editing?{...product,price:fmt(product.price_cents),compare:fmt(product.compare_cents),images:product.images||[],zip_url:product.zip_url||'',zip_name:product.zip_name||'',stickers:product.stickers||[]}:blank);
  const [msg,setMsg]=useState(null);
  const [up,setUp]=useState('');
  const [pending,start]=useTransition();
  const [localCover,setLocalCover]=useState('');
  const lock=useRef(false), coverInput=useRef(null),galleryInput=useRef(null),zipInput=useRef(null),coverZone=useRef(null);
  const set=k=>e=>setF(x=>({...x,[k]:e.target.type==='checkbox'?e.target.checked:e.target.value}));
  const busy=!!up||pending;
  async function send(file,folder){
    const safe=file.name.replace(/[^\w.\-]+/g,'_');
    return upload(`${folder}/${safe}`,file,{access:'public',handleUploadUrl:'/api/admin/upload',multipart:file.size>20*1024*1024});
  }
  async function task(label,fn){
    if(lock.current||pending)return;
    lock.current=true;setUp(label);setMsg(null);
    try{await fn()}catch(err){setMsg({err:err?.message||'Impossible d’envoyer le fichier.'})}
    finally{setUp('');lock.current=false}
  }
  async function uploadCover(file){
    if(!file||lock.current||pending)return;
    if(!isImage(file))return setMsg({err:'Miniature : choisis une image PNG, JPEG, WebP ou GIF.'});
    if(file.size>MAX_MEDIA_BYTES)return setMsg({err:'La miniature dépasse 50 Mo.'});
    const preview=URL.createObjectURL(file);
    setLocalCover(preview);
    try{
      await task('Envoi de la miniature…',async()=>{
        const b=await send(namedImage(file),'apercus');
        setF(x=>({...x,images:setCover(x.images,b.url)}));
        setMsg({ok:'Miniature prête. Enregistre le script pour la publier.'});
      });
    }finally{setLocalCover('');URL.revokeObjectURL(preview)}
  }
  async function pasteFromClipboard(){
    if(lock.current||pending)return;
    try{
      if(!navigator.clipboard?.read)throw new Error('Clipboard indisponible');
      const entries=await navigator.clipboard.read();
      for(const entry of entries){
        const type=IMAGE_TYPES.find(t=>entry.types.includes(t));
        if(type){await uploadCover(namedImage(await entry.getType(type)));return}
      }
      setMsg({err:'Aucune image dans le presse-papiers. Copie une image puis réessaie.'});
    }catch{
      coverZone.current?.focus();
      setMsg({ok:'Clique dans la zone Miniature puis appuie sur Ctrl + V (Cmd + V sur Mac).'});
    }
  }
  useEffect(()=>{
    function handlePaste(e){
      const file=pastedImage(e.clipboardData);
      if(file){e.preventDefault();uploadCover(file)}
    }
    document.addEventListener('paste',handlePaste);
    return ()=>document.removeEventListener('paste',handlePaste);
  });
  function removeMedia(index){
    setF(x=>{
      const images=x.images.filter((_,i)=>i!==index);
      const firstImage=images.find(u=>!isVideoUrl(u));
      return {...x,images:firstImage&&isVideoUrl(images[0])?setCover(images,firstImage):images};
    });
  }
  async function uploadZip(file){
    if(!file)return;
    if(!/\.zip$/i.test(file.name))return setMsg({err:'Le fichier doit être un .zip.'});
    if(file.size>200*1024*1024)return setMsg({err:'Le fichier ZIP dépasse 200 Mo.'});
    await task('Envoi du ZIP…',async()=>{const b=await send(file,'scripts');setF(x=>({...x,zip_url:b.url,zip_name:file.name}));setMsg({ok:'ZIP prêt à être enregistré.'})});
  }
  async function uploadGallery(input){
    const files=Array.from(input||[]);
    if(!files.length||lock.current||pending)return;
    if(!files.every(isMedia))return setMsg({err:'Formats acceptés : PNG, JPEG, WebP, GIF, MP4 ou WebM.'});
    if(files.some(file=>file.size>MAX_MEDIA_BYTES))return setMsg({err:'Chaque aperçu doit faire au maximum 50 Mo.'});
    if(files.length>MAX_MEDIA-f.images.length)return setMsg({err:`Il reste ${MAX_MEDIA-f.images.length} place(s) sur les 8 aperçus autorisés.`});
    if(!f.images.length&&!isImage(files[0]))return setMsg({err:'Ajoute d’abord une miniature image avant les vidéos.'});
    await task(`Envoi de ${files.length} aperçu(s)…`,async()=>{
      for(const file of files){const b=await send(file,'apercus');setF(x=>({...x,images:[...x.images,b.url].slice(0,MAX_MEDIA)}))}
      setMsg({ok:'Aperçus ajoutés. Enregistre pour publier.'});
    });
  }
  const drop=fn=>({onDragOver:e=>e.preventDefault(),onDrop:e=>{e.preventDefault();if(!busy)fn(e.dataTransfer.files)}});
  function submit(e){
    e.preventDefault();if(lock.current||pending)return;
    if(f.images.length&&isVideoUrl(f.images[0]))return setMsg({err:'Ajoute une image principale avant de publier.'});
    setMsg(null);
    start(async()=>{
      try{
        const r=await saveProduct({...f,id:product?.id});
        if(r?.error)return setMsg({err:r.error});
        router.push('/admin/articles');router.refresh();
      }catch{setMsg({err:'Enregistrement impossible. Réessaie sans fermer la page.'})}
    });
  }
  const cover = localCover||f.images[0];
  return <form className="admin-product-form" onSubmit={submit}>
    <div className="admin-form-grid">
      <div className="admin-form-column">
        <section className="card admin-section admin-form-section">
          <div className="admin-section-head"><h2>Informations du script</h2><span className="muted admin-required">* Obligatoire</span></div>
          <label className="field">Nom affiché *<input className="input" value={f.name} onChange={set('name')} placeholder="Ex. Création de personnage" required maxLength={120}/></label>
          <label className="field">Nom de la ressource<input className="input" value={f.resource} onChange={set('resource')} placeholder="Ex. identite_b9r" maxLength={80}/></label>
          <label className="field">Description courte<textarea className="input" rows={3} value={f.short_desc} onChange={set('short_desc')} maxLength={300} placeholder="Présente le script en quelques lignes."/><span className="admin-char-count">{f.short_desc.length}/300</span></label>
          <label className="field">Description complète<textarea className="input" rows={8} value={f.description} onChange={set('description')} placeholder="Fonctionnalités, dépendances, installation…" maxLength={8000}/></label>
          <div className="grid2"><label className="field">Framework<select className="input" value={f.framework} onChange={set('framework')}>{FWS.map(x=><option key={x}>{x}</option>)}</select></label><label className="field">Catégorie<select className="input" value={f.category} onChange={set('category')}>{CATS.map(x=><option key={x}>{x}</option>)}</select></label><label className="field">Version<input className="input" value={f.version} onChange={set('version')} maxLength={20}/></label><label className="field">Ordre d’affichage<input className="input" type="number" value={f.position} onChange={set('position')}/></label></div>
        </section>
        <section className="card admin-section admin-form-section">
          <div className="admin-section-head"><h2>Prix et publication</h2></div>
          <div className="grid2"><label className="field">Prix de vente (€) *<input className="input" inputMode="decimal" value={f.price} onChange={set('price')} placeholder="9,99" required/></label><label className="field">Ancien prix (€)<input className="input" inputMode="decimal" value={f.compare} onChange={set('compare')} placeholder="15,00"/></label></div>
          <p className="admin-field-note">Renseigne un ancien prix supérieur au prix de vente pour afficher une promotion.</p>
          <div className="field"><span>Stickers (4 maximum)</span><div className="admin-sticker-picker">{Object.entries(STICKERS).map(([k,st])=>{const on=f.stickers.includes(k);return <button key={k} type="button" aria-pressed={on} onClick={()=>setF(x=>({...x,stickers:on?x.stickers.filter(y=>y!==k):x.stickers.length>=4?x.stickers:[...x.stickers,k]}))}><Sticker s={{key:k,...st}}/></button>})}</div></div>
          <label className="admin-visibility"><div><strong>Visible sur la boutique</strong><span>Décoche pour garder le script masqué.</span></div><input type="checkbox" checked={f.visible} onChange={set('visible')}/></label>
        </section>
      </div>
      <div className="admin-form-column">
        <section className="card admin-section admin-form-section">
          <div className="admin-section-head"><h2>Miniature</h2><span className="muted">Image principale</span></div>
          <div className="admin-cover-zone" ref={coverZone} tabIndex={0} aria-label="Zone miniature : coller une image" {...drop(files=>uploadCover(files[0]))}>
            {cover ? (isVideoUrl(cover)?<video src={cover} controls preload="metadata"/>:<img src={cover} alt="Aperçu de la miniature"/>) : <div className="admin-cover-empty"><AdminIcon name="image" size={32}/><strong>Colle ta miniature ici</strong><span>Ctrl + V ou glisse une image</span></div>}
            {!localCover&&f.images.length>0&&<span className="admin-cover-label">Miniature actuelle</span>}
            {localCover&&<span className="admin-cover-label">Envoi…</span>}
          </div>
          <div className="admin-cover-actions">
            <button type="button" className="btn btn-primary" disabled={busy} onClick={pasteFromClipboard}><AdminIcon name="clipboard" size={17}/> Coller l’image</button>
            <button type="button" className="btn btn-ghost" disabled={busy} onClick={()=>coverInput.current?.click()}><AdminIcon name="upload" size={17}/> Importer</button>
            <input ref={coverInput} type="file" accept={IMAGE_TYPES.join(',')} hidden onChange={e=>{const file=e.target.files?.[0];e.target.value='';uploadCover(file)}}/>
          </div>
          <p className="admin-field-note">PNG, JPEG, WebP ou GIF · 50 Mo max. Une image 16:9 est idéale. {f.images.length>=MAX_MEDIA?'Le remplacement garde les autres aperçus.':'L’ancienne miniature est conservée parmi les aperçus.'}</p>
          <div className="admin-media-separator"/>
          <div className="admin-section-head"><h2>Aperçus supplémentaires</h2><span className="muted">{f.images.length}/{MAX_MEDIA}</span></div>
          <div className="admin-gallery">
            {f.images.map((url,i)=><div className={'admin-gallery-item'+(i===0?' cover':'')} key={url}>
              {isVideoUrl(url)?<video src={url} preload="metadata" muted/>:<img src={url} alt={i===0?'Miniature':`Aperçu ${i}`}/>}
              {i===0&&<span className="admin-gallery-tag">Principale</span>}
              <div className="admin-gallery-actions">
                {i!==0&&!isVideoUrl(url)&&<button disabled={busy} type="button" title="Utiliser comme miniature" aria-label={`Utiliser l’aperçu ${i} comme miniature`} onClick={()=>setF(x=>({...x,images:setCover(x.images,url)}))}><AdminIcon name="image" size={15}/></button>}
                <button disabled={busy} type="button" title="Retirer" aria-label={`Retirer l’aperçu ${i+1}`} onClick={()=>removeMedia(i)}><AdminIcon name="x" size={15}/></button>
              </div>
            </div>)}
            {f.images.length<MAX_MEDIA&&<button type="button" className="admin-gallery-add" disabled={busy} onClick={()=>galleryInput.current?.click()} {...drop(uploadGallery)}><AdminIcon name="plus" size={23}/><span>Ajouter</span></button>}
            <input ref={galleryInput} type="file" multiple accept={[...IMAGE_TYPES,...VIDEO_TYPES].join(',')} hidden onChange={e=>{const files=Array.from(e.target.files||[]);e.target.value='';uploadGallery(files)}}/>
          </div>
          <p className="admin-field-note">Images et vidéos visibles sur la fiche du script.</p>
        </section>
        <section className="card admin-section admin-form-section">
          <div className="admin-section-head"><h2>Fichier à télécharger</h2><span className="muted">ZIP · 200 Mo max.</span></div>
          <button className="admin-file-drop" type="button" disabled={busy} onClick={()=>zipInput.current?.click()} {...drop(files=>uploadZip(files[0]))}><AdminIcon name={f.zip_url?'file':'upload'} size={24}/><div><strong>{f.zip_name||'Importer le fichier ZIP'}</strong><span>{f.zip_url?'Fichier prêt · cliquer pour remplacer':'Glisse le ZIP ici ou clique pour parcourir'}</span></div>{f.zip_url&&<AdminIcon name="check"/>}</button>
          <input ref={zipInput} type="file" accept=".zip" hidden onChange={e=>{const file=e.target.files?.[0];e.target.value='';uploadZip(file)}}/>
        </section>
      </div>
    </div>
    <div className="admin-form-footer">
      <div className="admin-form-feedback" aria-live="polite">{up?<span className="admin-uploading"><i/>{up}</span>:msg?<span className={msg.err?'admin-error-text':'admin-success-text'}>{msg.err||msg.ok}</span>:<span className="muted">Les modifications sont appliquées après enregistrement.</span>}</div>
      <div className="admin-form-actions"><Link href="/admin/articles" className="btn btn-ghost">Annuler</Link><button className="btn btn-primary" type="submit" disabled={busy}>{pending?'Enregistrement…':editing?'Enregistrer':f.visible?'Publier le script':'Enregistrer le brouillon'}</button></div>
    </div>
  </form>;
}
