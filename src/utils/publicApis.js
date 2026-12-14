// Keyless, CORS-enabled public APIs used by the "About You" page.
// Every exported lookup resolves to a normalized object, or null on any failure,
// so a single unavailable service never breaks the page.

export async function fetchWithTimeout(url, { timeout = 5000, ...opts } = {}) {
  const ctrl = new AbortController();
  const id = setTimeout(() => ctrl.abort(), timeout);
  try {
    return await fetch(url, { ...opts, signal: ctrl.signal });
  } finally {
    clearTimeout(id);
  }
}

export async function fetchJson(url, opts) {
  const res = await fetchWithTimeout(url, opts);
  // 204 = "no content" (e.g. nager.at for an unsupported country)
  if (!res.ok || res.status === 204) throw new Error(`HTTP ${res.status} for ${url}`);
  return res.json();
}

export async function fetchText(url, opts) {
  const res = await fetchWithTimeout(url, opts);
  if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
  return res.text();
}

async function safe(fn) {
  try {
    return await fn();
  } catch (e) {
    return null;
  }
}

export function flagEmoji(countryCode) {
  if (!countryCode || countryCode.length !== 2) return "";
  return String.fromCodePoint(
    ...countryCode.toUpperCase().split("").map((c) => 127397 + c.charCodeAt(0))
  );
}

export function countryName(countryCode) {
  try {
    return new Intl.DisplayNames(["en"], { type: "region" }).of(countryCode);
  } catch (e) {
    return countryCode;
  }
}

// ---------------------------------------------------------------------------
// IP geolocation with fallbacks (ipapi.co rate-limits aggressively)
// ---------------------------------------------------------------------------

function fromIpapiCo(d) {
  if (!d || d.error || !d.ip) throw new Error(d?.reason || "ipapi.co failed");
  return {
    source: "ipapi.co",
    ip: d.ip,
    org: d.org,
    asn: d.asn,
    city: d.city,
    region: d.region,
    country_name: d.country_name,
    country_code: d.country_code,
    postal: d.postal,
    latitude: d.latitude,
    longitude: d.longitude,
    timezone: d.timezone,
    in_eu: d.in_eu,
    currency: d.currency,
    currency_name: d.currency_name,
    calling_code: d.country_calling_code,
    capital: d.country_capital,
  };
}

function fromIpwhois(d) {
  if (!d || d.success === false || !d.ip) throw new Error(d?.message || "ipwho.is failed");
  return {
    source: "ipwho.is",
    ip: d.ip,
    org: d.connection?.isp || d.connection?.org,
    asn: d.connection?.asn ? `AS${d.connection.asn}` : null,
    ispDomain: d.connection?.domain,
    city: d.city,
    region: d.region,
    country_name: d.country,
    country_code: d.country_code,
    postal: d.postal,
    latitude: d.latitude,
    longitude: d.longitude,
    timezone: d.timezone?.id,
    in_eu: d.is_eu,
    calling_code: d.calling_code ? `+${d.calling_code}` : null,
    capital: d.capital,
    borders: d.borders ? d.borders.split(",").filter(Boolean) : null,
    flag: d.flag?.emoji,
  };
}

function fromFreeipapi(d) {
  if (!d || !d.ipAddress) throw new Error("freeipapi failed");
  return {
    source: "freeipapi.com",
    ip: d.ipAddress,
    org: d.asnOrganization,
    asn: d.asn ? `AS${d.asn}` : null,
    city: d.cityName,
    region: d.regionName,
    country_name: d.countryName,
    country_code: d.countryCode,
    postal: d.zipCode,
    latitude: d.latitude,
    longitude: d.longitude,
    timezone: d.timeZones?.[0],
    currency: d.currencies?.[0],
    calling_code: d.phoneCodes?.[0] ? `+${d.phoneCodes[0]}` : null,
    capital: d.capital,
    isProxy: d.isProxy,
  };
}

function fromGeojs(d) {
  if (!d || !d.ip) throw new Error("geojs failed");
  return {
    source: "geojs.io",
    ip: d.ip,
    org: d.organization_name,
    asn: d.asn ? `AS${d.asn}` : null,
    city: d.city,
    region: d.region,
    country_name: d.country,
    country_code: d.country_code,
    latitude: Number(d.latitude),
    longitude: Number(d.longitude),
    timezone: d.timezone,
  };
}

