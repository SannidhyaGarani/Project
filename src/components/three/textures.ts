"use client";

import * as THREE from "three";

export interface TexturePair {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
  dispose: () => void;
}

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  return [canvas, canvas.getContext("2d")!];
}

export function createLeafTexturePair(): TexturePair {
  const [albedo, actx] = makeCanvas(512, 768);
  const [bump, bctx] = makeCanvas(512, 768);

  // Base chlorophyll gradient
  const grad = actx.createLinearGradient(0, 768, 0, 0);
  grad.addColorStop(0, "#1E4731");
  grad.addColorStop(0.45, "#2E6A47");
  grad.addColorStop(0.85, "#4A8B5E");
  grad.addColorStop(1, "#7BB175");
  actx.fillStyle = grad;
  actx.fillRect(0, 0, 512, 768);

  bctx.fillStyle = "#808080";
  bctx.fillRect(0, 0, 512, 768);

  // Fine organic cellular mottling
  for (let i = 0; i < 3600; i++) {
    const x = (i * 197) % 512;
    const y = (i * 313) % 768;
    const r = 1 + (i % 3);
    actx.fillStyle = i % 2 === 0 ? "rgba(183,214,156,0.06)" : "rgba(14,34,22,0.06)";
    actx.fillRect(x, y, r, r);
    bctx.fillStyle = i % 2 === 0 ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.05)";
    bctx.fillRect(x, y, r, r);
  }

  // Central midrib
  const midGrad = actx.createLinearGradient(256, 768, 256, 0);
  midGrad.addColorStop(0, "#B7D69C");
  midGrad.addColorStop(1, "#6EA474");
  actx.strokeStyle = midGrad;
  actx.lineWidth = 10;
  actx.lineCap = "round";
  actx.beginPath();
  actx.moveTo(256, 758);
  actx.quadraticCurveTo(260, 380, 256, 22);
  actx.stroke();

  bctx.strokeStyle = "#EAEAEA";
  bctx.lineWidth = 12;
  bctx.beginPath();
  bctx.moveTo(256, 758);
  bctx.quadraticCurveTo(260, 380, 256, 22);
  bctx.stroke();

  // Branching lateral veins & tertiary sub-veins
  for (let i = 0; i < 11; i++) {
    const t = i / 10;
    const yStart = 665 - t * 560;
    const span = (1 - Math.abs(t - 0.42) * 0.85) * 215;

    for (const side of [-1, 1]) {
      actx.strokeStyle = "rgba(183,214,156,0.52)";
      actx.lineWidth = 3.2 - t * 1.4;
      actx.beginPath();
      actx.moveTo(256, yStart);
      actx.bezierCurveTo(
        256 + side * span * 0.45,
        yStart - 22,
        256 + side * span * 0.82,
        yStart - 64,
        256 + side * span,
        yStart - 108
      );
      actx.stroke();

      bctx.strokeStyle = "rgba(225,225,225,0.55)";
      bctx.lineWidth = 3.5 - t * 1.3;
      bctx.beginPath();
      bctx.moveTo(256, yStart);
      bctx.bezierCurveTo(
        256 + side * span * 0.45,
        yStart - 22,
        256 + side * span * 0.82,
        yStart - 64,
        256 + side * span,
        yStart - 108
      );
      bctx.stroke();

      // Tertiary veinlets
      actx.strokeStyle = "rgba(183,214,156,0.22)";
      actx.lineWidth = 1.2;
      for (let k = 1; k <= 3; k++) {
        const vx = 256 + side * span * (k * 0.25);
        const vy = yStart - k * 22;
        actx.beginPath();
        actx.moveTo(vx, vy);
        actx.lineTo(vx + side * 26, vy - 28);
        actx.stroke();
      }
    }
  }

  const map = new THREE.CanvasTexture(albedo);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 4;

  const bumpMap = new THREE.CanvasTexture(bump);
  bumpMap.anisotropy = 4;

  return {
    map,
    bumpMap,
    dispose: () => {
      map.dispose();
      bumpMap.dispose();
    },
  };
}

export function createPaperBumpTexture(): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(512, 512);
  ctx.fillStyle = "#808080";
  ctx.fillRect(0, 0, 512, 512);

  // Interwoven cellulose micro-fibres
  for (let i = 0; i < 4200; i++) {
    const x = (i * 173) % 512;
    const y = (i * 293) % 512;
    const angle = ((i * 47) % 360) * (Math.PI / 180);
    const len = 6 + (i % 14);
    ctx.strokeStyle = i % 3 === 0 ? "rgba(255,255,255,0.14)" : "rgba(0,0,0,0.12)";
    ctx.lineWidth = 0.8 + (i % 2) * 0.5;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + Math.cos(angle) * len, y + Math.sin(angle) * len);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  return tex;
}

