// O tamanho de uma imagem PNG, JPG, WebP, GIF ou SVG, sem a abrir toda.
export function sizeOf(b) {
    if (b.length > 24 && b.readUInt32BE(0) === 0x89504e47) return [b.readUInt32BE(16), b.readUInt32BE(20)];
    if (b.toString('latin1', 0, 4) === 'RIFF' && b.toString('latin1', 8, 12) === 'WEBP') {
        const kind = b.toString('latin1', 12, 16);
        if (kind === 'VP8X') return [b.readUIntLE(24, 3) + 1, b.readUIntLE(27, 3) + 1];
        if (kind === 'VP8L') { const v = b.readUInt32LE(21); return [(v & 0x3fff) + 1, (v >>> 14 & 0x3fff) + 1]; }
        return [b.readUInt16LE(26) & 0x3fff, b.readUInt16LE(28) & 0x3fff];
    }
    if (b[0] === 0xff && b[1] === 0xd8) for (let i = 2; i + 9 < b.length;) {
        if (b[i] !== 0xff) { i++; continue; }
        const mark = b[i + 1];
        if (mark >= 0xc0 && mark <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(mark)) return [b.readUInt16BE(i + 7), b.readUInt16BE(i + 5)];
        i += mark === 0xff ? 1 : mark === 0x01 || mark >= 0xd0 && mark <= 0xd8 ? 2 : 2 + b.readUInt16BE(i + 2);
    }
    if (b.toString('latin1', 0, 3) === 'GIF') return [b.readUInt16LE(6), b.readUInt16LE(8)];
    const svg = /<svg[^>]*>/.exec(b.toString('utf8', 0, 4096))?.[0], box = /viewBox="[\s\d.-]*?([\d.]+)[\s,]+([\d.]+)\s*"/.exec(svg ?? '');
    return box ? [Math.round(box[1]), Math.round(box[2])] : null;
}
