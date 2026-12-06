import * as THREE from "three";

/**
 * One hidden gem per day (1 Dec – 8 Jan). Each has a target (what she has to
 * press), a mode ("tap", or "hold": a double tap or a half-second hold, used
 * on the characters so a single tap still makes them hop and talk) and an effect.
 * Change anything in SECRETS at the bottom.
 */

export type TargetName =
  | "elf" | "elf2" | "robin" | "snowman" | "penguin" | "reindeer" | "boots" | "christkind"
  | "chimney" | "attic" | "roof" | "wreath" | "sign" | "bulbs" | "spot";

export type SecretSound =
  | "boop" | "chime" | "clink" | "pop" | "jingle" | "puff" | "whoosh" | "star" | "boom" | "knock" | "land";

/** Where the 23 Dec treasure is "buried" (a faint ✕ is drawn there that day). */
export const TREASURE_SPOT = { x: 1.3, z: 3.9, r: 0.6 };

export type EmojiOpts = { count?: number; spread?: number; rise?: number; size?: number; life?: number };

export type SecretCtx = {
  /** top-centre of what was pressed (a character's head, the chimney…) */
  top: THREE.Vector3;
  /** the exact spot that was touched */
  point: THREE.Vector3;
  daysLeft: number;
  /** the New Year's party is still going (31 Dec, or 1 Jan before 8:00) */
  partyOn: boolean;
  say(text: string): void;
  hop(): void;
  wiggle(ms?: number): void;
  sparkles(at: THREE.Vector3, strength?: number): void;
  confetti(at: THREE.Vector3, strength?: number): void;
  emojis(list: string[], at: THREE.Vector3, o?: EmojiOpts): void;
  runAcross(emoji: string): void;
  sound(name: SecretSound): void;
  smoke(): void;
  shootingStar(): void;
  window(colors: number[], ms: number, step?: number): void;
  flashBulbs(): void;
  flash(): void;
  fireworks(n?: number): void;
  later(ms: number, fn: () => void): void;
};

export type Secret = {
  target: TargetName;
  mode: "tap" | "hold";
  /** for you only (shown in the console with &geheimnis=1) */
  hint: string;
  run: (c: SecretCtx) => void;
};