export function createStoneTexturePair(): TexturePair {
  const [albedo, actx] = makeCanvas(512, 512);
  const [bump, bctx] = makeCanvas(512, 512);

  actx.fillStyle = "#DFD8C8";
  actx.fillRect(0, 0, 512, 512);
  bctx.fillStyle = "#888888";
  bctx.fillRect(0, 0, 512, 512);

  // Travertine horizontal mineral strata
  for (let y = 0; y < 512; y += 3) {
    const wave = Math.sin(y * 0.09) * 0.5 + 0.5;
    actx.fillStyle = wave > 0.5 ? "rgba(255,252,244,0.14)" : "rgba(130,118,96,0.09)";
    actx.fillRect(0, y, 512, 2);
  }

  // Natural travertine pits
  for (let i = 0; i < 1600; i++) {
    const x = (i * 151) % 512;
    const y = (i * 269) % 512;
    const w = 2 + (i % 7);
    const h = 1 + (i % 3);
    actx.fillStyle = i % 4 === 0 ? "rgba(110,98,80,0.16)" : "rgba(255,255,255,0.12)";
    actx.fillRect(x, y, w, h);
    bctx.fillStyle = i % 4 === 0 ? "rgba(40,40,40,0.35)" : "rgba(210,210,210,0.15)";
    bctx.fillRect(x, y, w, h);
  }

  const map = new THREE.CanvasTexture(albedo);
  map.colorSpace = THREE.SRGBColorSpace;
  const bumpMap = new THREE.CanvasTexture(bump);

  return {
    map,
    bumpMap,
    dispose: () => {
      map.dispose();
      bumpMap.dispose();
    },
  };
}

export function createGlobeLeafTexturePair(): TexturePair {
  const [albedo, actx] = makeCanvas(1024, 512);
  const [bump, bctx] = makeCanvas(1024, 512);

  // Luminous translucent botanical ocean base
  const oceanGrad = actx.createLinearGradient(0, 0, 0, 512);
  oceanGrad.addColorStop(0, "#F3F6EE");
  oceanGrad.addColorStop(0.5, "#E2ECE0");
  oceanGrad.addColorStop(1, "#EEF3E7");
  actx.fillStyle = oceanGrad;
  actx.fillRect(0, 0, 1024, 512);

  bctx.fillStyle = "#707070";
  bctx.fillRect(0, 0, 1024, 512);

  // Subtle gold graticule lines
  actx.strokeStyle = "rgba(197, 165, 90, 0.25)";
  actx.lineWidth = 1;
  for (let x = 0; x <= 1024; x += 128) {
    actx.beginPath();
    actx.moveTo(x, 0);
    actx.lineTo(x, 512);
    actx.stroke();
  }
  for (let y = 64; y < 512; y += 64) {
    actx.beginPath();
    actx.moveTo(0, y);
    actx.lineTo(1024, y);
    actx.stroke();
  }

  // Organic leaf-cluster continents
  const leafContinents = [
    { x: 220, y: 180, rx: 95, ry: 55, rot: -0.35, c: "#1D4A34" },
    { x: 295, y: 245, rx: 65, ry: 48, rot: 0.45, c: "#2D6A4F" },
    { x: 325, y: 345, rx: 58, ry: 74, rot: 0.18, c: "#3A7956" },
    { x: 530, y: 175, rx: 118, ry: 62, rot: 0.12, c: "#183C2A" },
    { x: 560, y: 295, rx: 78, ry: 85, rot: -0.15, c: "#2D6A4F" },
    { x: 725, y: 195, rx: 120, ry: 72, rot: -0.22, c: "#24583F" },
    { x: 785, y: 290, rx: 72, ry: 48, rot: 0.35, c: "#4D8A61" },
    { x: 845, y: 365, rx: 58, ry: 38, rot: -0.3, c: "#6FA774" },
  ];

  for (const lf of leafContinents) {
    actx.save();
    actx.translate(lf.x, lf.y);
    actx.rotate(lf.rot);
    actx.fillStyle = lf.c;
    actx.beginPath();
    actx.moveTo(-lf.rx, 0);
    actx.bezierCurveTo(-lf.rx * 0.4, -lf.ry * 1.15, lf.rx * 0.4, -lf.ry * 1.15, lf.rx, 0);
    actx.bezierCurveTo(lf.rx * 0.4, lf.ry * 1.15, -lf.rx * 0.4, lf.ry * 1.15, -lf.rx, 0);
    actx.fill();

    // Central vein & lateral veins
    actx.strokeStyle = "rgba(183, 214, 156, 0.72)";
    actx.lineWidth = 2.2;
    actx.beginPath();
    actx.moveTo(-lf.rx * 0.85, 0);
    actx.lineTo(lf.rx * 0.85, 0);
    actx.stroke();

    for (let v = -2; v <= 2; v++) {
      const vx = v * (lf.rx * 0.28);
      actx.lineWidth = 1.1;
      actx.beginPath();
      actx.moveTo(vx, 0);
      actx.lineTo(vx + 18, -lf.ry * 0.55);
      actx.moveTo(vx, 0);
      actx.lineTo(vx + 18, lf.ry * 0.55);
      actx.stroke();
    }
    actx.restore();

    bctx.save();
    bctx.translate(lf.x, lf.y);
    bctx.rotate(lf.rot);
    bctx.fillStyle = "#C8C8C8";
    bctx.beginPath();
    bctx.moveTo(-lf.rx, 0);
    bctx.bezierCurveTo(-lf.rx * 0.4, -lf.ry * 1.15, lf.rx * 0.4, -lf.ry * 1.15, lf.rx, 0);
    bctx.bezierCurveTo(lf.rx * 0.4, lf.ry * 1.15, -lf.rx * 0.4, lf.ry * 1.15, -lf.rx, 0);
    bctx.fill();
    bctx.restore();
  }

  const map = new THREE.CanvasTexture(albedo);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 4;
  const bumpMap = new THREE.CanvasTexture(bump);

  return {
    map,
    bumpMap,
    dispose: () => {
      map.dispose();
      bumpMap.dispose();
    },
  };
}