// freeipapi is called on every visit for its isProxy flag; share one request.
let freeipapiPromise = null;
export function lookupFreeipapi() {
  if (!freeipapiPromise) {
    freeipapiPromise = fetchJson("https://free.freeipapi.com/api/json", { timeout: 5000 })
      .then(fromFreeipapi)
      .catch(() => null);
  }
  return freeipapiPromise;
}

export async function lookupIp() {
  const attempts = [
    () => fetchJson("https://ipapi.co/json/", { timeout: 4000 }).then(fromIpapiCo),
    () => fetchJson("https://ipwho.is/", { timeout: 4000 }).then(fromIpwhois),
    async () => {
      const r = await lookupFreeipapi();
      if (!r) throw new Error("freeipapi failed");
      return r;
    },
    () => fetchJson("https://get.geojs.io/v1/ip/geo.json", { timeout: 4000 }).then(fromGeojs),
  ];
  for (const attempt of attempts) {
    try {
      const geo = await attempt();
      if (!geo.flag) geo.flag = flagEmoji(geo.country_code);
      return geo;
    } catch (e) {
      // try the next provider
    }
  }
  return null;
}

// ---------------------------------------------------------------------------
// Connection, seen from the outside
// ---------------------------------------------------------------------------

const CLOUDFLARE_COLOS = {
  AMS: "Amsterdam", ARN: "Stockholm", ATL: "Atlanta", BKK: "Bangkok", BLR: "Bengaluru",
  BOM: "Mumbai", BOS: "Boston", CCU: "Kolkata", CDG: "Paris", CGK: "Jakarta",
  CPH: "Copenhagen", DEL: "New Delhi", DEN: "Denver", DFW: "Dallas", DUB: "Dublin",
  DUS: "Düsseldorf", DXB: "Dubai", EWR: "Newark", FRA: "Frankfurt", GRU: "São Paulo",
  HAM: "Hamburg", HEL: "Helsinki", HKG: "Hong Kong", HYD: "Hyderabad", IAD: "Ashburn",
  ICN: "Seoul", IST: "Istanbul", JFK: "New York", JNB: "Johannesburg", KIX: "Osaka",
  KUL: "Kuala Lumpur", LAX: "Los Angeles", LHR: "London", LIS: "Lisbon", MAA: "Chennai",
  MAD: "Madrid", MAN: "Manchester", MEL: "Melbourne", MIA: "Miami", MNL: "Manila",
  MRS: "Marseille", MUC: "Munich", MXP: "Milan", NRT: "Tokyo", ORD: "Chicago",
  OSL: "Oslo", PRG: "Prague", SEA: "Seattle", SIN: "Singapore", SJC: "San Jose",
  SYD: "Sydney", TLV: "Tel Aviv", TPE: "Taipei", VIE: "Vienna", WAW: "Warsaw",
  YUL: "Montréal", YVR: "Vancouver", YYZ: "Toronto", ZRH: "Zürich",
};

export function lookupCloudflareTrace() {
  return safe(async () => {
    const t0 = Date.now();
    const text = await fetchText("https://1.1.1.1/cdn-cgi/trace", { timeout: 4000 });
    const t1 = Date.now();
    const kv = {};
    text.split("\n").forEach((line) => {
      const i = line.indexOf("=");
      if (i > 0) kv[line.slice(0, i)] = line.slice(i + 1);
    });
    // The server timestamp is taken roughly halfway through the request
    const clockSkew = kv.ts ? (t0 + t1) / 2000 - Number(kv.ts) : null;
    return {
      ip: kv.ip,
      colo: kv.colo,
      coloCity: CLOUDFLARE_COLOS[kv.colo] || null,
      loc: kv.loc,
      http: kv.http,
      tls: kv.tls,
      kex: kv.kex,
      postQuantum: /MLKEM|Kyber/i.test(kv.kex || ""),
      warp: kv.warp && kv.warp !== "off" ? kv.warp : null,
      gateway: kv.gateway && kv.gateway !== "off" ? kv.gateway : null,
      clockSkew,
    };
  });
}

const PUBLIC_RESOLVERS = [
  "Google", "Cloudflare", "Quad9", "OpenDNS", "Cisco", "NextDNS", "AdGuard",
  "CleanBrowsing", "Control D", "Mullvad",
];