/* ── emoji particles: float up and fade, or run across the snow ───────── */
export function createEmojiFx() {
  const group = new THREE.Group();
  const textures = new Map<string, THREE.CanvasTexture>();
  type P = {
    s: THREE.Sprite;
    v: THREE.Vector3;
    age: number;
    life: number;
    size: number;
    kind: "pop" | "run";
    from?: THREE.Vector3;
    to?: THREE.Vector3;
  };
  const live: P[] = [];

  const tex = (e: string) => {
    let t = textures.get(e);
    if (!t) {
      const c = document.createElement("canvas");
      c.width = c.height = 128;
      const x = c.getContext("2d")!;
      x.textAlign = "center";
      x.textBaseline = "middle";
      x.font = '92px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",system-ui,sans-serif';
      x.fillText(e, 64, 70);
      t = new THREE.CanvasTexture(c);
      t.colorSpace = THREE.SRGBColorSpace;
      textures.set(e, t);
    }
    return t;
  };
  const make = (e: string) => {
    const s = new THREE.Sprite(
      new THREE.SpriteMaterial({ map: tex(e), transparent: true, depthTest: false, depthWrite: false }),
    );
    s.renderOrder = 10;
    s.visible = false;
    group.add(s);
    return s;
  };

  return {
    group,
    burst(list: string[], at: THREE.Vector3, o: EmojiOpts = {}) {
      const { count = 8, spread = 1.1, rise = 2.2, size = 0.5, life = 1.9 } = o;
      for (let i = 0; i < count; i++) {
        const s = make(list[i % list.length]);
        s.position.copy(at);
        live.push({
          s,
          kind: "pop",
          age: -i * 0.07,
          life: life * (0.8 + Math.random() * 0.4),
          size: size * (0.8 + Math.random() * 0.5),
          v: new THREE.Vector3(
            (Math.random() - 0.5) * spread * 2,
            rise * (0.55 + Math.random() * 0.6),
            (Math.random() - 0.5) * spread,
          ),
        });
      }
    },
    run(e: string, from: THREE.Vector3, to: THREE.Vector3, size = 0.8, life = 2.8) {
      live.push({ s: make(e), kind: "run", age: 0, life, size, v: new THREE.Vector3(), from: from.clone(), to: to.clone() });
    },
    update(dt: number) {
      for (let i = live.length - 1; i >= 0; i--) {
        const p = live[i];
        p.age += dt;
        if (p.age < 0) continue;
        const k = p.age / p.life;
        const mat = p.s.material as THREE.SpriteMaterial;
        if (k >= 1) {
          group.remove(p.s);
          mat.dispose();
          live.splice(i, 1);
          continue;
        }
        p.s.visible = true;
        if (p.kind === "pop") {
          p.v.y -= 0.35 * dt;
          p.s.position.addScaledVector(p.v, dt);
          p.v.multiplyScalar(Math.pow(0.7, dt));
          mat.opacity = k < 0.7 ? 1 : (1 - k) / 0.3;
        } else {
          p.s.position.lerpVectors(p.from!, p.to!, k);
          p.s.position.y += Math.abs(Math.sin(k * Math.PI * 7)) * 0.22;
          mat.opacity = Math.min(1, k * 8, (1 - k) * 8);
        }
        p.s.scale.setScalar(p.size * Math.min(1, p.age / 0.18));
      }
    },
    dispose() {
      for (const p of live) (p.s.material as THREE.SpriteMaterial).dispose();
      live.length = 0;
      textures.forEach((t) => t.dispose());
      textures.clear();
    },
  };
}

/* ── the gems ──────────────────────────────────────────────────────────── */
const hearts = (c: SecretCtx) => c.emojis(["❤️", "💕", "💗", "💖"], c.top, { count: 12, rise: 2.6 });