export function createWarliBottleTexture(): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(1024, 1024);

  // Matte black solely for the Warli bottle
  ctx.fillStyle = "#111210";
  ctx.fillRect(0, 0, 1024, 1024);

  // Subtle matte paper tooth
  for (let i = 0; i < 3500; i++) {
    ctx.fillStyle = i % 2 === 0 ? "rgba(255,255,255,0.025)" : "rgba(0,0,0,0.08)";
    ctx.fillRect((i * 137) % 1024, (i * 251) % 1024, 2, 2);
  }

  ctx.strokeStyle = "#EFEAE0";
  ctx.fillStyle = "#EFEAE0";

  // Top and bottom geometric Warli frieze bands
  ctx.lineWidth = 4;
  for (let x = 0; x < 1024; x += 48) {
    ctx.beginPath();
    ctx.moveTo(x, 145);
    ctx.lineTo(x + 24, 108);
    ctx.lineTo(x + 48, 145);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(x, 875);
    ctx.lineTo(x + 24, 912);
    ctx.lineTo(x + 48, 875);
    ctx.stroke();
  }

  // Thin gold hairline border accents
  ctx.strokeStyle = "#C5A55A";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, 165);
  ctx.lineTo(1024, 165);
  ctx.moveTo(0, 855);
  ctx.lineTo(1024, 855);
  ctx.stroke();

  // Dual Warli Sacred Tree motifs around the circumference
  ctx.strokeStyle = "#F4EFE4";
  ctx.fillStyle = "#F4EFE4";

  for (const cx of [275, 785]) {
    // Ground & root mound
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(cx - 110, 815);
    ctx.quadraticCurveTo(cx, 790, cx + 110, 815);
    ctx.stroke();

    // Tapering trunk
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.moveTo(cx, 800);
    ctx.lineTo(cx, 410);
    ctx.stroke();

    // Spiral botanical Warli boughs
    const tiers = [
      { y: 420, span: 95, angle: 65 },
      { y: 505, span: 135, angle: 72 },
      { y: 600, span: 170, angle: 78 },
      { y: 695, span: 120, angle: 54 },
    ];

    for (const tier of tiers) {
      for (const side of [-1, 1]) {
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.moveTo(cx, tier.y);
        ctx.quadraticCurveTo(
          cx + side * tier.span * 0.55,
          tier.y - tier.angle * 0.7,
          cx + side * tier.span,
          tier.y - tier.angle
        );
        ctx.stroke();

        // Leaf triangles & Warli dot berries along each bough
        for (let d = 0.35; d <= 1.0; d += 0.32) {
          const lx = cx + side * tier.span * d;
          const ly = tier.y - tier.angle * d;
          ctx.beginPath();
          ctx.moveTo(lx, ly);
          ctx.lineTo(lx + side * 18, ly - 20);
          ctx.lineTo(lx - side * 6, ly - 24);
          ctx.closePath();
          ctx.fill();

          ctx.beginPath();
          ctx.arc(lx, ly + 12, 4, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }

    // Crown diamond + sun dot
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(cx, 285);
    ctx.lineTo(cx - 34, 345);
    ctx.lineTo(cx, 405);
    ctx.lineTo(cx + 34, 345);
    ctx.closePath();
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(cx, 345, 9, 0, Math.PI * 2);
    ctx.fill();
  }

  // Editorial label band
  ctx.fillStyle = "#C5A55A";
  ctx.font = "600 28px Georgia, serif";
  ctx.textAlign = "center";
  ctx.fillText("GREEN MINDS INDIA  •  1 LITRE", 512, 232);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.wrapS = THREE.RepeatWrapping;
  return tex;
}

export function createGeometricBottleTexture(): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(1024, 1024);

  ctx.fillStyle = "#F6F1E4";
  ctx.fillRect(0, 0, 1024, 1024);

  const palette = ["#132A1E", "#2D6A4F", "#B7D69C", "#C5A55A", "#B86B4B", "#E6DFCE"];
  const cols = 12;
  const rows = 10;
  const w = 1024 / cols;
  const h = 1024 / rows;

  for (let r = 1; r < rows - 1; r++) {
    for (let c = 0; c < cols; c++) {
      const x = c * w;
      const y = r * h;
      const c1 = palette[(r * 3 + c) % palette.length];
      const c2 = palette[(r + c * 2 + 2) % palette.length];
      const c3 = palette[(r * 2 + c + 4) % palette.length];

      ctx.fillStyle = c1;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + w, y);
      ctx.lineTo(x + w * 0.5, y + h * 0.5);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = c2;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + w * 0.5, y + h * 0.5);
      ctx.lineTo(x, y + h);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = c3;
      ctx.beginPath();
      ctx.moveTo(x + w, y);
      ctx.lineTo(x + w, y + h);
      ctx.lineTo(x, y + h);
      ctx.lineTo(x + w * 0.5, y + h * 0.5);
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = "rgba(197, 165, 90, 0.5)";
      ctx.lineWidth = 1.5;
      ctx.strokeRect(x, y, w, h);
    }
  }

  // Clean cream label sash
  ctx.fillStyle = "#FAF8F2";
  ctx.fillRect(0, 175, 1024, 92);
  ctx.strokeStyle = "#C5A55A";
  ctx.lineWidth = 4;
  ctx.strokeRect(0, 175, 1024, 92);

  ctx.fillStyle = "#132A1E";
  ctx.font = "600 29px Georgia, serif";
  ctx.textAlign = "center";
  ctx.fillText("GREEN MINDS INDIA  •  1 LITRE", 512, 232);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.wrapS = THREE.RepeatWrapping;
  return tex;
}

