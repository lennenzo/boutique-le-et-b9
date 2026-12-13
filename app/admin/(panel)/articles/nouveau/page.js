import Link from 'next/link';
import ProductForm from '@/components/admin/ProductForm';
import AdminIcon from '@/components/admin/AdminIcon';

export default function NouveauScript() {
  return <>
    <Link className="admin-back" href="/admin/articles"><AdminIcon name="left" size={16}/> Tous les scripts</Link>
    <div className="admin-head"><div><h1>Nouveau script</h1><p>Prépare la fiche, la miniature et le fichier à télécharger.</p></div></div>
    <ProductForm/>
  </>;
}
