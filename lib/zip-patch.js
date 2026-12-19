import zlib from 'node:zlib';

// Petit éditeur de zip sans dépendance : les fichiers non modifiés sont recopiés tels quels
// (pas de décompression), seuls les fichiers ajoutés ou remplacés sont recompressés.
// Gère les zips classiques (pas de zip64, ce qui couvre les scripts FiveM).

const SIG_EOCD = 0x06054b50;
const SIG_CEN = 0x02014b50;
const SIG_LOC = 0x04034b50;

let CRC_TABLE;
function crc32(buf) {
  if (!CRC_TABLE) {
    CRC_TABLE = new Uint32Array(256);
    for (let n = 0; n < 256; n++) {
      let c = n;
      for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
      CRC_TABLE[n] = c >>> 0;
    }
  }
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function dosTime(d = new Date()) {
  const time = (d.getHours() << 11) | (d.getMinutes() << 5) | Math.floor(d.getSeconds() / 2);
  const date = ((d.getFullYear() - 1980) << 9) | ((d.getMonth() + 1) << 5) | d.getDate();
  return { time, date };
}

// Lit la liste des fichiers d'un zip. Renvoie null si le zip n'est pas lisible ici.
export function readZip(buf) {
  let eocd = -1;
  for (let i = buf.length - 22; i >= Math.max(0, buf.length - 22 - 65535); i--) {
    if (buf.readUInt32LE(i) === SIG_EOCD) { eocd = i; break; }
  }
  if (eocd < 0) return null;
  const count = buf.readUInt16LE(eocd + 10);
  const cenSize = buf.readUInt32LE(eocd + 12);
  const cenOff = buf.readUInt32LE(eocd + 16);
  if (count === 0xffff || cenOff === 0xffffffff || cenOff + cenSize > buf.length) return null; // zip64
  const entries = [];
  let p = cenOff;
  for (let i = 0; i < count; i++) {
    if (buf.readUInt32LE(p) !== SIG_CEN) return null;
    const flags = buf.readUInt16LE(p + 8);
    const method = buf.readUInt16LE(p + 10);
    const csize = buf.readUInt32LE(p + 20);
    const nameLen = buf.readUInt16LE(p + 28);
    const extraLen = buf.readUInt16LE(p + 30);
    const commentLen = buf.readUInt16LE(p + 32);
    const offset = buf.readUInt32LE(p + 42);
    const nameBuf = buf.subarray(p + 46, p + 46 + nameLen);
    const name = nameBuf.toString(flags & 0x800 ? 'utf8' : 'latin1');
    const cenLen = 46 + nameLen + extraLen + commentLen;
    entries.push({ name, method, csize, offset, cen: buf.subarray(p, p + cenLen) });
    p += cenLen;
  }
  // Fin de chaque fichier = début du suivant (inclut un éventuel descripteur de données).
  const sorted = [...entries].sort((a, b) => a.offset - b.offset);
  sorted.forEach((e, i) => { e.end = i + 1 < sorted.length ? sorted[i + 1].offset : cenOff; });
  return { buf, entries };
}

// Contenu décompressé d'un fichier du zip.
export function readEntry(zip, e) {
  const b = zip.buf;
  if (b.readUInt32LE(e.offset) !== SIG_LOC) throw new Error('zip abîmé');
  const start = e.offset + 30 + b.readUInt16LE(e.offset + 26) + b.readUInt16LE(e.offset + 28);
  const data = b.subarray(start, start + e.csize);
  if (e.method === 0) return Buffer.from(data);
  if (e.method === 8) return zlib.inflateRawSync(data);
  throw new Error('compression non gérée');
}

// Recrée le zip : `changes` = { 'chemin/fichier': Buffer } (ajout ou remplacement).
export function writeZip(zip, changes) {
  const parts = [];
  const cens = [];
  let off = 0;
  const replaced = new Set(Object.keys(changes));
  for (const e of zip.entries) {
    if (replaced.has(e.name)) continue;
    const raw = zip.buf.subarray(e.offset, e.end);
    const cen = Buffer.from(e.cen);
    cen.writeUInt32LE(off, 42);
    parts.push(raw);
    cens.push(cen);
    off += raw.length;
  }
  const { time, date } = dosTime();
  for (const [name, content] of Object.entries(changes)) {
    const nameBuf = Buffer.from(name, 'utf8');
    const data = zlib.deflateRawSync(content, { level: 9 });
    const crc = crc32(content);
    const loc = Buffer.alloc(30);
    loc.writeUInt32LE(SIG_LOC, 0);
    loc.writeUInt16LE(20, 4);
    loc.writeUInt16LE(0x800, 6);
    loc.writeUInt16LE(8, 8);
    loc.writeUInt16LE(time, 10);
    loc.writeUInt16LE(date, 12);
    loc.writeUInt32LE(crc, 14);
    loc.writeUInt32LE(data.length, 18);
    loc.writeUInt32LE(content.length, 22);
    loc.writeUInt16LE(nameBuf.length, 26);
    loc.writeUInt16LE(0, 28);
    const cen = Buffer.alloc(46);
    cen.writeUInt32LE(SIG_CEN, 0);
    cen.writeUInt16LE(20, 4);
    cen.writeUInt16LE(20, 6);
    cen.writeUInt16LE(0x800, 8);
    cen.writeUInt16LE(8, 10);
    cen.writeUInt16LE(time, 12);
    cen.writeUInt16LE(date, 14);
    cen.writeUInt32LE(crc, 16);
    cen.writeUInt32LE(data.length, 20);
    cen.writeUInt32LE(content.length, 24);
    cen.writeUInt16LE(nameBuf.length, 28);
    cen.writeUInt32LE(off, 42);
    parts.push(loc, nameBuf, data);
    cens.push(Buffer.concat([cen, nameBuf]));
    off += 30 + nameBuf.length + data.length;
  }
  const cenBuf = Buffer.concat(cens);
  const eocd = Buffer.alloc(22);
  eocd.writeUInt32LE(SIG_EOCD, 0);
  eocd.writeUInt16LE(cens.length, 8);
  eocd.writeUInt16LE(cens.length, 10);
  eocd.writeUInt32LE(cenBuf.length, 12);
  eocd.writeUInt32LE(off, 16);
  return Buffer.concat([...parts, cenBuf, eocd]);
}