export function createSoilTexturePair(): TexturePair {
  const [albedo, actx] = makeCanvas(512, 512);
  const [bump, bctx] = makeCanvas(512, 512);

  actx.fillStyle = "#3A2B1E";
  actx.fillRect(0, 0, 512, 512);
  bctx.fillStyle = "#707070";
  bctx.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 4800; i++) {
    const x = (i * 193) % 512;
    const y = (i * 317) % 512;
    const r = 1.5 + (i % 5);
    const tone = i % 5;
    actx.fillStyle =
      tone === 0
        ? "#261B12"
        : tone === 1
        ? "#523D2B"
        : tone === 2
        ? "#674E38"
        : "#2E2218";
    actx.beginPath();
    actx.arc(x, y, r, 0, Math.PI * 2);
    actx.fill();

    bctx.fillStyle = tone % 2 === 0 ? "#D8D8D8" : "#2E2E2E";
    bctx.beginPath();
    bctx.arc(x, y, r, 0, Math.PI * 2);
    bctx.fill();
  }

  const map = new THREE.CanvasTexture(albedo);
  map.colorSpace = THREE.SRGBColorSpace;
  const bumpMap = new THREE.CanvasTexture(bump);

  return {
    map,
    bumpMap,
    dispose: () => {
      map.dispose();
      bumpMap.dispose();
    },
  };
}