export const SECRETS: Record<string, Secret> = {
  "2026-12-01": { target: "attic", mode: "tap", hint: "Tap the round attic window",
    run: (c) => { c.window([0x1a1a1a, 0xffcf7a, 0x1a1a1a, 0xffcf7a], 900); c.sparkles(c.top, 0.8); c.sound("chime"); c.say("Willkommen! Hier wohnt ein ganzer Adventskalender 🎄"); } },
  "2026-12-02": { target: "robin", mode: "hold", hint: "Hold the robin",
    run: (c) => { c.emojis(["🍿"], c.top, { count: 10, rise: 2.6 }); c.hop(); c.sound("pop"); c.say("Piep! Popcorn gefällig? 🍿"); } },
  "2026-12-03": { target: "snowman", mode: "hold", hint: "Hold the snowman",
    run: (c) => { c.emojis(["💆‍♀️", "😌", "✨"], c.top, { count: 8 }); c.wiggle(900); c.sound("puff"); c.say("Ahhh… genau da 😌"); } },
  "2026-12-04": { target: "chimney", mode: "tap", hint: "Tap the chimney",
    run: (c) => { c.smoke(); c.emojis(["🎵", "🎶", "🎵"], c.top, { count: 10, rise: 3 }); c.sound("jingle"); c.say("Ein Lied aus dem Schornstein! 🎶"); } },
  "2026-12-05": { target: "elf", mode: "hold", hint: "Hold the elf",
    run: (c) => { c.emojis(["📜", "🪑", "✨"], c.top, { count: 8 }); c.hop(); c.say("Pienso mesa y digo… silla? 🪑"); } },
  "2026-12-06": { target: "boots", mode: "hold", hint: "Hold the Nikolaus boots",
    run: (c) => { c.emojis(["🍬", "🍊", "🍫", "🥜", "🍭"], c.top, { count: 16, rise: 1.6, spread: 1 }); c.sound("chime"); c.say("Der Nikolaus war da! 🍬"); } },
  "2026-12-07": { target: "chimney", mode: "tap", hint: "Tap the chimney",
    run: (c) => { c.smoke(); c.later(500, c.smoke); c.emojis(["♨️", "🧖‍♀️", "💦"], c.top, { count: 9 }); c.sound("puff"); c.say("Aufguss! Gleich wird's heiß 🔥"); } },
  "2026-12-08": { target: "attic", mode: "tap", hint: "Tap the attic window",
    run: (c) => { c.window([0x7fc4ec, 0xffd36a], 2400, 0.9); c.sparkles(c.top, 0.8); c.say("…kann alles Trübe sonnvergoldet sehen ☀️"); } },
  "2026-12-09": { target: "reindeer", mode: "hold", hint: "Hold the reindeer",
    run: (c) => { c.emojis(["🐟", "🌊", "🐠"], c.top, { count: 10 }); c.hop(); c.sound("pop"); c.say("Platsch! Wie in O Trece 🌊"); } },
  "2026-12-10": { target: "wreath", mode: "tap", hint: "Tap the little table with the wreath",
    run: (c) => { c.emojis(["🎭", "🎟️", "✨"], c.top, { count: 9 }); c.sound("chime"); c.say("Morgen: Vorhang auf! 🎭"); } },
  "2026-12-11": { target: "penguin", mode: "hold", hint: "Hold the penguin",
    run: (c) => { c.flash(); c.emojis(["📸"], c.top, { count: 5 }); c.hop(); c.sound("pop"); c.say("Cheese! 📸"); } },
  "2026-12-12": { target: "bulbs", mode: "tap", hint: "Tap any of the fairy lights",
    run: (c) => { c.flashBulbs(); c.confetti(c.point, 0.8); c.sound("jingle"); c.say("Disco, disco! 🪩"); } },
  "2026-12-13": { target: "snowman", mode: "hold", hint: "Hold the snowman",
    run: (c) => { c.emojis(["🍜", "🥢", "😋"], c.top, { count: 9 }); c.hop(); c.say("Pho gegen den Kater 🍜"); } },
  "2026-12-14": { target: "elf", mode: "hold", hint: "Hold the elf",
    run: (c) => { c.runAcross("🚲"); [0, 350, 1000].forEach((ms) => c.later(ms, () => c.sound("boop"))); c.say("Heute fahre ich! 🚲"); } },
  "2026-12-15": { target: "attic", mode: "tap", hint: "Tap the attic window",
    run: (c) => { c.window([0xff6fa5], 2600); c.emojis(["😏", "🙈"], c.top, { count: 6 }); c.sound("boop"); c.say("Psst… nicht hinschauen 🙈"); } },
  "2026-12-16": { target: "elf", mode: "hold", hint: "Hold the elf",
    run: (c) => { hearts(c); c.hop(); c.say("Danke zurück ❤️"); } },
  "2026-12-17": { target: "reindeer", mode: "hold", hint: "Hold the reindeer",
    run: (c) => { c.emojis(["🧳", "✈️"], c.top, { count: 7 }); c.hop(); c.wiggle(700); c.say("Koffer gepackt? Es geht bald los! 🧳"); } },
  "2026-12-18": { target: "chimney", mode: "tap", hint: "Tap the chimney",
    run: (c) => { c.smoke(); c.emojis(["🍕", "🇮🇹", "🍝"], c.top, { count: 9 }); c.sound("jingle"); c.say("Mamma mia! 🇮🇹"); } },
  "2026-12-19": { target: "wreath", mode: "tap", hint: "Tap the little table with the wreath",
    run: (c) => { c.emojis(["🍹", "🍊"], c.top, { count: 8 }); c.sound("clink"); c.say("Un Pirlo, per favore! 🍹"); } },
  "2026-12-20": { target: "robin", mode: "hold", hint: "Hold the robin",
    run: (c) => { c.emojis(["🇮🇹", "💚", "🤍", "❤️"], c.top, { count: 10 }); c.hop(); c.say("Cip cip! Ciao bella! 🇮🇹"); } },
  "2026-12-21": { target: "roof", mode: "tap", hint: "Tap the snowy roof",
    run: (c) => { c.emojis(["🪙", "🍀", "💶"], c.point, { count: 14, rise: 2 }); c.sound("chime"); c.say("Wenn wir gewinnen… 🍀"); } },
  "2026-12-22": { target: "sign", mode: "tap", hint: "Tap the countdown sign (on the side of the house)",
    run: (c) => { c.wiggle(900); c.emojis(["⏳", "❤️"], c.top, { count: 8 }); c.sound("knock"); c.say(`Noch ${c.daysLeft} Tage… ❤️`); } },
  "2026-12-23": { target: "spot", mode: "tap", hint: "Tap the ✕ in the snow",
    run: (c) => { c.sparkles(c.point, 1.4); c.emojis(["💎", "🎁", "✨", "🗝️"], c.point, { count: 12 }); c.sound("chime"); c.say("Schatz gefunden! 💎 …aber der echte liegt in deiner Wohnung 😉"); } },
  "2026-12-24": { target: "christkind", mode: "hold", hint: "Hold the Christkind",
    run: (c) => { c.sparkles(c.top, 1.8); c.emojis(["✨", "⭐", "🔔"], c.top, { count: 12 }); c.hop(); c.sound("jingle"); c.say("Frohe Weihnachten, Fabi! ✨"); } },
  "2026-12-25": { target: "chimney", mode: "tap", hint: "Tap the chimney",
    run: (c) => { c.runAcross("🛷"); c.emojis(["🎅", "🎁"], c.top, { count: 6 }); c.sound("jingle"); c.say("Ho ho ho… war da jemand auf dem Dach? 🎅"); } },
  "2026-12-26": { target: "elf", mode: "hold", hint: "Hold the elf",
    run: (c) => { c.emojis(["💤", "🍪", "😴"], c.top, { count: 8 }); c.sound("puff"); c.say("Zzz… zu viele Plätzchen gestern 🍪"); } },
  "2026-12-27": { target: "penguin", mode: "hold", hint: "Hold the penguin",
    run: (c) => { c.emojis(["🎬", "🍿", "🎞️"], c.top, { count: 9 }); c.hop(); c.say("Film ab! 🎬"); } },
  "2026-12-28": { target: "attic", mode: "tap", hint: "Tap the attic window",
    run: (c) => { c.window([0x9fd3ff, 0x4d6fa8, 0xdff0ff, 0x2c3f66, 0xbfe0ff], 2600); c.sound("pop"); c.say("Und Action! 🎬"); } },
  "2026-12-29": { target: "robin", mode: "hold", hint: "Hold the robin",
    run: (c) => { c.shootingStar(); c.emojis(["⭐", "🌠", "✨"], c.top, { count: 10 }); c.hop(); c.say("Wünsch dir was ✨"); } },
  "2026-12-30": { target: "elf", mode: "hold", hint: "Hold the elf",
    run: (c) => { hearts(c); c.hop(); c.say("¿Qué es poesía? …eres tú 💗"); } },
  "2026-12-31": { target: "elf", mode: "hold", hint: "Hold the elf in the tuxedo",
    run: (c) => { c.fireworks(4); c.confetti(c.top, 0.7); c.sound("clink"); c.hop(); c.say("Guten Rutsch! 🥂"); } },
  "2027-01-01": { target: "elf2", mode: "hold", hint: "Hold the other elf (asleep, or in the gown)",
    run: (c) => {
      c.emojis(c.partyOn ? ["🥂", "🎉"] : ["💤", "❓"], c.top, { count: 8 });
      c.hop();
      c.sound("pop");
      c.say(c.partyOn ? "Prost Neujahr! 🥂" : "Hä? Schon Neujahr?! 😵");
    } },
  "2027-01-02": { target: "chimney", mode: "tap", hint: "Tap the chimney",
    run: (c) => { c.smoke(); hearts(c); c.sound("puff"); c.say("Heute Rauchzeichen: ich hab dich lieb ❤️"); } },
  "2027-01-03": { target: "snowman", mode: "hold", hint: "Hold the snowman",
    run: (c) => { c.emojis(["⛪", "🐚", "🐙"], c.top, { count: 9 }); c.hop(); c.say("¡Ultreia! Auf nach Santiago 🐚"); } },
  "2027-01-04": { target: "elf", mode: "hold", hint: "Hold the elf",
    run: (c) => { hearts(c); c.hop(); c.say("Guten Morgen, kleine Äuglein 🥰"); } },
  "2027-01-05": { target: "penguin", mode: "hold", hint: "Hold the penguin",
    run: (c) => { c.emojis(["👑", "⭐", "🐧"], c.top, { count: 9 }); c.sparkles(c.top, 1.2); c.hop(); c.sound("chime"); c.say("Melchior, Kaspar, Balthasar… und Pingu! 👑"); } },
  "2027-01-06": { target: "attic", mode: "tap", hint: "Tap the attic window",
    run: (c) => { c.window([0xffb347, 0xffe3a3, 0xffb347], 2400); c.emojis(["🍺", "🍻"], c.top, { count: 8 }); c.sound("clink"); c.say("Boazn geöffnet! 🍺"); } },
  "2027-01-07": { target: "sign", mode: "tap", hint: "Tap the countdown sign (on the side of the house)",
    run: (c) => { c.runAcross("✈️"); c.wiggle(700); c.sound("whoosh"); c.say("Gleich bin ich da… ✈️"); } },
  "2027-01-08": { target: "elf", mode: "hold", hint: "Hold the elf",
    run: (c) => { c.emojis(["🤫", "🎉"], c.top, { count: 8 }); c.hop(); c.say("Psst… ich sag nix. Aber schau mal bei den letzten Türchen 🤫"); } },
};

