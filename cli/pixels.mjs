// Os pontos de uma imagem PNG ou JPG, em pequeno: chega para lhe tirar as cores, e não precisa de instalar nada.
import { inflateSync } from 'node:zlib';

function png(b) {
    let at = 8, info, table, clear; const parts = [];
    while (at < b.length) { const size = b.readUInt32BE(at), kind = b.toString('latin1', at + 4, at + 8), body = b.subarray(at + 8, at + 8 + size); if (kind === 'IHDR') info = { w: body.readUInt32BE(0), h: body.readUInt32BE(4), bits: body[8], type: body[9], lace: body[12] }; if (kind === 'PLTE') table = body; if (kind === 'tRNS') clear = body; if (kind === 'IDAT') parts.push(body); at += size + 12; }
    if (info.lace || info.w * info.h > 6e7) throw new Error('png');
    const { w, h, bits, type } = info, channels = { 0: 1, 2: 3, 3: 1, 4: 2, 6: 4 }[type], unit = Math.max(1, channels * bits / 8), line = Math.ceil(w * channels * bits / 8), raw = inflateSync(Buffer.concat(parts)), step = Math.max(1, Math.ceil(Math.sqrt(w * h / 40000))), out = [];
    let before = Buffer.alloc(line);
    for (let y = 0; y < h; y++) {
        const start = y * (line + 1), filter = raw[start], row = raw.subarray(start + 1, start + 1 + line);
        for (let i = 0; i < line; i++) { const a = i >= unit ? row[i - unit] : 0, u = before[i], c = i >= unit ? before[i - unit] : 0; let add = 0; if (filter === 1) add = a; else if (filter === 2) add = u; else if (filter === 3) add = a + u >> 1; else if (filter === 4) { const p = a + u - c, x = Math.abs(p - a), z = Math.abs(p - u), q = Math.abs(p - c); add = x <= z && x <= q ? a : z <= q ? u : c; } row[i] = row[i] + add & 255; }
        before = row;
        if (y % step) continue;
        const read = n => bits === 8 ? row[n] : bits === 16 ? row[n * 2] : (row[n * bits >> 3] >> 8 - bits - (n * bits & 7) & (1 << bits) - 1);
        for (let x = 0; x < w; x += step) {
            const n = x * channels, v = read(n);
            if (type === 3) out.push(table[v * 3], table[v * 3 + 1], table[v * 3 + 2], clear?.[v] ?? 255);
            else if (channels < 3) { const g = bits < 8 ? v * 255 / ((1 << bits) - 1) : v; out.push(g, g, g, channels === 2 ? read(n + 1) : 255); }
            else out.push(v, read(n + 1), read(n + 2), channels === 4 ? read(n + 3) : 255);
        }
    }
    return out;
}
/** Só lê a cor média de cada quadrado de 8 por 8, que é o primeiro número de cada um. Serve para os normais e para os progressivos. */
function jpg(b) {
    const quant = {}, trees = {}, parts = {}; let at = 2, info, every = 0;
    while (at < b.length) {
        if (b[at] !== 0xff) { at++; continue; }
        const mark = b[at + 1]; if (mark === 0xff || mark === 0 || mark >= 0xd0 && mark <= 0xd8) { at += mark === 0xff ? 1 : 2; continue; }
        if (mark === 0xd9) break;
        const size = b.readUInt16BE(at + 2), body = b.subarray(at + 4, at + 2 + size); at += 2 + size;
        if (mark === 0xdb) for (let i = 0; i < body.length;) { const wide = body[i] >> 4, id = body[i] & 15; quant[id] = wide ? body.readUInt16BE(i + 1) : body[i + 1]; i += 1 + 64 * (wide + 1); }
        if (mark === 0xdd) every = body.readUInt16BE(0);
        if (mark === 0xc4) for (let i = 0; i < body.length;) { const id = body[i], counts = body.subarray(i + 1, i + 17), codes = new Map(); let code = 0, k = i + 17; for (let l = 1; l <= 16; l++) { for (let n = 0; n < counts[l - 1]; n++) codes.set(l << 16 | code++, body[k++]); code <<= 1; } trees[id] = codes; i = k; }
        if ([0xc0, 0xc1, 0xc2].includes(mark)) { info = { slow: mark === 0xc2, h: body.readUInt16BE(1), w: body.readUInt16BE(3) }; for (let i = 0; i < body[5]; i++) parts[body[6 + i * 3]] = { across: body[7 + i * 3] >> 4, down: body[7 + i * 3] & 15, q: body[8 + i * 3], order: i }; }
        if (mark !== 0xda) continue;
        const list = Array.from({ length: body[0] }, (_, i) => ({ ...parts[body[1 + i * 2]], dc: body[2 + i * 2] >> 4, ac: body[2 + i * 2] & 15, last: 0 })), tail = body.subarray(1 + body[0] * 2), shift = info.slow ? tail[2] & 15 : 0;
        if (info.slow && (tail[0] !== 0 || tail[2] >> 4) || list.length !== Object.keys(parts).length) { if (info.slow) continue; throw new Error('jpg'); }
        const mx = Math.max(...list.map(c => c.across)), my = Math.max(...list.map(c => c.down)), cols = Math.ceil(info.w / 8 / mx), rows = Math.ceil(info.h / 8 / my), out = [], step = Math.max(1, Math.floor(Math.sqrt(cols * rows / 40000)));
        let bits = 0, left = 0;
        const bit = () => { if (!left) { bits = b[at++] ?? 0; if (bits === 0xff) { if (b[at] === 0) at++; else { at--; bits = 0; } } left = 8; } return bits >> --left & 1; };
        const take = n => { let v = 0; while (n--) v = v << 1 | bit(); return v; }, code = tree => { let v = 0; for (let l = 1; l <= 16; l++) { v = v << 1 | bit(); const found = tree.get(l << 16 | v); if (found !== undefined) return found; } throw new Error('jpg'); };
        for (let n = 0; n < cols * rows; n++) {
            if (every && n && n % every === 0) { left = 0; while (at < b.length && !(b[at] === 0xff && b[at + 1] >= 0xd0 && b[at + 1] <= 0xd7)) at++; at += 2; for (const c of list) c.last = 0; }
            const mean = list.map(c => { let sum = 0; for (let k = 0; k < c.across * c.down; k++) { const s = code(trees[c.dc]); let v = take(s); if (s && v < 1 << s - 1) v -= (1 << s) - 1; c.last += v; sum += c.last; if (!info.slow) for (let i = 1; i < 64; i++) { const rs = code(trees[16 + c.ac]); if (!rs) break; if (rs === 0xf0) { i += 15; continue; } i += rs >> 4; take(rs & 15); } } return sum / (c.across * c.down) * (1 << shift) * quant[c.q] / 8 + 128; });
            if (n % cols % step || Math.floor(n / cols) % step) continue;
            const [y, u = 128, v = 128] = mean; out.push(...[y + 1.402 * (v - 128), y - 0.344 * (u - 128) - 0.714 * (v - 128), y + 1.772 * (u - 128)].map(x => Math.min(255, Math.max(0, Math.round(x)))), 255);
        }
        return out;
    }
    throw new Error('jpg');
}
export const pixels = b => b.readUInt32BE(0) === 0x89504e47 ? png(b) : b.readUInt16BE(0) === 0xffd8 ? jpg(b) : null;
