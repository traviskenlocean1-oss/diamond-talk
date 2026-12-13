// Rolex Day-Date 40, yellow gold, black stick dial, President bracelet: built in code (no bought/borrowed model).
// Proportions and finishes matched to Diamond Talk's own reel of this watch (assets/raw/src/13-daydate-black.mp4).
// Units are millimetres. Face normal is +Z, 12 o'clock is +Y, 3 o'clock is +X.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';

const TAU = Math.PI * 2;

// ---------- materials ----------
export function makeMaterials() {
  const gold = new THREE.Color().setRGB(1.0, 0.77, 0.35, THREE.LinearSRGBColorSpace); // 18k yellow, a touch paler than pure gold
  const M = {
    polished: new THREE.MeshPhysicalMaterial({ color: gold, metalness: 1, roughness: 0.11, envMapIntensity: 1 }),
    satin: new THREE.MeshPhysicalMaterial({ color: gold, metalness: 1, roughness: 0.3, anisotropy: 0.85, anisotropyRotation: 0, envMapIntensity: 1 }),
    applied: new THREE.MeshPhysicalMaterial({ color: gold, metalness: 1, roughness: 0.07, envMapIntensity: 1.15 }),
    lacquer: new THREE.MeshPhysicalMaterial({ color: 0x020202, metalness: 0, roughness: 0.5, specularIntensity: 0, clearcoat: 0.3, clearcoatRoughness: 0.03 }), // glossy black: only the sharp clear-coat reflects, no grey haze
    flange: new THREE.MeshPhysicalMaterial({ color: 0x050505, metalness: 0, roughness: 0.7 }),
    disc: new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.5, metalness: 0 }),
    glass: new THREE.MeshPhysicalMaterial({ color: 0xffffff, metalness: 0, roughness: 0, transmission: 1, thickness: 0.6, ior: 1.77, specularIntensity: 0.22, envMapIntensity: 0.6, transparent: false }),
    print: null, // set when the dial print texture is made
  };
  return M;
}

// ---------- 2D helpers ----------
// Rolex coronet, centred on x, base at y=0, width 1 unit (scale it)
function coronetShapes() {
  const shapes = [];
  const base = new THREE.Shape();
  base.moveTo(-0.40, 0); base.lineTo(0.40, 0); base.lineTo(0.36, 0.17); base.quadraticCurveTo(0, 0.12, -0.36, 0.17); base.closePath();
  shapes.push(base);
  const tips = [[-0.43, 0.6], [-0.22, 0.75], [0, 0.82], [0.22, 0.75], [0.43, 0.6]];
  tips.forEach(([tx, ty]) => {
    const bx = tx * 0.62, by = 0.15, w0 = 0.045, w1 = 0.028;
    const dx = tx - bx, dy = ty - by, l = Math.hypot(dx, dy), nx = -dy / l, ny = dx / l;
    const s = new THREE.Shape();
    s.moveTo(bx + nx * w0, by + ny * w0); s.lineTo(tx + nx * w1, ty + ny * w1); s.lineTo(tx - nx * w1, ty - ny * w1); s.lineTo(bx - nx * w0, by - ny * w0); s.closePath();
    shapes.push(s);
    const c = new THREE.Shape(); c.absarc(tx, ty + 0.03, 0.075, 0, TAU, false); shapes.push(c);
  });
  return shapes;
}
function coronetGeometry(width, depth) {
  const g = new THREE.ExtrudeGeometry(coronetShapes(), { depth, bevelEnabled: true, bevelThickness: depth * 0.5, bevelSize: 0.012, bevelSegments: 2, curveSegments: 16 });
  g.scale(width, width, 1); g.computeVertexNormals(); return g;
}

