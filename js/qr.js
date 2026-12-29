/* NOOR AL-WAQT V2 — Pure Offline QR Code Generator (Byte Mode, ECC M, Versions 1..10) */
(function () {
  'use strict';

  // GF(256) exp/log tables with primitive polynomial 0x11D
  const EXP = new Uint8Array(512);
  const LOG = new Uint8Array(256);
  let x = 1;
  for (let i = 0; i < 255; i++) {
    EXP[i] = x;
    LOG[x] = i;
    x <<= 1;
    if (x & 0x100) x ^= 0x11d;
  }
  for (let i = 255; i < 512; i++) EXP[i] = EXP[i - 255];

  function gfMul(a, b) {
    if (a === 0 || b === 0) return 0;
    return EXP[LOG[a] + LOG[b]];
  }

  function polyMul(p, q) {
    const out = new Uint8Array(p.length + q.length - 1);
    for (let i = 0; i < p.length; i++) {
      for (let j = 0; j < q.length; j++) {
        out[i + j] ^= gfMul(p[i], q[j]);
      }
    }
    return out;
  }

  function rsGeneratorPoly(degree) {
    let g = new Uint8Array([1]);
    for (let i = 0; i < degree; i++) {
      g = polyMul(g, new Uint8Array([1, EXP[i]]));
    }
    return g;
  }

  function rsCompute(data, ecLen) {
    const gen = rsGeneratorPoly(ecLen);
    const res = new Uint8Array(data.length + ecLen);
    res.set(data, 0);
    for (let i = 0; i < data.length; i++) {
      const factor = res[i];
      if (factor !== 0) {
        for (let j = 0; j < gen.length; j++) {
          res[i + j] ^= gfMul(gen[j], factor);
        }
      }
    }
    return res.slice(data.length);
  }

  // Version specs for ECC Level M (ISO/IEC 18004 Table 9):
  // [version, ecPerBlock, g1Blocks, g1Data, g2Blocks, g2Data, alignCenters]
  const SPECS_M = [
    null,
    { v: 1, ec: 10, g1: 1, d1: 16, g2: 0, d2: 0, align: [] },
    { v: 2, ec: 16, g1: 1, d1: 28, g2: 0, d2: 0, align: [6, 18] },
    { v: 3, ec: 26, g1: 1, d1: 44, g2: 0, d2: 0, align: [6, 22] },
    { v: 4, ec: 18, g1: 2, d1: 32, g2: 0, d2: 0, align: [6, 26] },
    { v: 5, ec: 24, g1: 2, d1: 43, g2: 0, d2: 0, align: [6, 30] },
    { v: 6, ec: 16, g1: 4, d1: 27, g2: 0, d2: 0, align: [6, 34] },
    { v: 7, ec: 18, g1: 4, d1: 31, g2: 0, d2: 0, align: [6, 22, 38] },
    { v: 8, ec: 22, g1: 2, d1: 38, g2: 2, d2: 39, align: [6, 24, 42] },
    { v: 9, ec: 22, g1: 3, d1: 36, g2: 2, d2: 37, align: [6, 26, 46] },
    { v: 10, ec: 26, g1: 4, d1: 43, g2: 1, d2: 44, align: [6, 28, 50] }
  ];

  // Remainder bits per version
  const REM_BITS = [0, 0, 7, 7, 7, 7, 7, 0, 0, 0, 0];

  function utf8Bytes(str) {
    if (typeof TextEncoder !== 'undefined') {
      return Array.from(new TextEncoder().encode(String(str)));
    }
    const out = [];
    for (let i = 0; i < str.length; i++) {
      let c = str.charCodeAt(i);
      if (c < 0x80) out.push(c);
      else if (c < 0x800) { out.push(0xc0 | (c >> 6), 0x80 | (c & 0x3f)); }
      else { out.push(0xe0 | (c >> 12), 0x80 | ((c >> 6) & 0x3f), 0x80 | (c & 0x3f)); }
    }
    return out;
  }

  function pickSpec(byteLen) {
    for (let v = 1; v <= 10; v++) {
      const s = SPECS_M[v];
      const totalData = s.g1 * s.d1 + s.g2 * s.d2;
      const ccBits = v <= 9 ? 8 : 16;
      const headerBits = 4 + ccBits;
      const capacity = Math.floor((totalData * 8 - headerBits) / 8);
      if (byteLen <= capacity) return s;
    }
    return null;
  }

  function buildCodewords(bytes, spec) {
    const totalData = spec.g1 * spec.d1 + spec.g2 * spec.d2;
    const bits = [];
    const pushBits = (val, len) => {
      for (let i = len - 1; i >= 0; i--) bits.push((val >> i) & 1);
    };

    // Byte mode indicator 0100
    pushBits(0b0100, 4);
    pushBits(bytes.length, spec.v <= 9 ? 8 : 16);
    bytes.forEach((b) => pushBits(b, 8));

    // Terminator up to 4 zero bits
    const maxBits = totalData * 8;
    const term = Math.min(4, maxBits - bits.length);
    for (let i = 0; i < term; i++) bits.push(0);

    // Byte align
    while (bits.length % 8 !== 0) bits.push(0);

    const data = [];
    for (let i = 0; i < bits.length; i += 8) {
      let byte = 0;
      for (let j = 0; j < 8; j++) byte = (byte << 1) | bits[i + j];
      data.push(byte);
    }

    // Pad bytes 0xEC, 0x11
    let padToggle = true;
    while (data.length < totalData) {
      data.push(padToggle ? 0xec : 0x11);
      padToggle = !padToggle;
    }

    // Split into blocks + compute RS ECC
    const blocks = [];
    let offset = 0;
    for (let i = 0; i < spec.g1; i++) {
      const d = Uint8Array.from(data.slice(offset, offset + spec.d1));
      offset += spec.d1;
      blocks.push({ d, e: rsCompute(d, spec.ec) });
    }
    for (let i = 0; i < spec.g2; i++) {
      const d = Uint8Array.from(data.slice(offset, offset + spec.d2));
      offset += spec.d2;
      blocks.push({ d, e: rsCompute(d, spec.ec) });
    }

    // Interleave data then ECC
    const finalBits = [];
    const pushByte = (b) => {
      for (let i = 7; i >= 0; i--) finalBits.push((b >> i) & 1);
    };

    const maxD = Math.max(spec.d1, spec.d2);
    for (let i = 0; i < maxD; i++) {
      blocks.forEach((b) => { if (i < b.d.length) pushByte(b.d[i]); });
    }
    for (let i = 0; i < spec.ec; i++) {
      blocks.forEach((b) => pushByte(b.e[i]));
    }
    for (let i = 0; i < REM_BITS[spec.v]; i++) finalBits.push(0);
    return finalBits;
  }

  function makeMatrix(size) {
    return Array.from({ length: size }, () => new Int8Array(size).fill(-1));
  }

  function setModule(m, r, c, val, reserved) {
    if (r < 0 || c < 0 || r >= m.length || c >= m.length) return;
    m[r][c] = val ? 1 : 0;
    if (reserved) reserved[r][c] = 1;
  }

  function drawFinder(m, res, r0, c0) {
    for (let r = -1; r <= 7; r++) {
      for (let c = -1; c <= 7; c++) {
        const rr = r0 + r;
        const cc = c0 + c;
        if (rr < 0 || cc < 0 || rr >= m.length || cc >= m.length) continue;
        const inOuter = r >= 0 && r <= 6 && c >= 0 && c <= 6;
        const isBlack =
          inOuter &&
          (r === 0 || r === 6 || c === 0 || c === 6 || (r >= 2 && r <= 4 && c >= 2 && c <= 4));
        setModule(m, rr, cc, isBlack ? 1 : 0, res);
      }
    }
  }

  function drawAlignment(m, res, r0, c0) {
    for (let r = -2; r <= 2; r++) {
      for (let c = -2; c <= 2; c++) {
        const black = Math.max(Math.abs(r), Math.abs(c)) !== 1;
        setModule(m, r0 + r, c0 + c, black ? 1 : 0, res);
      }
    }
  }

  function bchFormat(maskId) {
    // ECC Level M = 00
    const data = (0b00 << 3) | (maskId & 0x7);
    let rem = data << 10;
    const poly = 0x537;
    for (let i = 14; i >= 10; i--) {
      if ((rem >> i) & 1) rem ^= poly << (i - 10);
    }
    return ((data << 10) | rem) ^ 0x5412;
  }

  function bchVersion(version) {
    let rem = version << 12;
    const poly = 0x1f25;
    for (let i = 17; i >= 12; i--) {
      if ((rem >> i) & 1) rem ^= poly << (i - 12);
    }
    return (version << 12) | rem;
  }

  function applyFormat(m, maskId) {
    const size = m.length;
    const bits = bchFormat(maskId);
    for (let i = 0; i < 15; i++) {
      const bit = (bits >> i) & 1;
      // Vertical top-left / bottom-left
      if (i < 6) m[i][8] = bit;
      else if (i < 8) m[i + 1][8] = bit;
      else m[size - 15 + i][8] = bit;
      // Horizontal top-left / top-right
      if (i < 8) m[8][size - i - 1] = bit;
      else if (i < 9) m[8][15 - i] = bit;
      else m[8][14 - i] = bit;
    }
  }

  function applyVersion(m, version) {
    if (version < 7) return;
    const size = m.length;
    const bits = bchVersion(version);
    for (let i = 0; i < 18; i++) {
      const bit = (bits >> i) & 1;
      const a = Math.floor(i / 3);
      const b = (i % 3) + size - 11;
      m[a][b] = bit;
      m[b][a] = bit;
    }
  }

  function maskBit(maskId, r, c) {
    switch (maskId) {
      case 0: return (r + c) % 2 === 0;
      case 1: return r % 2 === 0;
      case 2: return c % 3 === 0;
      case 3: return (r + c) % 3 === 0;
      case 4: return (Math.floor(r / 2) + Math.floor(c / 3)) % 2 === 0;
      case 5: return ((r * c) % 2) + ((r * c) % 3) === 0;
      case 6: return (((r * c) % 2) + ((r * c) % 3)) % 2 === 0;
      case 7: return (((r + c) % 2) + ((r * c) % 3)) % 2 === 0;
      default: return false;
    }
  }

  function penaltyScore(m) {
    const n = m.length;
    let score = 0;
    // Rule 1: runs of same color
    for (let r = 0; r < n; r++) {
      let run = 1;
      for (let c = 1; c < n; c++) {
        if (m[r][c] === m[r][c - 1]) {
          run++;
        } else {
          if (run >= 5) score += 3 + (run - 5);
          run = 1;
        }
      }
      if (run >= 5) score += 3 + (run - 5);
    }
    for (let c = 0; c < n; c++) {
      let run = 1;
      for (let r = 1; r < n; r++) {
        if (m[r][c] === m[r - 1][c]) {
          run++;
        } else {
          if (run >= 5) score += 3 + (run - 5);
          run = 1;
        }
      }
      if (run >= 5) score += 3 + (run - 5);
    }
    // Rule 2: 2x2 blocks
    for (let r = 0; r < n - 1; r++) {
      for (let c = 0; c < n - 1; c++) {
        const v = m[r][c];
        if (v === m[r][c + 1] && v === m[r + 1][c] && v === m[r + 1][c + 1]) score += 3;
      }
    }
    return score;
  }

  function generateMatrix(text) {
    const bytes = utf8Bytes(text);
    const spec = pickSpec(bytes.length);
    if (!spec) throw new Error('QR payload too long');
    const size = spec.v * 4 + 17;
    const base = makeMatrix(size);
    const res = makeMatrix(size);

    drawFinder(base, res, 0, 0);
    drawFinder(base, res, 0, size - 7);
    drawFinder(base, res, size - 7, 0);

    // Alignment patterns (skip corners overlapping finders)
    for (const r of spec.align) {
      for (const c of spec.align) {
        if ((r <= 8 && c <= 8) || (r <= 8 && c >= size - 9) || (r >= size - 9 && c <= 8)) continue;
        drawAlignment(base, res, r, c);
      }
    }

    // Timing patterns
    for (let i = 8; i < size - 8; i++) {
      setModule(base, 6, i, i % 2 === 0 ? 1 : 0, res);
      setModule(base, i, 6, i % 2 === 0 ? 1 : 0, res);
    }

    // Dark module + reserve format info
    setModule(base, size - 8, 8, 1, res);
    for (let i = 0; i < 9; i++) {
      if (res[8][i] === -1) res[8][i] = 1;
      if (res[i][8] === -1) res[i][8] = 1;
    }
    for (let i = 0; i < 8; i++) {
      res[8][size - 1 - i] = 1;
      res[size - 1 - i][8] = 1;
    }
    if (spec.v >= 7) {
      for (let i = 0; i < 6; i++) {
        for (let j = 0; j < 3; j++) {
          res[i][size - 11 + j] = 1;
          res[size - 11 + j][i] = 1;
        }
      }
    }

    // Place data codewords in zig-zag
    const bits = buildCodewords(bytes, spec);
    let bitIdx = 0;
    let upward = true;
    for (let c = size - 1; c > 0; c -= 2) {
      if (c === 6) c--;
      for (let i = 0; i < size; i++) {
        const r = upward ? size - 1 - i : i;
        for (let dc = 0; dc < 2; dc++) {
          const cc = c - dc;
          if (res[r][cc] !== -1) continue;
          base[r][cc] = bitIdx < bits.length ? bits[bitIdx++] : 0;
        }
      }
      upward = !upward;
    }

    // Pick lowest-penalty mask
    let bestMatrix = null;
    let bestScore = Infinity;
    for (let mask = 0; mask < 8; mask++) {
      const m = base.map((row) => Int8Array.from(row));
      for (let r = 0; r < size; r++) {
        for (let c = 0; c < size; c++) {
          if (res[r][c] === -1 && maskBit(mask, r, c)) {
            m[r][c] ^= 1;
          }
        }
      }
      applyFormat(m, mask);
      applyVersion(m, spec.v);
      const sc = penaltyScore(m);
      if (sc < bestScore) {
        bestScore = sc;
        bestMatrix = m;
      }
    }
    return bestMatrix;
  }

  function drawToCanvas(ctx, text, x0, y0, boxSize, fg = '#0b100e', bg = '#ffffff') {
    const matrix = generateMatrix(text);
    const n = matrix.length;
    const quiet = 2;
    const cell = boxSize / (n + quiet * 2);
    ctx.fillStyle = bg;
    ctx.fillRect(x0, y0, boxSize, boxSize);
    ctx.fillStyle = fg;
    for (let r = 0; r < n; r++) {
      for (let c = 0; c < n; c++) {
        if (matrix[r][c] === 1) {
          const px = x0 + (c + quiet) * cell;
          const py = y0 + (r + quiet) * cell;
          ctx.fillRect(px, py, Math.ceil(cell), Math.ceil(cell));
        }
      }
    }
  }

  window.NOOR_QR = { generateMatrix, drawToCanvas };
})();