export function lookupDnsResolver() {
  return safe(async () => {
    const d = await fetchJson("https://edns.ip-api.com/json", { timeout: 5000 });
    if (!d?.dns?.ip) return null;
    const [country, ...rest] = (d.dns.geo || "").split(" - ");
    const operator = rest.join(" - ");
    const publicResolver =
      PUBLIC_RESOLVERS.find((n) => operator.toLowerCase().includes(n.toLowerCase())) || null;
    return { ip: d.dns.ip, country, operator, publicResolver };
  });
}

export function lookupIpv6() {
  return safe(async () => {
    const d = await fetchJson("https://api64.ipify.org?format=json", { timeout: 4000 });
    return { ip: d.ip, hasIpv6: !!d.ip && d.ip.includes(":") };
  });
}

export function lookupTlsCheck() {
  return safe(async () => {
    const d = await fetchJson("https://www.howsmyssl.com/a/check", { timeout: 5000 });
    return {
      rating: d.rating,
      tlsVersion: d.tls_version,
      insecureCiphers: Object.keys(d.insecure_cipher_suites || {}).length,
      cipherCount: d.given_cipher_suites?.length || 0,
      postQuantum: !!d.post_quantum_key_agreement,
    };
  });
}

// ---------------------------------------------------------------------------
// Around you (needs coordinates)
// ---------------------------------------------------------------------------

// Open-meteo returns local wall-clock times plus the UTC offset; convert to epoch ms.
function openMeteoLocalToEpoch(local, utcOffsetSeconds) {
  return Date.parse(`${local}:00Z`) - utcOffsetSeconds * 1000;
}

export function lookupForecast(lat, lon) {
  return safe(async () => {
    const d = await fetchJson(
      `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}` +
        "&current=temperature_2m,relative_humidity_2m,apparent_temperature,uv_index,is_day,weather_code,wind_speed_10m" +
        "&daily=sunrise,sunset,daylight_duration&timezone=auto&forecast_days=1"
    );
    const c = d.current || {};
    const offset = d.utc_offset_seconds || 0;
    return {
      temperature: c.temperature_2m,
      feelsLike: c.apparent_temperature,
      humidity: c.relative_humidity_2m,
      uvIndex: c.uv_index,
      isDay: c.is_day === 1,
      weatherCode: c.weather_code,
      windspeed: c.wind_speed_10m,
      sunrise: d.daily?.sunrise?.[0] ? openMeteoLocalToEpoch(d.daily.sunrise[0], offset) : null,
      sunset: d.daily?.sunset?.[0] ? openMeteoLocalToEpoch(d.daily.sunset[0], offset) : null,
      daylightSeconds: d.daily?.daylight_duration?.[0] ?? null,
      localTimezone: d.timezone,
    };
  });
}

export function lookupElevation(lat, lon) {
  return safe(async () => {
    const d = await fetchJson(
      `https://api.open-meteo.com/v1/elevation?latitude=${lat}&longitude=${lon}`
    );
    const e = d.elevation?.[0];
    return typeof e === "number" ? Math.round(e) : null;
  });
}

export function usAqiLabel(aqi) {
  if (aqi <= 50) return { label: "good", emoji: "😊" };
  if (aqi <= 100) return { label: "moderate", emoji: "🙂" };
  if (aqi <= 150) return { label: "unhealthy for sensitive groups", emoji: "😐" };
  if (aqi <= 200) return { label: "unhealthy", emoji: "😷" };
  if (aqi <= 300) return { label: "very unhealthy", emoji: "🤢" };
  return { label: "hazardous", emoji: "☠️" };
}

export function lookupAirQuality(lat, lon) {
  return safe(async () => {
    const d = await fetchJson(
      `https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${lat}&longitude=${lon}&current=us_aqi,pm2_5,pm10`
    );
    const c = d.current;
    if (!c || typeof c.us_aqi !== "number") return null;
    return { aqi: Math.round(c.us_aqi), pm25: c.pm2_5, pm10: c.pm10, ...usAqiLabel(c.us_aqi) };
  });
}

export function lookupLocality(lat, lon) {
  return safe(async () => {
    const d = await fetchJson(
      `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lon}&localityLanguage=en`
    );
    if (!d.locality && !d.city) return null;
    return {
      locality: d.locality,
      city: d.city,
      subdivision: d.principalSubdivision,
      plusCode: d.plusCode,
    };
  });
}

