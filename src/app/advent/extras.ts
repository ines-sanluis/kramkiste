import * as THREE from "three";

/**
 * Little extras for the advent house:
 *   - the countdown sign on the front wall ("Noch 5 Tage, dann bin ich wieder da")
 *   - a shooting star (hidden surprise: tap the moon)
 *   - chimney smoke puffs (hidden surprise: tap the chimney)
 */

// ── countdown sign ──────────────────────────────────────────────────────
/** From this day on the sign shows how long until you're back. */
export const COUNTDOWN_FROM = "2026-12-22";

/** Short, so it's readable on a phone; the elf says the full sentence. */
export function countdownText(daysLeft: number): string {
  if (daysLeft <= 0) return "Heute!";
  if (daysLeft === 1) return "Noch 1 Tag";
  return `Noch ${daysLeft} Tage`;
}

/** A wooden plank with a snowy top edge, `width` × 0.5, text on the front. */
export function createCountdownSign(text: string, width: number, anisotropy: number) {
  const disposables: { dispose: () => void }[] = [];
  const track = <T extends { dispose: () => void }>(x: T) => {
    disposables.push(x);
    return x;
  };

  const W = 1024;
  const H = Math.round((W * 0.5) / width);
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const ctx = c.getContext("2d")!;
  // wood with a few grain lines
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, "#d6a46a");
  g.addColorStop(1, "#b98552");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = "rgba(80,45,20,0.18)";
  ctx.lineWidth = 2;
  for (let i = 0; i < 7; i++) {
    const y = (H / 8) * (i + 1) + Math.sin(i * 2.1) * 4;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.bezierCurveTo(W * 0.3, y + 6, W * 0.6, y - 6, W, y + 2);
    ctx.stroke();
  }
  // carved-looking text
  let size = Math.round(H * 0.62);
  const font = (px: number) => `800 ${px}px system-ui, -apple-system, "Segoe UI", Roboto, sans-serif`;
  ctx.font = font(size);
  while (ctx.measureText(text).width > W * 0.9 && size > 20) {
    size -= 2;
    ctx.font = font(size);
  }
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "rgba(255,240,215,0.35)";
  ctx.fillText(text, W / 2, H / 2 + 3);
  ctx.fillStyle = "#4a2a12";
  ctx.fillText(text, W / 2, H / 2);
  const map = track(new THREE.CanvasTexture(c));
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = anisotropy;

  const wood = track(new THREE.MeshStandardMaterial({ color: 0x9a6a3e, roughness: 0.9 }));
  const front = track(new THREE.MeshStandardMaterial({ map, roughness: 0.85 }));
  const group = new THREE.Group();
  const board = new THREE.Mesh(track(new THREE.BoxGeometry(width, 0.5, 0.05)), [
    wood,
    wood,
    wood,
    wood,
    front,
    wood,
  ]);
  group.add(board);
  const snowCap = new THREE.Mesh(
    track(new THREE.BoxGeometry(width + 0.04, 0.05, 0.09)),
    track(new THREE.MeshStandardMaterial({ color: 0xf4f7fb, roughness: 1 })),
  );
  snowCap.position.set(0, 0.27, 0.01);
  group.add(snowCap);
  const nailGeo = track(new THREE.SphereGeometry(0.025, 8, 6));
  const nailMat = track(new THREE.MeshStandardMaterial({ color: 0x3a3a3a, metalness: 0.6, roughness: 0.4 }));
  for (const sx of [-1, 1]) {
    const nail = new THREE.Mesh(nailGeo, nailMat);
    nail.position.set(sx * (width / 2 - 0.08), 0, 0.03);
    group.add(nail);
  }
  return {
    group,
    dispose() {
      for (const d of disposables) d.dispose();
    },
  };
}

