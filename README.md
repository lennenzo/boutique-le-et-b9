# store_b9r · Boutique B9R & Lennenzo Script

Site boutique pour vendre vos scripts FiveM : thème violet de Noël, catalogue rempli depuis l’admin, panier, paiement par carte (Stripe), téléchargement immédiat.

- **Boutique** : `/` (accueil + catalogue), `/script/<nom>` (fiche), `/panier`, `/compte` (retrouver ses achats)
- **Admin** : `/admin` (tableau de bord, articles, commandes)
- **Technique** : Next.js 16 · base Postgres (Neon) · fichiers sur Vercel Blob · paiements Stripe Checkout
- **Tables** : `store_b9r_products`, `store_b9r_orders`, `store_b9r_order_items` (créées toutes seules au premier lancement)

---

## Mise en ligne sur Vercel (≈ 15 min)

### 1. Envoyer le projet sur Vercel
**Option A, GitHub (conseillé)** : crée un dépôt privé sur GitHub, envoie-y le contenu de ce dossier (bouton *Add file > Upload files*), puis sur [vercel.com/new](https://vercel.com/new) clique *Import* sur ce dépôt. Vercel détecte Next.js tout seul, ne change rien, clique **Deploy**.
Le premier déploiement peut afficher « Boutique en maintenance » : c’est normal tant que la base n’est pas branchée.

**Option B, en ligne de commande** : dans ce dossier, `npx vercel` puis `npx vercel --prod`.

### 2. Brancher la base de données
Projet Vercel > onglet **Storage** > **Create Database** > **Neon (Postgres)** > crée-la en région Europe (Frankfurt) > **Connect** au projet.
→ La variable `DATABASE_URL` est ajoutée automatiquement.

### 3. Brancher le stockage des fichiers (zips + images)
Toujours dans **Storage** > **Create** > **Blob** > crée le store > **Connect** au projet.
→ La variable `BLOB_READ_WRITE_TOKEN` est ajoutée automatiquement.

### 4. Créer le compte Stripe
1. Crée un compte sur [stripe.com](https://dashboard.stripe.com/register) (il faudra un statut pour vendre, par exemple micro-entreprise, et un IBAN pour être payé).
2. **Développeurs > Clés API** : copie la **clé secrète** (`sk_test_…` pour tester, `sk_live_…` pour de vrai).
3. **Développeurs > Webhooks > Ajouter un endpoint** :
   - URL : `https://TON-SITE.vercel.app/api/stripe/webhook`
   - Événements : `checkout.session.completed`, `checkout.session.async_payment_succeeded`, `charge.refunded`
   - Copie le **secret de signature** (`whsec_…`).

### 5. Ajouter les variables
Projet Vercel > **Settings > Environment Variables** :

| Nom | Valeur |
|---|---|
| `STRIPE_SECRET_KEY` | la clé secrète Stripe |
| `STRIPE_WEBHOOK_SECRET` | le `whsec_…` du webhook |
| `ADMIN_USERS` | `b9r:motdepasse1,lennenzo:motdepasse2` (vos identifiants admin) |
| `ADMIN_SECRET` | une longue phrase au hasard (32 caractères ou plus) |
| `SITE_URL` | `https://TON-SITE.vercel.app` (ou ton nom de domaine), sans `/` à la fin |
| `NEXT_PUBLIC_DISCORD_URL` | lien d’invitation du Discord (facultatif, par défaut https://discord.gg/m9pXzKJ8Br) |
| `DISCORD_WEBHOOK_CATALOGUE` | URL du webhook du salon catalogue (facultatif) |
| `DISCORD_WEBHOOK_VENTES` | URL du webhook du salon staff des ventes (facultatif) |

Puis **Deployments > ⋯ > Redeploy** pour prendre les variables en compte.

### 6. C’est parti
- Va sur `https://TON-SITE.vercel.app/admin`, connecte-toi, ajoute vos scripts (nom, prix, zip, images).
- Le tableau de bord indique en vert ce qui est bien configuré.
- **Test** : avec une clé `sk_test_…`, paie avec la carte `4242 4242 4242 4242`, date future, CVC au choix. Tu dois arriver sur la page de téléchargement.
- Pour passer en réel : remplace par la clé `sk_live_…` et recrée le webhook en mode live (nouveau `whsec_…`).

### Nom de domaine (facultatif)
Vercel > Settings > **Domains** > ajoute ton domaine et suis les instructions DNS. Pense à mettre à jour `SITE_URL` et l’URL du webhook Stripe.

---

## Comment ça marche
- **Prix** : toujours relus dans la base au moment du paiement (impossible de les modifier depuis le navigateur).
- **Après paiement** : le client arrive sur `/commande/<code>`, sa page de téléchargement à vie. Le code est aussi visible dans l’admin (*Commandes > Ouvrir*) si un client le perd.
- **Codes promo** : à créer dans Stripe (*Produits > Coupons*, puis *Codes promotionnels*) ; le champ apparaît sur la page de paiement.
- **Remboursement** : depuis Stripe ; la commande passe en « Remboursée » et les téléchargements sont coupés.
- **Supprimer un script déjà vendu** : il est seulement masqué, pour que les acheteurs gardent leur téléchargement.
- **Fichiers** : les zips sont stockés avec un nom aléatoire impossible à deviner et ne sont jamais affichés sur le site ; le lien n’est donné qu’après achat.

## Stickers
- **Sur les scripts** : dans l’admin, coche jusqu’à 4 stickers par script (Nouveau, Best-seller, Populaire, Exclusif, Édition Noël, Offre limitée, Mise à jour, 0.00 ms, MAJ à vie, 100 % FR, Bientôt). Le sticker « -X % » s’ajoute tout seul quand un prix barré est rempli. Ils s’affichent sur les cartes, la fiche du script et le message Discord.
- **Déco de Noël** (HO HO HO, sucre d’orge, cadeau, étoile, flocon, « FiveM Ready », « Fait main par B9R & Lennenzo ») : bouton Affichés/Masqués sur le tableau de bord de l’admin.

## Liaison avec le Discord
Sur Discord : *Paramètres du salon > Intégrations > Webhooks > Nouveau webhook > Copier l’URL du webhook*, puis colle-la dans la variable Vercel correspondante et Redeploy.
- **Salon catalogue** (`DISCORD_WEBHOOK_CATALOGUE`) : chaque script publié dans l’admin y est posté (image, prix, framework, bouton d’achat). Modifier le script met le message à jour ; le masquer ou le supprimer retire le message. Bouton « Republier tout le catalogue » sur le tableau de bord.
- **Salon ventes** (`DISCORD_WEBHOOK_VENTES`, à garder privé staff) : chaque vente y est annoncée (montant, scripts, e-mail masqué, lien de la commande).

## Licences (1 achat = 1 serveur)
- Chaque script acheté reçoit une clé `B9R-XXXX-XXXX-XXXX-XXXX`, affichée sur la page de commande du client.
- Rien à préparer : mets le zip normal du script dans l'admin. Au téléchargement, le site ajoute tout seul `licence_b9r.lua` (brouillé, avec la clé de l'acheteur dedans) à côté de chaque `fxmanifest.lua` et la ligne `server_script 'licence_b9r.lua'`. Le client n'a rien à copier. Un zip sans `fxmanifest.lua` est envoyé tel quel. Un zip de plus de 4 Mo est préparé une fois dans Blob (`telechargements/`) puis réutilisé.
- `Config.Licence = '...'` dans le config.lua (ou la convar `<ressource>_licence`) reste possible pour mettre une autre clé, par exemple une licence offerte.
- Le module Lua `licence_b9r` appelle `POST /api/licence/verify` au démarrage du script : la 1re IP est liée à la clé, une autre IP est refusée et le script s'arrête.
- Admin > Licences : réinitialiser le serveur, bloquer/débloquer, offrir une clé, voir les démarrages refusés. Un remboursement Stripe bloque les clés de la commande.
- Le champ « Ressource » du script dans l'admin doit être le nom donné à `proteger.py`.

## À compléter avant d’ouvrir
- La page `/cgv` (identité du vendeur, licence, remboursements) : fichier `app/(boutique)/cgv/page.js`.

## Tester en local
```
cp .env.example .env.local   # puis remplis-le
npm install
npm run dev                  # http://localhost:3000
```