export function lookupNearbyWikipedia(lat, lon) {
  return safe(async () => {
    const d = await fetchJson(
      "https://en.wikipedia.org/w/api.php?action=query&list=geosearch" +
        `&gscoord=${lat}|${lon}&gsradius=10000&gslimit=5&format=json&origin=*`
    );
    const list = d.query?.geosearch || [];
    return list.map((p) => ({
      title: p.title,
      distanceKm: (p.dist / 1000).toFixed(1),
      url: `https://en.wikipedia.org/?curid=${p.pageid}`,
    }));
  });
}

export function lookupRecentEarthquake(lat, lon) {
  return safe(async () => {
    const d = await fetchJson(
      "https://earthquake.usgs.gov/fdsnws/event/1/query?format=geojson" +
        `&latitude=${lat}&longitude=${lon}&maxradiuskm=500&orderby=time&limit=1`
    );
    const p = d.features?.[0]?.properties;
    if (!p) return null;
    return { magnitude: p.mag, place: p.place, time: p.time };
  });
}

export function haversineKm(lat1, lon1, lat2, lon2) {
  const toRad = (x) => (x * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return 6371 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export function lookupIss(lat, lon) {
  return safe(async () => {
    const d = await fetchJson("https://api.wheretheiss.at/v1/satellites/25544", {
      timeout: 4000,
    });
    return {
      distanceKm: Math.round(haversineKm(lat, lon, d.latitude, d.longitude)),
      altitudeKm: Math.round(d.altitude),
      velocityKmh: Math.round(d.velocity),
      visibility: d.visibility,
    };
  });
}

export function lookupWildlife(lat, lon) {
  return safe(async () => {
    const r = 0.1;
    const d = await fetchJson(
      "https://api.gbif.org/v1/occurrence/search" +
        `?decimalLatitude=${lat - r},${lat + r}&decimalLongitude=${lon - r},${lon + r}` +
        "&limit=50&mediaType=StillImage&kingdomKey=1"
    );
    const seen = new Set();
    (d.results || []).forEach((o) => {
      const name = o.vernacularName || o.species;
      if (name) seen.add(name);
    });
    return Array.from(seen).slice(0, 5);
  });
}

// ---------------------------------------------------------------------------
// Your country (needs a country / currency code)
// ---------------------------------------------------------------------------

export function lookupExchangeRate(currency) {
  if (!currency || currency === "USD") return Promise.resolve(null);
  return safe(async () => {
    try {
      const d = await fetchJson(
        `https://api.frankfurter.dev/v1/latest?from=USD&to=${currency}`
      );
      if (d.rates?.[currency]) return { currency, rate: d.rates[currency] };
    } catch (e) {
      // Frankfurter only covers ~30 ECB currencies; fall through
    }
    const d = await fetchJson("https://open.er-api.com/v6/latest/USD");
    return d.rates?.[currency] ? { currency, rate: d.rates[currency] } : null;
  });
}

export function lookupNextHoliday(countryCode) {
  if (!countryCode) return Promise.resolve(null);
  return safe(async () => {
    const list = await fetchJson(
      `https://date.nager.at/api/v3/NextPublicHolidays/${countryCode}`
    );
    const h = list?.[0];
    if (!h) return null;
    const days = Math.ceil((Date.parse(h.date) - Date.now()) / 86400000);
    return { name: h.name, localName: h.localName, date: h.date, days: Math.max(days, 0) };
  });
}

// ---------------------------------------------------------------------------
// Name-based guesses (only called after the visitor types a name)
// ---------------------------------------------------------------------------

export async function guessFromName(name, countryCode) {
  const q = encodeURIComponent(name.trim());
  const [age, nat] = await Promise.all([
    safe(() =>
      fetchJson(
        `https://api.agify.io?name=${q}${countryCode ? `&country_id=${countryCode}` : ""}`
      )
    ),
    safe(() => fetchJson(`https://api.nationalize.io?name=${q}`)),
  ]);
  return {
    age: age?.age ?? null,
    ageSample: age?.count ?? 0,
    countries: (nat?.country || []).slice(0, 3).map((c) => ({
      name: countryName(c.country_id),
      flag: flagEmoji(c.country_id),
      probability: Math.round(c.probability * 100),
    })),
  };
}