// ── shooting star ───────────────────────────────────────────────────────
export function createShootingStar() {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 16;
  const ctx = c.getContext("2d")!;
  const g = ctx.createLinearGradient(0, 0, 256, 0);
  g.addColorStop(0, "rgba(255,255,255,0)");
  g.addColorStop(0.85, "rgba(255,246,220,0.7)");
  g.addColorStop(1, "rgba(255,255,255,1)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 16);
  const map = new THREE.CanvasTexture(c);
  const mat = new THREE.MeshBasicMaterial({
    map,
    transparent: true,
    opacity: 0,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const LENGTH = 7;
  const streak = new THREE.Mesh(new THREE.PlaneGeometry(LENGTH, 0.22), mat);
  streak.visible = false;
  streak.renderOrder = -1;
  const from = new THREE.Vector3();
  const to = new THREE.Vector3();
  let start = -10;
  const DURATION = 1.1;

  return {
    mesh: streak,
    /** Fly from `a` to `b` (world positions far behind the house). */
    trigger(a: THREE.Vector3, b: THREE.Vector3, time: number) {
      from.copy(a);
      to.copy(b);
      start = time;
      const dir = new THREE.Vector3().subVectors(b, a);
      streak.rotation.set(0, 0, Math.atan2(dir.y, dir.x));
      streak.visible = true;
    },
    update(time: number) {
      const s = (time - start) / DURATION;
      if (s < 0 || s > 1) {
        streak.visible = false;
        return;
      }
      const e = 1 - (1 - s) ** 2;
      // the streak's bright head leads; it lies along the direction of travel
      streak.position.lerpVectors(from, to, e);
      streak.position.addScaledVector(new THREE.Vector3().subVectors(to, from).normalize(), -LENGTH / 2);
      mat.opacity = Math.sin(Math.PI * s);
    },
    dispose() {
      streak.geometry.dispose();
      mat.dispose();
      map.dispose();
    },
  };
}

// ── chimney smoke ───────────────────────────────────────────────────────
export function createChimneySmoke() {
  const group = new THREE.Group();
  const geo = new THREE.SphereGeometry(0.16, 12, 10);
  const puffs: { mesh: THREE.Mesh; mat: THREE.MeshStandardMaterial; delay: number; drift: number }[] = [];
  for (let i = 0; i < 9; i++) {
    const mat = new THREE.MeshStandardMaterial({
      color: 0xeef1f4,
      roughness: 1,
      transparent: true,
      opacity: 0,
      depthWrite: false,
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.visible = false;
    group.add(mesh);
    puffs.push({ mesh, mat, delay: i * 0.18, drift: (Math.random() - 0.5) * 0.6 });
  }
  let start = -10;
  const LIFE = 2.2;

  return {
    group,
    puff(time: number) {
      start = time;
    },
    update(time: number) {
      for (const p of puffs) {
        const s = (time - start - p.delay) / LIFE;
        if (s < 0 || s > 1) {
          p.mesh.visible = false;
          continue;
        }
        p.mesh.visible = true;
        p.mesh.position.set(p.drift * s + Math.sin(s * 6 + p.delay * 10) * 0.08, s * 2.2, 0);
        p.mesh.scale.setScalar(0.6 + s * 1.8);
        p.mat.opacity = Math.sin(Math.PI * Math.min(s * 1.6, 1)) * 0.75 * (1 - s * 0.6);
      }
    },
    dispose() {
      geo.dispose();
      for (const p of puffs) p.mat.dispose();
    },
  };
}

// ── Adventskranz ────────────────────────────────────────────────────────
// A fir wreath with four red candles in the snow in front of the house.
// One more candle burns every Advent Sunday (29 Nov, 6, 13 and 20 Dec 2026).
export const ADVENT_SUNDAYS = ["2026-11-29", "2026-12-06", "2026-12-13", "2026-12-20"];
/** The wreath is out until Christmas Eve. */
export const WREATH_UNTIL = "2026-12-24";

export function candlesLit(today: string) {
  return ADVENT_SUNDAYS.filter((d) => d <= today).length;
}

export function createAdventWreath(lit: number) {
  const group = new THREE.Group();
  const disposables: { dispose: () => void }[] = [];
  const track = <T extends { dispose: () => void }>(x: T) => (disposables.push(x), x);
  const R = 0.36;

  // fir ring: a torus, roughened with lots of little needle tufts
  const fir = track(new THREE.MeshStandardMaterial({ color: 0x2c5a34, roughness: 0.95 }));
  const firDark = track(new THREE.MeshStandardMaterial({ color: 0x1f4528, roughness: 0.95 }));
  const ring = new THREE.Mesh(track(new THREE.TorusGeometry(R, 0.1, 10, 36)), fir);
  ring.rotation.x = Math.PI / 2;
  ring.position.y = 0.08;
  ring.scale.z = 0.75;
  group.add(ring);
  const tuftGeo = track(new THREE.ConeGeometry(0.035, 0.13, 5));
  for (let i = 0; i < 70; i++) {
    const a = (i / 70) * Math.PI * 2 + (i % 3) * 0.05;
    const out = (i % 5) / 4 - 0.5;
    const t = new THREE.Mesh(tuftGeo, i % 3 ? fir : firDark);
    t.position.set(Math.cos(a) * (R + out * 0.14), 0.1 + ((i * 7) % 5) * 0.012, Math.sin(a) * (R + out * 0.14));
    t.rotation.set(Math.PI / 2 - 0.4 + (i % 4) * 0.2, 0, -a + Math.PI / 2 + (i % 2 ? 0.5 : -0.5));
    group.add(t);
  }
  // red berries and little pine cones
  const berry = track(new THREE.MeshStandardMaterial({ color: 0xc8202a, roughness: 0.3 }));
  const cone = track(new THREE.MeshStandardMaterial({ color: 0x7a4b26, roughness: 0.9 }));
  const berryGeo = track(new THREE.SphereGeometry(0.026, 8, 6));
  const coneGeo = track(new THREE.SphereGeometry(0.045, 8, 6));
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2 + 0.4;
    const isCone = i % 3 === 0;
    const m = new THREE.Mesh(isCone ? coneGeo : berryGeo, isCone ? cone : berry);
    if (isCone) m.scale.set(0.8, 1.2, 0.8);
    m.position.set(Math.cos(a) * (R + 0.08), 0.15, Math.sin(a) * (R + 0.08));
    group.add(m);
  }

  // four candles with flames (the lit ones flicker and glow)
  const wax = track(new THREE.MeshStandardMaterial({ color: 0xb8232a, roughness: 0.55 }));
  const wick = track(new THREE.MeshBasicMaterial({ color: 0x222222 }));
  const flameMat = track(new THREE.MeshBasicMaterial({ color: 0xffd36a }));
  const glowC = document.createElement("canvas");
  glowC.width = glowC.height = 64;
  const gx = glowC.getContext("2d")!;
  const grad = gx.createRadialGradient(32, 32, 0, 32, 32, 32);
  grad.addColorStop(0, "rgba(255,220,140,0.9)");
  grad.addColorStop(0.35, "rgba(255,170,60,0.35)");
  grad.addColorStop(1, "rgba(255,150,40,0)");
  gx.fillStyle = grad;
  gx.fillRect(0, 0, 64, 64);
  const glowTex = track(new THREE.CanvasTexture(glowC));
  const candleGeo = track(new THREE.CylinderGeometry(0.05, 0.05, 0.26, 14));
  const flameGeo = track(new THREE.SphereGeometry(0.028, 10, 8));
  const flames: { flame: THREE.Mesh; glow: THREE.Sprite; phase: number }[] = [];
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
    const x = Math.cos(a) * R;
    const z = Math.sin(a) * R;
    const candle = new THREE.Mesh(candleGeo, wax);
    candle.position.set(x, 0.27, z);
    group.add(candle);
    const w = new THREE.Mesh(track(new THREE.CylinderGeometry(0.006, 0.006, 0.04, 4)), wick);
    w.position.set(x, 0.42, z);
    group.add(w);
    if (i < lit) {
      const flame = new THREE.Mesh(flameGeo, flameMat);
      flame.position.set(x, 0.47, z);
      flame.scale.set(1, 1.9, 1);
      group.add(flame);
      const glow = new THREE.Sprite(
        track(new THREE.SpriteMaterial({ map: glowTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })),
      );
      glow.position.set(x, 0.47, z);
      glow.scale.setScalar(0.32);
      group.add(glow);
      flames.push({ flame, glow, phase: i * 1.7 });
    }
  }
  const light = lit > 0 ? new THREE.PointLight(0xffb45a, 0.5 + lit * 0.25, 3, 2) : null;
  if (light) {
    light.position.set(0, 0.7, 0.2);
    group.add(light);
  }

  return {
    group,
    update(time: number, reduced: boolean) {
      let sum = 0;
      for (const f of flames) {
        const flick = reduced ? 1 : 0.85 + Math.sin(time * 13 + f.phase) * 0.08 + Math.sin(time * 23.7 + f.phase * 2) * 0.07;
        sum += flick;
        f.flame.scale.set(1, 1.9 * flick, 1);
        f.flame.rotation.z = reduced ? 0 : Math.sin(time * 7 + f.phase) * 0.12;
        f.glow.scale.setScalar(0.32 * flick);
      }
      if (light && flames.length) light.intensity = (0.5 + lit * 0.25) * (sum / flames.length);
    },
    dispose() {
      for (const d of disposables) d.dispose();
    },
  };
}
