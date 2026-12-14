// Browser-only probes for the "About You" page. Nothing here leaves the browser.
// Each probe returns null (or a "not supported" shape) instead of throwing, and
// none of them trigger a permission prompt.

// WMO weather code descriptions
export const WMO_CODES = {
  0: "clear sky",
  1: "mainly clear",
  2: "partly cloudy",
  3: "overcast",
  45: "foggy",
  48: "icy fog",
  51: "light drizzle",
  53: "moderate drizzle",
  55: "dense drizzle",
  61: "slight rain",
  63: "moderate rain",
  65: "heavy rain",
  71: "slight snow",
  73: "moderate snow",
  75: "heavy snow",
  77: "snow grains",
  80: "slight showers",
  81: "moderate showers",
  82: "violent showers",
  85: "slight snow showers",
  86: "heavy snow showers",
  95: "thunderstorm",
  96: "thunderstorm with slight hail",
  99: "thunderstorm with heavy hail",
};

// 53-bit string hash (cyrb53), returned as uppercase hex
export function hashString(str, seed = 0) {
  let h1 = 0xdeadbeef ^ seed;
  let h2 = 0x41c6ce57 ^ seed;
  for (let i = 0; i < str.length; i++) {
    const ch = str.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(16).toUpperCase();
}

function withTimeout(promise, ms, fallback = null) {
  return Promise.race([
    promise,
    new Promise((resolve) => setTimeout(() => resolve(fallback), ms)),
  ]);
}

export function getCanvasFingerprint() {
  try {
    const canvas = document.createElement("canvas");
    canvas.width = 200;
    canvas.height = 50;
    const ctx = canvas.getContext("2d");
    ctx.textBaseline = "top";
    ctx.font = "14px Arial";
    ctx.fillStyle = "#f60";
    ctx.fillRect(125, 1, 62, 20);
    ctx.fillStyle = "#069";
    ctx.fillText("BrowserFingerprint", 2, 15);
    ctx.fillStyle = "rgba(102, 204, 0, 0.7)";
    ctx.fillText("BrowserFingerprint", 4, 17);
    const data = canvas.toDataURL();
    // Simple hash
    let hash = 0;
    for (let i = 0; i < data.length; i++) {
      hash = (hash << 5) - hash + data.charCodeAt(i);
      hash |= 0;
    }
    return Math.abs(hash).toString(16).toUpperCase();
  } catch (e) {
    return null;
  }
}

export function getWebGLInfo() {
  try {
    const canvas = document.createElement("canvas");
    const gl = canvas.getContext("webgl") || canvas.getContext("experimental-webgl");
    if (!gl) return { vendor: null, renderer: null };
    const ext = gl.getExtension("WEBGL_debug_renderer_info");
    if (ext) {
      return {
        vendor: gl.getParameter(ext.UNMASKED_VENDOR_WEBGL),
        renderer: gl.getParameter(ext.UNMASKED_RENDERER_WEBGL),
      };
    }
    return {
      vendor: gl.getParameter(gl.VENDOR),
      renderer: gl.getParameter(gl.RENDERER),
    };
  } catch (e) {
    return { vendor: null, renderer: null };
  }
}

export function getPointerType() {
  if (window.matchMedia("(pointer: coarse)").matches) return "touch";
  if (window.matchMedia("(pointer: fine)").matches) return "mouse";
  if (window.matchMedia("(pointer: none)").matches) return "none";
  return "unknown";
}

const mq = (q) => {
  try {
    const m = window.matchMedia(q);
    return m.media === "not all" ? null : m.matches; // "not all" = query unsupported
  } catch (e) {
    return null;
  }
};

export function getDisplayCapabilities() {
  let gamut = null;
  if (mq("(color-gamut: rec2020)")) gamut = "Rec. 2020";
  else if (mq("(color-gamut: p3)")) gamut = "Display P3";
  else if (mq("(color-gamut: srgb)")) gamut = "sRGB";
  return {
    gamut,
    hdr: mq("(dynamic-range: high)"),
    forcedColors: mq("(forced-colors: active)"),
    reducedTransparency: mq("(prefers-reduced-transparency: reduce)"),
    multiScreen: typeof window.screen.isExtended === "boolean" ? window.screen.isExtended : null,
  };
}

export function getScrollbarWidth() {
  try {
    const el = document.createElement("div");
    el.style.cssText = "position:absolute;top:-9999px;width:100px;height:100px;overflow:scroll";
    document.body.appendChild(el);
    const w = el.offsetWidth - el.clientWidth;
    el.remove();
    return w;
  } catch (e) {
    return null;
  }
}

// ---------------------------------------------------------------------------
// Privacy
// ---------------------------------------------------------------------------

function isChromium() {
  return (
    !!navigator.userAgentData?.brands?.some((b) => b.brand === "Chromium") ||
    (!!window.chrome && /Chrome\//.test(navigator.userAgent))
  );
}

export async function getStorageEstimate() {
  try {
    if (!navigator.storage?.estimate) return null;
    const { usage, quota } = await navigator.storage.estimate();
    return { usage, quota };
  } catch (e) {
    return null;
  }
}

// Returns true (private window), false (normal window) or null (couldn't tell).
export async function detectIncognito(storageEstimate) {
  try {
    if (isChromium()) {
      if (!storageEstimate?.quota) return null;
      // Chromium caps incognito storage quota relative to the JS heap limit
      const heapLimit = window.performance?.memory?.jsHeapSizeLimit ?? 1073741824;
      return storageEstimate.quota < heapLimit * 2;
    }
    if (navigator.storage?.getDirectory) {
      try {
        await navigator.storage.getDirectory();
        return false;
      } catch (e) {
        // Firefox private: SecurityError; Safari private: "unknown transient reason"
        if (e?.name === "SecurityError" || /unknown transient reason/i.test(e?.message || "")) {
          return true;
        }
        return null;
      }
    }
    return null;
  } catch (e) {
    return null;
  }
}

export async function detectBrave() {
  try {
    return navigator.brave?.isBrave ? await navigator.brave.isBrave() : false;
  } catch (e) {
    return false;
  }
}

export async function detectAdBlocker() {
  try {
    const bait = document.createElement("div");
    bait.className = "adsbox ad-banner adsbygoogle ad-placement pub_300x250 textads";
    bait.setAttribute("aria-hidden", "true");
    bait.style.cssText = "position:absolute;left:-9999px;top:-9999px;width:10px;height:10px;";
    bait.innerHTML = "&nbsp;";
    document.body.appendChild(bait);
    await new Promise((resolve) => setTimeout(resolve, 150));
    const style = window.getComputedStyle(bait);
    const blocked =
      !bait.isConnected ||
      bait.offsetHeight === 0 ||
      style.display === "none" ||
      style.visibility === "hidden";
    bait.remove();
    return blocked;
  } catch (e) {
    return null;
  }
}

// Gathers ICE candidates against a public STUN server to discover the public IP
// WebRTC uses (may differ from the HTTP IP when a VPN leaks) and any LAN IP.
export function getWebRTCIps(timeout = 3000) {
  return new Promise((resolve) => {
    const RTC = window.RTCPeerConnection || window.webkitRTCPeerConnection;
    if (!RTC) return resolve(null);
    const publicIps = new Set();
    const localIps = new Set();
    let pc;
    let finished = false;
    const finish = () => {
      if (finished) return;
      finished = true;
      clearTimeout(timer);
      try {
        pc.close();
      } catch (e) {}
      resolve({ publicIps: Array.from(publicIps), localIps: Array.from(localIps) });
    };
    const timer = setTimeout(finish, timeout);
    try {
      pc = new RTC({ iceServers: [{ urls: "stun:stun.l.google.com:19302" }] });
      pc.onicecandidate = (e) => {
        if (!e.candidate) return finish();
        const parts = (e.candidate.candidate || "").split(" ");
        const address = e.candidate.address || parts[4];
        const type = e.candidate.type || parts[7];
        if (!address || address.endsWith(".local")) return; // mDNS-obfuscated
        if (type === "srflx") publicIps.add(address);
        else if (type === "host") localIps.add(address);
      };
      pc.createDataChannel("probe");
      pc.createOffer()
        .then((offer) => pc.setLocalDescription(offer))
        .catch(finish);
    } catch (e) {
      finish();
    }
  });
}

const PERMISSION_NAMES = [
  ["geolocation", "location"],
  ["notifications", "notifications"],
  ["camera", "camera"],
  ["microphone", "microphone"],
  ["clipboard-read", "clipboard"],
  ["persistent-storage", "persistent storage"],
];

export async function getPermissionStates() {
  if (!navigator.permissions?.query) return null;
  const granted = [];
  const denied = [];
  await Promise.all(
    PERMISSION_NAMES.map(async ([name, label]) => {
      try {
        const status = await navigator.permissions.query({ name });
        if (status.state === "granted") granted.push(label);
        else if (status.state === "denied") denied.push(label);
      } catch (e) {
        // permission name not supported by this browser
      }
    })
  );
  return { granted, denied };
}

// ---------------------------------------------------------------------------
// Device
// ---------------------------------------------------------------------------

export async function getClientHints() {
  try {
    const uad = navigator.userAgentData;
    if (!uad?.getHighEntropyValues) return null;
    const v = await uad.getHighEntropyValues([
      "architecture",
      "bitness",
      "model",
      "platformVersion",
      "fullVersionList",
    ]);
    let platformLabel = null;
    const major = parseInt(v.platformVersion, 10);
    if (v.platform === "Windows" && !Number.isNaN(major)) {
      platformLabel = major >= 13 ? "Windows 11" : major > 0 ? "Windows 10" : "Windows 7/8";
    } else if (v.platform && v.platformVersion) {
      platformLabel = `${v.platform} ${v.platformVersion}`;
    }
    const brand =
      (v.fullVersionList || []).find((b) => !/Not.?A.?Brand|Chromium/i.test(b.brand)) ||
      (v.fullVersionList || []).find((b) => b.brand === "Chromium");
    let cpu = null;
    if (v.architecture) {
      cpu =
        v.architecture === "arm" && v.platform === "macOS"
          ? "Apple Silicon (ARM)"
          : v.architecture === "arm"
          ? "ARM"
          : v.architecture === "x86"
          ? "Intel/AMD (x86)"
          : v.architecture;
    }
    return {
      cpu,
      bitness: v.bitness || null,
      model: v.model || null,
      platformLabel,
      browser: brand ? `${brand.brand} ${brand.version}` : null,
    };
  } catch (e) {
    return null;
  }
}

const KNOWN_LAYOUTS = {
  QWERTY: "QWERTY",
  QWERTZ: "QWERTZ",
  AZERTY: "AZERTY",
  "',.PYF": "Dvorak",
  QWFPGJ: "Colemak",
  QWFPBJ: "Colemak-DH",
};

export async function getKeyboardLayout() {
  try {
    if (!navigator.keyboard?.getLayoutMap) return null;
    const map = await navigator.keyboard.getLayoutMap();
    const keys = ["KeyQ", "KeyW", "KeyE", "KeyR", "KeyT", "KeyY"]
      .map((k) => map.get(k) || "")
      .join("")
      .toUpperCase();
    if (!keys) return null;
    return { keys, name: KNOWN_LAYOUTS[keys] || null };
  } catch (e) {
    return null;
  }
}

// Fonts grouped by what their presence hints at. Roboto is deliberately absent:
// this site loads it as a web font, which would make it a false positive.
const FONT_GROUPS = [
  { hint: "Microsoft Office", fonts: ["Calibri", "Cambria", "Candara", "Constantia", "Corbel", "Aptos"] },
  { hint: "Windows", fonts: ["Segoe UI", "Bahnschrift", "Ebrima", "Gadugi", "Leelawadee UI"] },
  { hint: "macOS / iOS", fonts: ["Helvetica Neue", "Avenir", "Menlo", "Monaco", "Optima", "Apple Chancery"] },
  { hint: "Linux", fonts: ["Ubuntu", "DejaVu Sans", "Liberation Sans", "Cantarell", "Noto Sans"] },
  { hint: "a developer setup", fonts: ["Fira Code", "JetBrains Mono", "Source Code Pro", "Cascadia Code", "Hack", "Inconsolata"] },
  { hint: "Adobe Creative Cloud", fonts: ["Myriad Pro", "Minion Pro", "Adobe Garamond Pro", "Adobe Caslon Pro"] },
  { hint: "design tools", fonts: ["Inter", "Montserrat", "Open Sans", "Lato", "Poppins"] },
  { hint: "classic fonts", fonts: ["Arial", "Times New Roman", "Courier New", "Georgia", "Verdana", "Comic Sans MS", "Impact"] },
];

export function detectFonts() {
  try {
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");
    const sample = "mmmmmmmmmmlli1WW@#ÄÖ";
    const bases = ["monospace", "sans-serif", "serif"];
    const baseWidth = {};
    bases.forEach((b) => {
      ctx.font = `72px ${b}`;
      baseWidth[b] = ctx.measureText(sample).width;
    });
    const detected = [];
    const hints = [];
    FONT_GROUPS.forEach((group) => {
      const found = group.fonts.filter((font) =>
        bases.some((b) => {
          ctx.font = `72px "${font}", ${b}`;
          return ctx.measureText(sample).width !== baseWidth[b];
        })
      );
      if (found.length) {
        detected.push(...found);
        if (group.hint !== "classic fonts") hints.push(group.hint);
      }
    });
    const total = FONT_GROUPS.reduce((n, g) => n + g.fonts.length, 0);
    return { detected, hints, total };
  } catch (e) {
    return null;
  }
}

export async function getSpeechVoices() {
  try {
    const synth = window.speechSynthesis;
    if (!synth) return null;
    let voices = synth.getVoices();
    if (!voices.length) {
      voices = await withTimeout(
        new Promise((resolve) => {
          synth.addEventListener("voiceschanged", () => resolve(synth.getVoices()), {
            once: true,
          });
        }),
        1500,
        []
      );
    }
    if (!voices.length) return null;
    let langNames = null;
    try {
      langNames = new Intl.DisplayNames(["en"], { type: "language" });
    } catch (e) {}
    const langs = Array.from(
      new Set(voices.map((v) => (v.lang || "").split(/[-_]/)[0]).filter(Boolean))
    ).map((l) => (langNames ? langNames.of(l) : l));
    return {
      count: voices.length,
      localCount: voices.filter((v) => v.localService).length,
      languages: langs,
      sample: voices.slice(0, 4).map((v) => v.name),
    };
  } catch (e) {
    return null;
  }
}

export async function getAudioFingerprint() {
  try {
    const Ctx = window.OfflineAudioContext || window.webkitOfflineAudioContext;
    if (!Ctx) return null;
    const ctx = new Ctx(1, 44100, 44100);
    const osc = ctx.createOscillator();
    osc.type = "triangle";
    osc.frequency.value = 10000;
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -50;
    comp.knee.value = 40;
    comp.ratio.value = 12;
    comp.attack.value = 0;
    comp.release.value = 0.25;
    osc.connect(comp);
    comp.connect(ctx.destination);
    osc.start(0);
    const buffer = await withTimeout(ctx.startRendering(), 2000);
    if (!buffer) return null;
    const data = buffer.getChannelData(0);
    let sum = 0;
    for (let i = 4500; i < 5000; i++) sum += Math.abs(data[i]);
    return hashString(sum.toString());
  } catch (e) {
    return null;
  }
}

export async function getWebGPUInfo() {
  try {
    if (!navigator.gpu) return null;
    const adapter = await withTimeout(navigator.gpu.requestAdapter(), 2000);
    if (!adapter) return null;
    const info =
      adapter.info ||
      (adapter.requestAdapterInfo ? await adapter.requestAdapterInfo() : null);
    if (!info) return null;
    return {
      vendor: info.vendor || null,
      architecture: info.architecture || null,
      description: info.description || null,
    };
  } catch (e) {
    return null;
  }
}

export function runCpuBenchmark() {
  try {
    const t0 = performance.now();
    let x = 0;
    for (let i = 0; i < 1e6; i++) x += Math.sqrt(i) * Math.sin(i);
    const ms = performance.now() - t0;
    if (ms <= 0) return null; // frozen/virtual clock
    // keep `x` observable so the loop can't be optimised away
    if (x === Infinity) return null;
    const label = ms < 70 ? "fast 🚀" : ms < 180 ? "average 🚗" : "on the slower side 🐢";
    return { ms: Math.round(ms), label };
  } catch (e) {
    return null;
  }
}

export function getPageLoadTime() {
  try {
    const nav = performance.getEntriesByType?.("navigation")?.[0];
    if (nav && nav.loadEventEnd > 0) return Math.round(nav.loadEventEnd);
    const t = performance.timing;
    if (t && t.loadEventEnd > 0) return t.loadEventEnd - t.navigationStart;
    return null;
  } catch (e) {
    return null;
  }
}

// ---------------------------------------------------------------------------
// Time & place helpers
// ---------------------------------------------------------------------------

export function timeOfDayRemark(hour) {
  if (hour < 5) return "you're up very late, burning the midnight oil 🦉";
  if (hour < 12) return "good morning ☀️";
  if (hour < 17) return "good afternoon 🌤️";
  if (hour < 21) return "good evening 🌆";
  return "it's getting late, a night owl perhaps 🌙";
}

// Current UTC offset (minutes) of an IANA time zone
export function tzOffsetMinutes(timeZone, now = new Date()) {
  try {
    // drop seconds/ms, which the formatted parts below don't carry
    const date = new Date(Math.floor(now.getTime() / 60000) * 60000);
    const parts = new Intl.DateTimeFormat("en-US", {
      timeZone,
      hourCycle: "h23",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
    }).formatToParts(date);
    const get = (t) => Number(parts.find((p) => p.type === t).value);
    const asUtc = Date.UTC(get("year"), get("month") - 1, get("day"), get("hour"), get("minute"));
    return Math.round((asUtc - date.getTime()) / 60000);
  } catch (e) {
    return null;
  }
}

const MOON_PHASES = [
  ["new moon", "🌑"],
  ["waxing crescent", "🌒"],
  ["first quarter", "🌓"],
  ["waxing gibbous", "🌔"],
  ["full moon", "🌕"],
  ["waning gibbous", "🌖"],
  ["last quarter", "🌗"],
  ["waning crescent", "🌘"],
];

export function getMoonPhase(date = new Date()) {
  const synodic = 29.530588853;
  const knownNewMoon = Date.UTC(2000, 0, 6, 18, 14);
  const age = (((date.getTime() - knownNewMoon) / 86400000) % synodic + synodic) % synodic;
  const index = Math.round((age / synodic) * 8) % 8;
  const illumination = Math.round(((1 - Math.cos((2 * Math.PI * age) / synodic)) / 2) * 100);
  return { name: MOON_PHASES[index][0], emoji: MOON_PHASES[index][1], illumination };
}

// Countries that drive on the left (ISO 3166-1 alpha-2)
const LEFT_HAND_TRAFFIC = new Set(
  (
    "AG AI AU BB BD BM BN BS BT BW CC CK CX CY DM FJ FK GB GD GG GY HK ID IE IM IN JE JM JP " +
    "KE KI KN KY LC LK LS MO MS MT MU MV MW MY MZ NA NF NP NR NU NZ PG PK PN SB SC SG SH SR " +
    "SZ TC TH TK TL TO TT TV TZ UG VC VG VI WS ZA ZM ZW"
  ).split(" ")
);

export function drivesOnLeft(countryCode) {
  return countryCode ? LEFT_HAND_TRAFFIC.has(countryCode.toUpperCase()) : null;
}

// Hosting / VPN providers whose ASN names commonly show up for VPN exit IPs
const HOSTING_ORG_PATTERN =
  /amazon|aws|google cloud|microsoft|azure|digitalocean|linode|akamai|ovh|hetzner|vultr|choopa|m247|datacamp|leaseweb|contabo|scaleway|cdn77|mullvad|proton|nord|surfshark|private internet|expressvpn|packethub|tzulo|hostinger|oracle/i;

export function looksLikeHostingOrg(org) {
  return !!org && HOSTING_ORG_PATTERN.test(org);
}