export const GEM_TOTAL = Object.keys(SECRETS).length;

/** What the ✨ counter tells her when she asks: a little riddle, not the answer. */
const CHARACTER_RIDDLES: Partial<Record<TargetName, string>> = {
  elf: "Der Kleinste mit der Mütze weiß heute mehr als sonst…",
  elf2: "Nicht der, sondern die andere…",
  robin: "Wer piept denn da oben?",
  snowman: "Heute hat jemand mit Karottennase was zu erzählen…",
  penguin: "Wer watschelt denn da?",
  reindeer: "Jemand mit Geweih hat heute ein Geheimnis…",
  boots: "Schau mal, wer heute vor der Tür steht…",
  christkind: "Heute schwebt das Geheimnis…",
};
const OBJECT_RIDDLES: Partial<Record<TargetName, string>> = {
  attic: "Ganz oben schaut ein rundes Auge in die Welt…",
  chimney: "Wo der Rauch rauskommt, wohnt heute ein Geheimnis…",
  roof: "Da liegt viel Schnee, und keiner schaut hin…",
  bulbs: "Kleine Lichter, großes Geheimnis…",
  wreath: "Wo heute die Kerzen brennen…",
  sign: "Wer zählt hier eigentlich die Tage?",
  spot: "X marks the spot… irgendwo im Schnee",
};
export function gemTip(s: Secret): string {
  const riddle = CHARACTER_RIDDLES[s.target];
  // characters need a double tap: say so, without saying which one
  if (riddle) return `${riddle} (zweimal klopfen 😉)`;
  return OBJECT_RIDDLES[s.target] ?? "Heute versteckt sich noch ein Geheimnis 👀";
}