// surface of revolution with grooves (flutes) cut along the profile. profile: [[r, z, weight]...] inner -> outer.
// Each flute gets its own vertices so the ridges between flutes stay knife sharp.
function flutedRevolution(profile, flutes, per, depth, groove = u => 1 - (2 * u - 1) ** 2) {
  const P = profile.map(([r, z, w], i) => {
    const a = profile[Math.max(0, i - 1)], b = profile[Math.min(profile.length - 1, i + 1)];
    const dr = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dr, dz) || 1;
    return { r, z, w, nr: -dz / l, nz: dr / l };
  });
  const pos = [], idx = [], K = P.length;
  for (let f = 0; f < flutes; f++) {
    const base = pos.length / 3;
    for (let j = 0; j <= per; j++) {
      const u = j / per, th = (f + u) / flutes * TAU, g = groove(u), c = Math.cos(th), s = Math.sin(th);
      for (const p of P) {
        const d = depth * p.w * g, r = p.r - d * p.nr, z = p.z - d * p.nz;
        pos.push(r * c, r * s, z);
      }
    }
    for (let j = 0; j < per; j++) for (let k = 0; k < K - 1; k++) {
      const a = base + j * K + k, b = a + K;
      idx.push(a, a + 1, b, b, a + 1, b + 1);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  return g;
}
const lathe = (pts, seg = 160) => { const g = new THREE.LatheGeometry(pts.map(([r, z]) => new THREE.Vector2(r, z)), seg); g.rotateX(Math.PI / 2); return g; };

// ---------- dial print (gold) ----------
function dialPrintTexture(renderer) {
  const S = 2048, mm = S / 30, cv = document.createElement('canvas'); cv.width = cv.height = S;
  const x = cv.getContext('2d'); x.translate(S / 2, S / 2); x.fillStyle = '#fff'; x.strokeStyle = '#fff';
  const text = (t, y, size, font, track = 0) => {
    const [weight, ...fam] = font.split(' '); x.font = `${weight} ${size * mm}px ${fam.join(' ')}`;
    x.save(); x.textAlign = 'center'; x.textBaseline = 'middle';
    if ('letterSpacing' in x) x.letterSpacing = `${track * mm}px`;
    x.fillText(t, track * mm / 2, -y * mm); x.restore();
  };
  // minute track: 60 fine strokes on the outer edge, the five-minute ones a little longer
  for (let i = 0; i < 60; i++) {
    const a = i / 60 * TAU, five = i % 5 === 0, r0 = (five ? 13.95 : 14.2) * mm, r1 = 14.65 * mm;
    if (i === 0 || i === 15) continue;
    x.lineWidth = (five ? 0.16 : 0.1) * mm;
    x.beginPath(); x.moveTo(Math.sin(a) * r0, -Math.cos(a) * r0); x.lineTo(Math.sin(a) * r1, -Math.cos(a) * r1); x.stroke();
  }
  x.lineWidth = 0.07 * mm; x.beginPath(); x.arc(0, 0, 14.72 * mm, 0, TAU); x.stroke();
  text('ROLEX', 5.15, 1.05, '700 serif', 0.06);
  text('OYSTER PERPETUAL', 3.95, 0.56, '600 Inter, sans-serif', 0.04);
  text('DAY-DATE', 3.2, 0.56, '600 Inter, sans-serif', 0.04);
  text('SUPERLATIVE CHRONOMETER', -4.35, 0.46, '600 Inter, sans-serif', 0.03);
  text('OFFICIALLY CERTIFIED', -5.0, 0.46, '600 Inter, sans-serif', 0.03);
  // SWISS ... MADE at six, along the track
  x.save(); x.font = `600 ${0.34 * mm}px Inter, sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle';
  [['SWISS', -0.085], ['MADE', 0.085]].forEach(([t, a]) => { x.save(); x.rotate(a * Math.PI * 1); x.fillText(t, 0, 13.55 * mm); x.restore(); });
  x.restore();
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = renderer.capabilities.getMaxAnisotropy(); return t;
}
function dayDiscTexture(renderer) {
  const S = 1024, mm = S / 30, cv = document.createElement('canvas'); cv.width = cv.height = S;
  const x = cv.getContext('2d'); x.fillStyle = '#f3f1ec'; x.fillRect(0, 0, S, S); x.translate(S / 2, S / 2);
  x.fillStyle = '#111'; x.font = `700 ${1.5 * mm}px Inter, sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle';
  const word = 'MONDAY', r = 11.78 * mm, span = 0.54; // radians across the window
  [...word].forEach((ch, i) => { const a = -span / 2 + span * (i + 0.5) / word.length; x.save(); x.rotate(a); x.fillText(ch, 0, -r); x.restore(); });
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = renderer.capabilities.getMaxAnisotropy(); return t;
}
function dateTexture(renderer, big) {
  const W = 512, H = 420, cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  const x = cv.getContext('2d');
  x.fillStyle = '#f2f0eb'; x.fillRect(0, 0, W, H);
  if (big) { x.fillStyle = '#c99a45'; x.fillRect(0, 0, 26, H); } // the window's gold frame creeping in at the lens edge, like the reel
  x.fillStyle = '#121212'; x.font = `700 ${big ? 290 : 330}px Inter, sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle';
  x.fillText('27', W / 2 + 4, H / 2 + 14);
  if (big) { // the lens edge bends the light away: dark rim, bright middle
    const g = x.createRadialGradient(W / 2, H / 2, H * .3, W / 2, H / 2, W * .62); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(.62, 'rgba(0,0,0,.12)'); g.addColorStop(1, 'rgba(0,0,0,.92)');
    x.fillStyle = g; x.fillRect(0, 0, W, H);
  }
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = renderer.capabilities.getMaxAnisotropy(); return t;
}

// ---------- the watch ----------
const paper = t => new THREE.MeshStandardMaterial({ map: t, emissiveMap: t, emissive: 0xffffff, emissiveIntensity: 0.32, roughness: 0.6 });
export function buildWatch(renderer, M = makeMaterials()) {
  const watch = new THREE.Group(); watch.name = 'watch';
  const parts = {}; // groups that fly apart in the exploded view
  const part = name => { const g = new THREE.Group(); g.name = name; parts[name] = g; watch.add(g); return g; };
  const caseG = part('case'), dialG = part('dial'), handsG = part('hands'), bezelG = part('bezel'), crystalG = part('crystal'), braceletG = part('bracelet');
  const add = (g, geo, mat, cfg = {}) => { const m = new THREE.Mesh(geo, mat); Object.assign(m.position, cfg.p || {}); if (cfg.r) m.rotation.set(...cfg.r); g.add(m); return m; };

  // ---- middle case + lugs (top-view outline, extruded, lugs bent down toward the wrist) ----
  const o = new THREE.Shape();
  const R = 19.5, LX0 = 10.35, LX1 = 12.55, LY = 23.4; // outline shrunk by the bevel size (0.5)
  const FA = 0.66, FX = R * Math.cos(FA), FY = R * Math.sin(FA); // where the round case flows into each lug
  const quad = (sx, sy) => {
    // one lug: from the case circle out to the lug tip and back, for quadrant signs sx, sy
    return [[sx * 16.9, sy * 9.6], [sx * 14.4, sy * 16.2], [sx * LX1, sy * LY], [sx * LX0, sy * LY], [sx * LX0, sy * 16.6]];
  };
  // trace: right side top lug -> top gap -> left top lug -> left side -> left bottom lug -> bottom gap -> right bottom lug -> right side
  o.moveTo(R, 0);
  o.absarc(0, 0, R, 0, FA, false);
  { o.bezierCurveTo(14.2, 14.6, 13.1, 18.4, LX1, LY); o.lineTo(LX0, LY); o.lineTo(LX0, 16.6); }
  o.absarc(0, 0, R, Math.atan2(16.6 + 0.4, LX0), Math.PI - Math.atan2(17.0, LX0), false);
  { o.lineTo(-LX0, LY); o.lineTo(-LX1, LY); o.bezierCurveTo(-13.1, 18.4, -14.2, 14.6, -FX, FY); }
  o.absarc(0, 0, R, Math.PI - FA, Math.PI + FA, false);
  { o.bezierCurveTo(-14.2, -14.6, -13.1, -18.4, -LX1, -LY); o.lineTo(-LX0, -LY); o.lineTo(-LX0, -16.6); }
  o.absarc(0, 0, R, Math.PI + Math.atan2(17.0, LX0), TAU - Math.atan2(17.0, LX0), false);
  { o.lineTo(LX0, -LY); o.lineTo(LX1, -LY); o.bezierCurveTo(13.1, -18.4, 14.2, -14.6, FX, -FY); }
  o.absarc(0, 0, R, -FA, 0, false);
  const opening = new THREE.Path(); opening.absarc(0, 0, 16.2, 0, TAU, true); o.holes.push(opening);
  let cg = new THREE.ExtrudeGeometry(o, { depth: 4.9, bevelEnabled: true, bevelThickness: 0.55, bevelSize: 0.5, bevelSegments: 6, curveSegments: 96, steps: 3 });
  cg.translate(0, 0, -3.05);
  cg.deleteAttribute('uv'); cg.deleteAttribute('normal'); cg = mergeVertices(cg, 1e-3);
  { const p = cg.attributes.position; for (let i = 0; i < p.count; i++) { const y = Math.abs(p.getY(i)); if (y > 15.5) { const z = p.getZ(i), d = y - 15.5; p.setZ(i, z - 0.072 * d ** 1.75 + (z < -0.5 ? 0.25 * d * Math.min(1, (-0.5 - z) / 2.5) : 0)); } } } // lugs bend toward the wrist and thin out
  cg.computeVertexNormals();
  add(caseG, cg, M.polished);
  // caseback dome + the step under the case
  add(caseG, lathe([[0, -5.75], [8, -5.62], [14.5, -5.1], [17.6, -4.4], [18.9, -3.75], [19.3, -3.3], [19.35, -3.0]], 128), M.satin);
  // crown tube + Twinlock crown at three
  const crown = new THREE.Group(); crown.position.set(20.05, 0, -0.35); caseG.add(crown);
  add(crown, new THREE.CylinderGeometry(1.45, 1.55, 1.6, 48).rotateZ(Math.PI / 2), M.polished, { p: { x: 0.6 } });
  {
    const cyl = new THREE.CylinderGeometry(3.45, 3.45, 2.6, 240, 6, false); const p = cyl.attributes.position;
    for (let i = 0; i < p.count; i++) { // 24 flutes on the crown's side, softened toward the faces
      const x = p.getX(i), z = p.getZ(i), y = p.getY(i), r = Math.hypot(x, z); if (r < 0.01) continue;
      const a = Math.atan2(z, x), u = ((a / TAU * 24) % 1 + 1) % 1, edge = 1 - (Math.abs(y) / 1.3) ** 6;
      const rr = r - 0.32 * (1 - (2 * u - 1) ** 2) * edge - 0.18 * (Math.abs(y) / 1.3) ** 8;
      p.setX(i, x / r * rr); p.setZ(i, z / r * rr);
    }
    cyl.computeVertexNormals(); cyl.rotateZ(Math.PI / 2);
    add(crown, cyl, M.polished, { p: { x: 2.7 } });
    // domed end face + coronet
    add(crown, lathe([[0, 0.28], [2.2, 0.2], [3.1, 0.02], [3.2, 0]], 96).rotateY(Math.PI / 2), M.polished, { p: { x: 4.0 } });
    const cr = add(crown, coronetGeometry(3.0, 0.32), M.applied, { p: { x: 4.3, y: 0, z: 0 } });
    cr.geometry.translate(0, -0.42 * 3.2 + 0.1, 0); cr.rotation.set(0, Math.PI / 2, 0);
  }

  // ---- bezel: fluted 18k ----
  const bz = [[15.5, 2.65, 0], [15.52, 3.35, 0], [15.6, 3.66, 0], [15.82, 3.84, 0], [16.25, 3.9, 0.05], [16.7, 3.86, 0.35]];
  for (let i = 1; i <= 12; i++) { const t = i / 12, r = 16.7 + (20.05 - 16.7) * t, z = 3.86 - 1.18 * t ** 1.45; bz.push([r, z, Math.min(1, 0.55 + t * 3)]); }
  bz.push([20.12, 2.5, 0.6], [20.12, 2.2, 0.3], [19.6, 2.08, 0]);
  add(bezelG, flutedRevolution(bz, 60, 8, 0.36, u => 1 - Math.abs(2 * u - 1) ** 1.15), M.polished);

  // ---- dial ----
  const dial = new THREE.Shape(); dial.absarc(0, 0, 15.05, 0, TAU, false);
  const dayHole = new THREE.Path(); { const a0 = Math.PI / 2 + 0.41, a1 = Math.PI / 2 - 0.41; dayHole.absarc(0, 0, 13.0, a0, a1, true); dayHole.absarc(0, 0, 10.75, a1, a0, false); dayHole.closePath(); }
  const dateHole = new THREE.Path(); dateHole.moveTo(9.85, -1.3); dateHole.lineTo(12.55, -1.3); dateHole.lineTo(12.55, 1.3); dateHole.lineTo(9.85, 1.3); dateHole.closePath();
  dial.holes.push(dayHole, dateHole);
  const dg = new THREE.ShapeGeometry(dial, 160); { const p = dg.attributes.position, uv = dg.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / 30 + 0.5, p.getY(i) / 30 + 0.5); }
  add(dialG, dg, M.lacquer, { p: { z: 0.95 } });
  M.print = new THREE.MeshPhysicalMaterial({ color: new THREE.Color().setRGB(0.95, 0.72, 0.38, THREE.LinearSRGBColorSpace), metalness: 0.85, roughness: 0.28, map: dialPrintTexture(renderer), alphaTest: 0.35, polygonOffset: true, polygonOffsetFactor: -2 });
  add(dialG, dg.clone(), M.print, { p: { z: 0.96 } });
  // day disc + date disc under the windows
  const dayTex = dayDiscTexture(renderer), dayMat = new THREE.MeshStandardMaterial({ map: dayTex, emissiveMap: dayTex, emissive: 0xffffff, emissiveIntensity: 0.32, roughness: 0.6 });
  add(dialG, new THREE.CircleGeometry(14.2, 96), dayMat, { p: { z: 0.55 } });
  add(dialG, new THREE.PlaneGeometry(3.4, 3.4 * 420 / 512), paper(dateTexture(renderer, false)), { p: { x: 11.2, z: 0.6 } });
  // gold window frames
  const frame = (outer, inner, d) => { const s = outer; s.holes.push(inner); return new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelThickness: 0.05, bevelSize: 0.04, bevelSegments: 2, curveSegments: 48 }); };
  {
    const so = new THREE.Shape(), a0 = Math.PI / 2 + 0.435, a1 = Math.PI / 2 - 0.435; so.absarc(0, 0, 13.25, a0, a1, true); so.absarc(0, 0, 10.5, a1, a0, false); so.closePath();
    const si = new THREE.Path(), b0 = Math.PI / 2 + 0.41, b1 = Math.PI / 2 - 0.41; si.absarc(0, 0, 13.0, b0, b1, true); si.absarc(0, 0, 10.75, b1, b0, false); si.closePath();
    add(dialG, frame(so, si, 0.14), M.applied, { p: { z: 0.96 } });
    const ro = new THREE.Shape(); ro.moveTo(9.62, -1.53); ro.lineTo(12.78, -1.53); ro.lineTo(12.78, 1.53); ro.lineTo(9.62, 1.53); ro.closePath();
    const ri = new THREE.Path(); ri.moveTo(9.85, -1.3); ri.lineTo(12.55, -1.3); ri.lineTo(12.55, 1.3); ri.lineTo(9.85, 1.3); ri.closePath();
    add(dialG, frame(ro, ri, 0.14), M.applied, { p: { z: 0.96 } });
  }
  // applied stick markers: faceted gold batons (ridge down the middle)
  {
    const s = new THREE.Shape(); s.moveTo(-0.22, 0); s.lineTo(0.22, 0); s.lineTo(0.22, 3.0); s.lineTo(-0.22, 3.0); s.closePath();
    const g = new THREE.ExtrudeGeometry(s, { depth: 0.1, bevelEnabled: true, bevelThickness: 0.22, bevelSize: 0.3, bevelSegments: 1 });
    for (let h = 1; h < 12; h++) { if (h === 3) continue; const m = add(dialG, g, M.applied, { p: { z: 1.0 } }); m.rotation.z = -h / 12 * TAU; m.geometry = g; m.position.set(Math.sin(h / 12 * TAU) * 10.35, Math.cos(h / 12 * TAU) * 10.35, 1.0); }
    // the 9 o'clock marker of the Day-Date is a single stick too; the date sits at 3
  }
  // applied coronet under the day window
  { const c = add(dialG, coronetGeometry(2.5, 0.16), M.applied, { p: { y: 6.75, z: 0.98 } }); c.geometry.translate(0, 0, 0); }
  // flange (rehaut) between dial and crystal
  {
    const cv = document.createElement('canvas'); cv.width = 4096; cv.height = 96; const x = cv.getContext('2d');
    x.fillStyle = '#fff'; x.fillRect(0, 0, 4096, 96); x.fillStyle = '#6d6a64'; x.font = '600 40px Inter, sans-serif'; x.textBaseline = 'middle'; x.textAlign = 'center';
    for (let i = 0; i < 36; i++) x.fillText('ROLEX', (i + .5) * 4096 / 36, 52);
    const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
    const reh = new THREE.MeshPhysicalMaterial({ color: M.polished.color, metalness: 1, roughness: 0.22, map: tex });
    add(dialG, lathe([[15.02, 0.95], [15.12, 1.2], [15.5, 2.65], [15.56, 2.7]], 240), reh);
  }
  add(dialG, lathe([[15.47, 2.6], [15.6, 2.62], [15.6, 2.8], [15.47, 2.8]], 160), M.applied);

  // ---- hands at 10:08:37 ----
  {
    const hand = (len, w0, w1, hubR) => {
      const s = new THREE.Shape(); s.moveTo(-w0 / 2, -0.6); s.lineTo(w0 / 2, -0.6); s.lineTo(w1 / 2, len - w1 * 0.7); s.lineTo(0, len); s.lineTo(-w1 / 2, len - w1 * 0.7); s.closePath();
      const hub = new THREE.Shape(); hub.absarc(0, 0, hubR, 0, TAU, false);
      return new THREE.ExtrudeGeometry([s, hub], { depth: 0.06, bevelEnabled: true, bevelThickness: 0.09, bevelSize: Math.min(w1, w0) * 0.38, bevelSegments: 1, curveSegments: 32 });
    };
    const hh = add(handsG, hand(8.6, 1.08, 0.88, 1.15), M.applied, { p: { z: 1.6 } }); hh.rotation.z = -((10 + 8.6 / 60) / 12) * TAU;
    const mh = add(handsG, hand(13.3, 0.88, 0.7, 0.98), M.applied, { p: { z: 1.95 } }); mh.rotation.z = -(8.6 / 60) * TAU;
    const sec = new THREE.Shape(); sec.moveTo(-0.09, -3.4); sec.lineTo(0.09, -3.4); sec.lineTo(0.06, 13.8); sec.lineTo(-0.06, 13.8); sec.closePath();
    const cw = new THREE.Shape(); cw.absarc(0, -2.55, 0.55, 0, TAU, false); const hub = new THREE.Shape(); hub.absarc(0, 0, 0.72, 0, TAU, false);
    const sh = add(handsG, new THREE.ExtrudeGeometry([sec, cw, hub], { depth: 0.08, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.02, bevelSegments: 1, curveSegments: 24 }), M.applied, { p: { z: 2.25 } }); sh.rotation.z = -(37 / 60) * TAU;
    add(handsG, new THREE.CylinderGeometry(0.42, 0.5, 0.5, 32).rotateX(Math.PI / 2), M.applied, { p: { z: 2.45 } });
  }

  // ---- crystal + Cyclops ----
  {
    add(crystalG, new THREE.CylinderGeometry(15.58, 15.58, 0.75, 160).rotateX(Math.PI / 2), M.glass, { p: { z: 3.28 } });
    const s = new THREE.Shape(), w = 3.05, h = 2.6, r = 0.85;
    s.moveTo(-w + r, -h); s.lineTo(w - r, -h); s.quadraticCurveTo(w, -h, w, -h + r); s.lineTo(w, h - r); s.quadraticCurveTo(w, h, w - r, h); s.lineTo(-w + r, h); s.quadraticCurveTo(-w, h, -w, h - r); s.lineTo(-w, -h + r); s.quadraticCurveTo(-w, -h, -w + r, -h);
    const lens = new THREE.ExtrudeGeometry(s, { depth: 0.05, bevelEnabled: true, bevelThickness: 0.78, bevelSize: 0.75, bevelSegments: 8, curveSegments: 24 });
    // the magnified date sits right under the lens, as the Cyclops shows it
    add(crystalG, new THREE.PlaneGeometry(5.6, 5.6 * 420 / 512), paper(dateTexture(renderer, true)), { p: { x: 11.2, z: 3.67 } });
    const lm = add(crystalG, lens, M.glass, { p: { x: 11.2, z: 3.66 } });
    lm.scale.set(0.86, 0.86, 1);
  }

  // ---- President bracelet ----
  {
    const pts = [[24.4, -1.9], [28.6, -4.6], [32.2, -10.5], [33.6, -19], [31.6, -30], [25, -39.5], [13.5, -45.4], [0, -47.2], [-13.5, -45.4], [-25, -39.5], [-31.6, -30], [-33.6, -19], [-32.2, -10.5], [-28.6, -4.6], [-24.4, -1.9]]
      .map(([y, z]) => new THREE.Vector3(0, y, z));
    const path = new THREE.CatmullRomCurve3(pts, false, 'centripetal');
    const L = path.getLength(), pitch = 4.85, rows = Math.round(L / pitch);
    const link = (w, len, top, bottom) => {
      const sh = new THREE.Shape(); sh.moveTo(-len / 2, -bottom); sh.lineTo(len / 2, -bottom); sh.lineTo(len / 2, 0); sh.absellipse(0, 0, len / 2, top, 0, Math.PI, false); sh.closePath();
      const b = 0.32, g = new THREE.ExtrudeGeometry(sh, { depth: w - 2 * b, bevelEnabled: true, bevelThickness: b, bevelSize: 0.22, bevelSegments: 4, curveSegments: 28 });
      g.applyMatrix4(new THREE.Matrix4().set(0, 0, 1, -(w - 2 * b) / 2, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1)); g.computeVertexNormals(); return g;
    };
    const center = link(5.2, 4.3, 1.75, 1.05);
    const outer = link(6.9, 4.45, 1.6, 1.15);
    const imC = new THREE.InstancedMesh(center, M.polished, rows), imL = new THREE.InstancedMesh(outer, M.satin, rows), imR = new THREE.InstancedMesh(outer, M.satin, rows);
    const X = new THREE.Vector3(1, 0, 0), T = new THREE.Vector3(), N = new THREE.Vector3(), mtx = new THREE.Matrix4(), rot = new THREE.Matrix4(), sc = new THREE.Vector3();
    for (let i = 0; i < rows; i++) {
      const u = (i + 0.5) / rows, p = path.getPointAt(u); path.getTangentAt(u, T); N.crossVectors(X, T).normalize();
      const W = 16.6 + 3.9 * Math.abs(2 * u - 1) ** 1.3, k = W / 20.5;
      rot.makeBasis(X, T, N);
      const set = (im, x, sx, lift) => { mtx.copy(rot); mtx.scale(sc.set(sx, 1, 1)); mtx.setPosition(p.x + x, p.y + N.y * lift, p.z + N.z * lift); im.setMatrixAt(i, mtx); };
      const wc = 5.2 * k, wo = 6.9 * k, gap = 0.28;
      set(imC, 0, k, 0.1); set(imL, -(wc / 2 + gap + wo / 2), k, 0); set(imR, wc / 2 + gap + wo / 2, k, 0);
    }
    braceletG.add(imC, imL, imR);
    // end links filling the gap between the lugs
    const ep = new THREE.Shape(); ep.moveTo(16.4, 1.55); ep.bezierCurveTo(19.5, 1.2, 22.4, 0.1, 24.0, -1.0); ep.quadraticCurveTo(25.0, -1.9, 24.7, -3.0);
    ep.lineTo(24.2, -4.4); ep.bezierCurveTo(22, -4.1, 19, -3.6, 16.8, -3.3); ep.closePath();
    const eg = new THREE.ExtrudeGeometry(ep, { depth: 19.4, bevelEnabled: true, bevelThickness: 0.45, bevelSize: 0.45, bevelSegments: 5, curveSegments: 32 });
    eg.applyMatrix4(new THREE.Matrix4().set(0, 0, 1, -9.7, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1)); // shape x->y, shape y->z, extrude->x
    [1, -1].forEach(sy => [[-6.75, 6.6, M.satin], [0, 5.0, M.polished], [6.75, 6.6, M.satin]].forEach(([x, w, mat]) => {
      const e = add(braceletG, eg, mat); e.scale.set(w / 20.3, sy, 1); e.position.x = x; if (x === 0) e.position.z = 0.12;
    }));
    // hidden Crownclasp: the coronet on the link at the bottom of the loop
    const u = 0.5, p = path.getPointAt(u); path.getTangentAt(u, T); N.crossVectors(X, T).normalize();
    const cc = add(braceletG, coronetGeometry(3.4, 0.2), M.applied); cc.geometry.translate(0, -0.35 * 3.4, 0);
    cc.position.copy(p).addScaledVector(N, 1.72); cc.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(X, T, N));
  }
  return { watch, parts, M };
}

// studio built from light panels (no downloaded HDRI): long strip boxes give the hard white bands polished gold needs,
// the dark room around them gives the deep brown reflections you see in the reel.
export function studioEnvironment(renderer) {
  const env = new THREE.Scene();
  const room = new THREE.Mesh(new THREE.SphereGeometry(100, 64, 32), new THREE.MeshBasicMaterial({ color: 0x3b3834, side: THREE.BackSide }));
  env.add(room);
  const panel = (w, h, pos, intensity, color = 0xffffff) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(intensity), side: THREE.DoubleSide }));
    m.position.set(...pos); m.lookAt(0, 0, 0); env.add(m); return m;
  };
  panel(140, 60, [0, 70, 20], 3.2);            // big overhead softbox
  panel(34, 120, [-70, 5, 30], 3.4);           // left softbox
  panel(16, 120, [70, 10, 10], 4.0);           // right strip
  panel(120, 14, [0, -45, 60], 1.4);           // low front fill
  panel(50, 90, [-40, 10, -70], 1.8);          // back left
  panel(20, 90, [45, -10, -65], 2.6);          // back right strip
  panel(80, 40, [10, 30, 85], 1.8);            // camera-side fill, keeps the dial face from going dead
  panel(260, 260, [0, -80, 0], 0.5, 0xe9e6e0);  // pale floor sweep
  const pm = new THREE.PMREMGenerator(renderer);
  const rt = pm.fromScene(env, 0.015); pm.dispose();
  return rt.texture;
}
