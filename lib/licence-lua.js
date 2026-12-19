import crypto from 'node:crypto';
import { readZip, readEntry, writeZip } from './zip-patch';

// Module licence_b9r ajouté tout seul dans chaque script téléchargé, avec la clé de l'acheteur
// déjà dedans : le client n'a rien à copier. Config.Licence (config.lua) ou la convar
// <ressource>_licence restent possibles pour mettre une autre clé (licence offerte, etc.).
const SITE = (process.env.SITE_URL || 'https://boutique-le-et-b9.vercel.app').replace(/\/$/, '');
const HOST = SITE.replace(/^https?:\/\//, '');

const LUA = `-- =====================================================================
--  licence_b9r · B9R & Lennenzo Script
--  Vérifie la clé de licence au démarrage du script.
--  1 clé = 1 serveur : la clé se lie au premier serveur qui la lance.
-- =====================================================================
local PRODUIT = '__PRODUIT__'
local CLE     = '__CLE__'
local SITE    = '__SITE__/api/licence/verify'
local RES     = GetCurrentResourceName()
local ESSAIS  = 5
local RECHECK = 6 * 3600 * 1000

local function log(color, msg)
  print(('^%d[%s · licence]^7 %s'):format(color, RES, msg))
end

local function arreter(raison)
  log(1, '^1' .. raison .. '^7')
  log(1, 'Le script est arrêté. Clés et support : __HOST__')
  SetTimeout(500, function()
    if not pcall(StopResource, RES) or GetResourceState(RES) == 'started' then
      ExecuteCommand('stop ' .. RES)
    end
  end)
end

local function cle()
  local c = (Config and Config.Licence) or ''
  if tostring(c):gsub('%s', '') == '' then c = GetConvar(RES .. '_licence', '') end
  if tostring(c):gsub('%s', '') == '' then c = CLE end
  return (tostring(c or ''):gsub('%s', ''):upper())
end

local function nonce()
  local t = {}
  for i = 1, 24 do t[i] = string.char(math.random(97, 122)) end
  return table.concat(t) .. tostring(os.time())
end

local function verifier(cb)
  local k, n = cle(), nonce()
  if k == '' then return cb('refus', 'Aucune clé de licence. Télécharge le script depuis ta page de commande.') end
  local corps = json.encode({ key = k, product = PRODUIT, nonce = n, hostname = GetConvar('sv_hostname', '') })
  PerformHttpRequest(SITE, function(code, texte)
    if code ~= 200 or not texte then return cb('reseau', 'site injoignable (code ' .. tostring(code) .. ')') end
    local ok, r = pcall(json.decode, texte)
    if not ok or type(r) ~= 'table' then return cb('reseau', 'réponse illisible') end
    if r.nonce ~= n then return cb('reseau', 'réponse invalide') end
    if r.ok == true and r.key == k then return cb('ok', r.message or 'Licence valide') end
    cb('refus', r.message or 'Licence refusée')
  end, 'POST', corps, { ['Content-Type'] = 'application/json' })
end

CreateThread(function()
  Wait(1000)
  math.randomseed(os.time() + GetGameTimer())
  local valide = false
  for essai = 1, ESSAIS do
    local fin, etat, msg = false
    verifier(function(e, m) etat, msg, fin = e, m, true end)
    while not fin do Wait(100) end
    if etat == 'ok' then valide = true; log(2, msg); break end
    if etat == 'refus' then return arreter(msg) end
    log(3, ('Vérification impossible (%s), nouvel essai %d/%d…'):format(msg, essai, ESSAIS))
    Wait(10000)
  end
  if not valide then return arreter('Impossible de vérifier la licence (pas d’accès au site).') end
  while true do
    Wait(RECHECK)
    verifier(function(e, m) if e == 'refus' then arreter(m) end end)
  end
end)
`;

// Même brouillage que proteger.py : code XOR avec une clé aléatoire, noms illisibles.
function brouiller(src) {
  const code = Buffer.from(src, 'utf8');
  const k = Array.from({ length: 17 }, () => crypto.randomInt(1, 256));
  const data = Array.from(code, (b, i) => b ^ k[i % k.length]).join(',');
  const used = new Set();
  const v = () => {
    let s;
    do { s = '_' + Array.from({ length: 10 }, () => 'lIl1'[crypto.randomInt(4)]).join(''); } while (used.has(s));
    used.add(s);
    return s;
  };
  const [d, c, o, i, ch, x] = [v(), v(), v(), v(), v(), v()];
  return (
    '-- licence_b9r · B9R & Lennenzo Script · ne pas modifier\n' +
    `local ${d}={${data}} local ${c}={${k.join(',')}} local ${o}={} local ${ch}=string.char\n` +
    `for ${i}=1,#${d} do local ${x}=${d}[${i}]~${c}[(${i}-1)%#${c}+1] ${o}[${i}]=${ch}(${x}) end\n` +
    `return assert(load(table.concat(${o}),'@licence_b9r','t'))()\n`
  );
}

const safe = (s, re) => String(s || '').replace(re, '');

export function licenceLua({ product, key }) {
  const src = LUA
    .replace('__PRODUIT__', safe(product, /[^A-Za-z0-9_.\-]/g).toLowerCase())
    .replace('__CLE__', safe(key, /[^A-Z0-9\-]/g))
    .replace('__SITE__', safe(SITE, /['\\\n]/g))
    .replace('__HOST__', safe(HOST, /['\\\n]/g));
  return Buffer.from(brouiller(src), 'utf8');
}

const MANIFEST_LINE = "\n\n-- Licence B9R & Lennenzo Script (ajoutée automatiquement au téléchargement)\nserver_script 'licence_b9r.lua'\n";

// Ajoute licence_b9r.lua (avec la clé) à côté de chaque fxmanifest.lua du zip et le déclare.
// Renvoie null si le zip n'est pas un script FiveM (pas de fxmanifest.lua) ou illisible.
export function addLicenceToZip(buf, { product, key }) {
  const zip = readZip(buf);
  if (!zip) return null;
  const manifests = zip.entries.filter((e) =>
    /(^|\/)fxmanifest\.lua$/i.test(e.name) && !/(^|\/)(__MACOSX|node_modules)\//.test(e.name));
  if (!manifests.length) return null;
  const changes = {};
  for (const m of manifests) {
    const dir = m.name.slice(0, m.name.length - 'fxmanifest.lua'.length);
    let txt = readEntry(zip, m).toString('utf8');
    if (!/['"]licence_b9r\.lua['"]/.test(txt)) {
      changes[m.name] = Buffer.from(txt.replace(/\s*$/, '') + MANIFEST_LINE, 'utf8');
    }
    // Remplace une éventuelle ancienne copie (dans n'importe quelle casse) par celle du client.
    const old = zip.entries.find((e) => e.name.toLowerCase() === (dir + 'licence_b9r.lua').toLowerCase());
    changes[old ? old.name : dir + 'licence_b9r.lua'] = licenceLua({ product, key });
  }
  return writeZip(zip, changes);
}
