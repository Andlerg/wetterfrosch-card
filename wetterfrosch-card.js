/*!
 * Wetterfrosch TV – Home-Assistant-Wetterkarte / weather card
 * Ein zerstreuter Laubfrosch moderiert das Wetter vor Ihrer Haustür.
 * A slightly scatterbrained tree frog presents the weather on your doorstep.
 *
 * © Andreas Lerg – www.energiewende-tipps.de
 * Lizenz / License: MIT (siehe / see LICENSE). Der Urheberrechtshinweis muss erhalten bleiben.
 */
(() => {
const VERSION = "1.1.0";
const COPYRIGHT = "© Andreas Lerg – www.energiewende-tipps.de", COPY_URL = "https://www.energiewende-tipps.de";
const SW = 1600, SH = 1000;
const DEF = {
  weather: null, sun: "sun.sun", location_name: null, language: "auto",
  outdoor_temperature: null, extra_temperature: null, extra_temperature_name: null, pv_power: null,
  warning_level: null, prewarning_level: null,
};
/* ältere Schlüssel aus der Entwicklungsversion weiter akzeptieren */
const ALIAS = { outdoor: "outdoor_temperature", attic: "extra_temperature", pv: "pv_power", warn: "warning_level", prewarn: "prewarning_level" };
const WCOL = ["#4caf50", "#ffeb3b", "#fb8c00", "#e53935", "#8e24aa"];

/* ---------- Sprachen / languages ---------- */
const I18N = {
  de: {
    title: "WETTERFROSCH", ticker: "WETTER-TICKER", onair: "ON AIR", yourWeather: "Ihr Wetter für", feels: "gefühlt",
    next24: "NÄCHSTE 24 STUNDEN", trend5: "5-TAGE-TREND", loading: "Prognose wird geladen …", rain: "Regen", today: "Heute",
    index: "Wetterfrosch-Index", idxWords: ["miserabel", "geht so", "ordentlich", "prächtig"], noScript: "Moment … wo ist mein Text?",
    g: { wind: "WIND", press: "LUFTDRUCK", hum: "FEUCHTE", uv: "UV & WOLKEN", sun: "SONNE", moon: "MOND" },
    from: "aus", trendWait: "Tendenz wird ermittelt", inH: "in 3 h", high: "Hoch", low: "Tief", normal: "normal", lowHi: ["T", "H"],
    dew: "Taupunkt", icy: "Glätte!", clouds: "Wolken", uvLow: "UV gering", uvHigh: "Sonnencreme!", daylight: "Tag", fullIn: "voll in", dayAbbr: "T",
    compass: ["N", "O", "S", "W"], oclock: " Uhr",
    wl: ["", "Wetterwarnung", "Markantes Wetter", "Unwetter", "Extremes Unwetter"],
    dwdNone: "DWD · keine Warnung", dwdPre: "DWD · Vorabinfo", dwdLevel: "DWD STUFE", breaking: "EILMELDUNG", dwdWarn: "DWD-WARNUNG", warning: "Warnung",
    tk: { sunrise: "Sonnenaufgang", sunset: "Sonnenuntergang", measured: "Am Haus gemessen", pv: "PV-Leistung gerade", hum: "Feuchte",
      lit: "beleuchtet", nextRain: "Nächster Regen ab ca.", noRain: "Kein Regen in den nächsten 24 Stunden", wind: "Wind", windFrom: "aus", until: "bis", of: "von" },
    cond: { "clear-night": "Sternenklar", cloudy: "Bedeckt", exceptional: "Ausnahmewetter", fog: "Nebel", hail: "Hagel", lightning: "Gewitter",
      "lightning-rainy": "Gewitter mit Regen", partlycloudy: "Teils bewölkt", pouring: "Starkregen", rainy: "Regen", snowy: "Schnee",
      "snowy-rainy": "Schneeregen", sunny: "Sonnig", windy: "Windig", "windy-variant": "Windig & wolkig" },
    dirs: ["N", "NNO", "NO", "ONO", "O", "OSO", "SO", "SSO", "S", "SSW", "SW", "WSW", "W", "WNW", "NW", "NNW"],
    dirl: ["Norden", "Nordnordost", "Nordost", "Ostnordost", "Osten", "Ostsüdost", "Südost", "Südsüdost", "Süden", "Südsüdwest", "Südwest", "Westsüdwest", "Westen", "Westnordwest", "Nordwest", "Nordnordwest"],
    bft: ["Windstille", "leiser Zug", "leichte Brise", "schwache Brise", "mäßige Brise", "frische Brise", "starker Wind", "steifer Wind", "stürmischer Wind", "Sturm", "schwerer Sturm", "orkanartiger Sturm", "Orkan"],
    moon: ["Neumond", "zunehmende Sichel", "erstes Viertel", "zunehmender Mond", "Vollmond", "abnehmender Mond", "letztes Viertel", "abnehmende Sichel"],
    area: "Ihren Ort", indoor: "Innen",
    noWeather: "Keine Wetter-Entität gefunden", pickWeather: "Bitte im Karteneditor eine <code>weather.*</code>-Entität auswählen.",
  },
  en: {
    title: "WEATHER FROG", ticker: "WEATHER TICKER", onair: "ON AIR", yourWeather: "Your weather for", feels: "feels like",
    next24: "NEXT 24 HOURS", trend5: "5-DAY TREND", loading: "Loading forecast …", rain: "Rain", today: "Today",
    index: "Weather Frog Index", idxWords: ["miserable", "so-so", "decent", "splendid"], noScript: "Hang on … where's my script?",
    g: { wind: "WIND", press: "PRESSURE", hum: "HUMIDITY", uv: "UV & CLOUDS", sun: "SUN", moon: "MOON" },
    from: "from", trendWait: "Determining trend", inH: "in 3 h", high: "High", low: "Low", normal: "normal", lowHi: ["L", "H"],
    dew: "Dew point", icy: "Icy!", clouds: "Clouds", uvLow: "UV low", uvHigh: "Sunscreen!", daylight: "daylight", fullIn: "full in", dayAbbr: "d",
    compass: ["N", "E", "S", "W"], oclock: "",
    wl: ["", "Weather warning", "Significant weather", "Severe weather", "Extreme weather"],
    dwdNone: "DWD · no warning", dwdPre: "DWD · advance notice", dwdLevel: "DWD LEVEL", breaking: "BREAKING NEWS", dwdWarn: "DWD WARNING", warning: "warning",
    tk: { sunrise: "Sunrise", sunset: "Sunset", measured: "Measured at the house", pv: "Solar output right now", hum: "Humidity",
      lit: "illuminated", nextRain: "Next rain from about", noRain: "No rain in the next 24 hours", wind: "Wind", windFrom: "from the", until: "until", of: "of" },
    cond: { "clear-night": "Clear night", cloudy: "Cloudy", exceptional: "Exceptional", fog: "Fog", hail: "Hail", lightning: "Thunderstorm",
      "lightning-rainy": "Thunder & rain", partlycloudy: "Partly cloudy", pouring: "Pouring rain", rainy: "Rain", snowy: "Snow",
      "snowy-rainy": "Sleet", sunny: "Sunny", windy: "Windy", "windy-variant": "Windy & cloudy" },
    dirs: ["N", "NNE", "NE", "ENE", "E", "ESE", "SE", "SSE", "S", "SSW", "SW", "WSW", "W", "WNW", "NW", "NNW"],
    dirl: ["north", "north-northeast", "northeast", "east-northeast", "east", "east-southeast", "southeast", "south-southeast", "south", "south-southwest", "southwest", "west-southwest", "west", "west-northwest", "northwest", "north-northwest"],
    bft: ["calm", "light air", "light breeze", "gentle breeze", "moderate breeze", "fresh breeze", "strong breeze", "near gale", "gale", "strong gale", "storm", "violent storm", "hurricane"],
    moon: ["new moon", "waxing crescent", "first quarter", "waxing gibbous", "full moon", "waning gibbous", "last quarter", "waning crescent"],
    area: "your area", indoor: "Indoors",
    noWeather: "No weather entity found", pickWeather: "Please select a <code>weather.*</code> entity in the card editor.",
  },
};
let L = "de", LOC = "de-DE";
let UN = { t: "°C", w: "km/h", p: "hPa", r: "mm" };
const S = () => I18N[L];
const resolveLang = (cfg, h) => {
  const want = (cfg && cfg.language && cfg.language !== "auto") ? cfg.language : ((h && ((h.locale && h.locale.language) || h.language)) || "de");
  return String(want).toLowerCase().startsWith("de") ? "de" : "en";
};
const resolveLocale = (lang, h) => {
  const hl = h && ((h.locale && h.locale.language) || h.language);
  if (hl && String(hl).toLowerCase().startsWith(lang)) return hl;
  return lang === "de" ? "de-DE" : "en-GB";
};

/* ---------- Einheiten / units: intern metrisch, Anzeige in den Einheiten der Wetter-Entität ---------- */
const toC = (v, u) => v == null ? null : /F/.test(u || "") ? (v - 32) * 5 / 9 : u === "K" ? v - 273.15 : v;
const KMH = { "km/h": 1, "m/s": 3.6, mph: 1.609344, kn: 1.852, "ft/s": 1.09728, bft: null };
const toKmh = (v, u) => v == null ? null : v * (KMH[u] || 1);
const HPA = { hPa: 1, mbar: 1, Pa: 0.01, kPa: 10, inHg: 33.8639, mmHg: 1.33322, psi: 68.9476, cbar: 10, bar: 1000 };
const toHpa = (v, u) => v == null ? null : v * (HPA[u] || 1);
const toMm = (v, u) => v == null ? null : u === "in" ? v * 25.4 : u === "cm" ? v * 10 : v;
const dT = c => c == null ? null : UN.t === "°F" ? c * 9 / 5 + 32 : UN.t === "K" ? c + 273.15 : c;
const dTd = c => c == null ? null : UN.t === "°F" ? c * 9 / 5 : c; // Temperaturdifferenz
const dW = k => k == null ? null : k / (KMH[UN.w] || 1);
const dP = h => h == null ? null : h / (HPA[UN.p] || 1);
const dR = mm => mm == null ? null : mm / (UN.r === "in" ? 25.4 : UN.r === "cm" ? 10 : 1);
const pDec = () => ["inHg", "kPa", "psi", "bar"].includes(UN.p) ? 2 : 0;

const esc = t => String(t ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const num = (v, d) => v == null || isNaN(v) ? "–" : (L === "de" ? Number(v).toFixed(d).replace(".", ",") : Number(v).toFixed(d));
const f1 = v => num(v, 1);
const f0 = v => v == null || isNaN(v) ? "–" : Math.round(v).toString();
const fT = c => f1(dT(c)), fT0 = c => f0(dT(c));
const fW = k => f0(dW(k));
const fP = h => num(dP(h), pDec()), fPd = h => num(dP(h), pDec() ? 2 : 1);
const fR = mm => num(dR(mm), UN.r === "in" ? 2 : 1);
const hm = d => d.toLocaleTimeString(LOC, { hour: L === "de" ? "2-digit" : "numeric", minute: "2-digit" });
const dhm = d => d.toLocaleString(LOC, { weekday: "short", hour: L === "de" ? "2-digit" : "numeric", minute: "2-digit" });
const hourLbl = d => { if (L === "de") return `${d.getHours()} h`; const t = d.toLocaleTimeString(LOC, { hour: "numeric" }); return /^\d+$/.test(t) ? `${t}:00` : t; };
const dirIdx = b => Math.round(((b % 360) + 360) % 360 / 22.5) % 16;
const dir16 = b => S().dirs[dirIdx(b)];
const dirLong = b => S().dirl[dirIdx(b)];
const BFT_LIM = [1, 6, 12, 20, 29, 39, 50, 62, 75, 89, 103, 118];
const beaufort = k => { const i = BFT_LIM.findIndex(x => k < x); return i < 0 ? 12 : i; };
const wet = c => /rain|pour|snow|hail|lightning/.test(c || "");

/* Sonnenauf-/untergang (NOAA-Näherung) für Tageslänge gestern/heute */
function sunTimes(date, lat, lon) {
  const rad = Math.PI / 180, d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate(), 12));
  const n = Math.round((d - Date.UTC(2000, 0, 1, 12)) / 864e5), Js = n - lon / 360;
  const M = (357.5291 + 0.98560028 * Js) % 360, C = 1.9148 * Math.sin(M * rad) + 0.02 * Math.sin(2 * M * rad) + 0.0003 * Math.sin(3 * M * rad);
  const Lm = (M + C + 180 + 102.9372) % 360, Jt = 2451545 + Js + 0.0053 * Math.sin(M * rad) - 0.0069 * Math.sin(2 * Lm * rad);
  const dec = Math.asin(Math.sin(Lm * rad) * Math.sin(23.44 * rad));
  const cw = (Math.sin(-0.833 * rad) - Math.sin(lat * rad) * Math.sin(dec)) / (Math.cos(lat * rad) * Math.cos(dec));
  const w = Math.acos(Math.max(-1, Math.min(1, cw))) / rad, toDate = j => new Date((j - 2440587.5) * 864e5);
  return { rise: toDate(Jt - w / 360), set: toDate(Jt + w / 360) };
}
function moon(d) {
  const syn = 29.530588853, age = (((d - Date.UTC(2000, 0, 6, 18, 14)) / 864e5) % syn + syn) % syn;
  const ill = (1 - Math.cos(2 * Math.PI * age / syn)) / 2;
  return { age, ill, name: S().moon[Math.floor((age / syn) * 8 + 0.5) % 8], waxing: age < syn / 2, toFull: ((syn / 2 - age) + syn) % syn };
}

/* kleine Wetter-Icons */
function icon(c, s = 1) {
  const sun = `<circle r="9" fill="#ffd34d"/><g stroke="#ffd34d" stroke-width="2.4" stroke-linecap="round">${[0, 45, 90, 135, 180, 225, 270, 315].map(a => `<line x1="0" y1="-13" x2="0" y2="-17" transform="rotate(${a})"/>`).join("")}</g>`;
  const cloud = (dx = 0, dy = 0, col = "#b3c0cf") => `<g transform="translate(${dx} ${dy})" fill="${col}"><circle cx="-6" cy="2" r="7"/><circle cx="3" cy="-3" r="9"/><circle cx="11" cy="3" r="6"/><rect x="-13" y="2" width="30" height="8" rx="4"/></g>`;
  const drops = n => [...Array(n)].map((_, i) => `<line x1="${-8 + i * 7}" y1="15" x2="${-11 + i * 7}" y2="22" stroke="#6fc3ff" stroke-width="2.4" stroke-linecap="round"/>`).join("");
  const flakes = `<g fill="#6fa8d6">${[-7, 1, 9].map(x => `<circle cx="${x}" cy="19" r="2.4"/>`).join("")}</g>`;
  const bolt = `<path d="M2 10 L-4 21 L1 21 L-2 30 L7 17 L2 17 L5 10Z" fill="#ffd34d"/>`;
  const moonI = `<path d="M4 -11 A11 11 0 1 0 11 6 A9 9 0 1 1 4 -11Z" fill="#e8b23a"/>`;
  let g;
  switch (c) {
    case "sunny": g = sun; break;
    case "clear-night": g = moonI; break;
    case "partlycloudy": g = `<g transform="translate(-5 -5) scale(.8)">${sun}</g>${cloud(3, 4)}`; break;
    case "cloudy": g = cloud(-4, -2, "#93a1b3") + cloud(3, 3); break;
    case "fog": g = `<g stroke="#9aa8b8" stroke-width="3" stroke-linecap="round"><line x1="-14" y1="-4" x2="14" y2="-4"/><line x1="-10" y1="3" x2="16" y2="3"/><line x1="-16" y1="10" x2="10" y2="10"/></g>`; break;
    case "rainy": g = cloud() + drops(3); break;
    case "pouring": g = cloud(0, 0, "#9aa7b6") + drops(4); break;
    case "snowy": g = cloud() + flakes; break;
    case "snowy-rainy": g = cloud() + drops(2) + `<circle cx="10" cy="19" r="2.4" fill="#6fa8d6"/>`; break;
    case "hail": g = cloud(0, 0, "#9aa7b6") + `<g fill="#7fb6dd">${[-7, 1, 9].map(x => `<circle cx="${x}" cy="19" r="3"/>`).join("")}</g>`; break;
    case "lightning": case "lightning-rainy": g = cloud(0, -3, "#8793a3") + bolt; break;
    case "windy": case "windy-variant": g = `<g fill="none" stroke="#8a97a8" stroke-width="2.6" stroke-linecap="round"><path d="M-15 -5 H8 a5 5 0 1 0 -5 -5"/><path d="M-15 3 H13 a5 5 0 1 1 -5 5"/><path d="M-12 10 H2"/></g>`; break;
    default: g = cloud();
  }
  return `<g transform="scale(${s})">${g}</g>`;
}

/* ---------- Sprüche / quips ---------- */
function quipsDe(D) {
  const c = D.c, t = D.t, q = [], dir = D.wb != null ? dirLong(D.wb) : "", top = D.warns[0];
  if (top) {
    const ev = (top.event || "").toUpperCase();
    if (top.level >= 3) q.push(`EILMELDUNG! Der DWD warnt vor ${ev} – Stufe ${top.level}! Bitte bleiben Sie drinnen. Ich bleibe auch drinnen. Unter dem Pult.`);
    else if (top.level === 2) q.push(`Achtung, Achtung! Amtliche Warnung vor ${ev}. Ich wiederhole: ${ev}! … Hat jemand meine Notfallkarte gesehen?`);
    else q.push(`Der Wetterdienst meldet: ${(top.headline || "").replace(/^Amtliche /, "")}. Keine Panik. Ich hab nur kurz … Panik.`);
    if (top.end) q.push(`Die Warnung gilt bis ${dhm(top.end)} Uhr. Bis dahin halte ich mich an meiner Leiter fest.`);
  } else if (D.pre[0]) q.push(`Vorabinformation vom DWD: ${D.pre[0].event || "Wetterwarnung"} könnte kommen. Ich bereite mich mental schon mal vor.`);
  else if (D.dwd) q.push(`Der Deutsche Wetterdienst hat für ${D.loc} gerade keine Warnung. Ich habe trotzdem vorsichtshalber Gummistiefel an.`);
  if (c === "sunny") q.push(`Sonne pur! Ich hab's ja gesagt. Also … ich hätte es gesagt, wenn ich meine Karten gefunden hätte.`);
  if (c === "clear-night") q.push(`Sternenklare Nacht. Perfekt zum Sternegucken – ich seh allerdings nur meine Brille beschlagen.`);
  if (c === "partlycloudy") q.push(`Mal Sonne, mal Wolke. So wie meine Laune vor dem ersten Kaffee.`);
  if (c === "cloudy") q.push(`Grau in grau – passend zu meinem Lieblingssakko.`);
  if (c === "fog") q.push(`Nebel! Ich sehe nichts. Nicht mal den Teleprompter. Wo bin ich?`);
  if (/rain|pour/.test(c)) q.push(`Regen! Gut für den Garten, schlecht für meine Frisur.`);
  if (/snow/.test(c)) q.push(`Schnee! Endlich darf ich den Schlitten aus dem Requisitenlager holen.`);
  if (/lightning/.test(c)) q.push(`Gewitter! Kollege Kamera, bitte nicht an die Antenne fassen.`);
  if (t != null && t < 3) q.push(`${fT(t)} Grad. Haben Sie meine Mütze gesehen? Ach, die hab ich auf. Gut.`);
  if (t != null && t > 26) q.push(`${fT(t)} Grad! Ich mache ab jetzt nur noch Wetter aus dem Planschbecken.`);
  if (D.feel != null && t != null && D.feel < t - 2) q.push(`Fühlt sich an wie ${fT(D.feel)} Grad. Der Wind aus ${dir} kennt keine Gnade.`);
  if (D.ws >= 30) q.push(`Wind mit ${fW(D.ws)} ${UN.w} aus ${dir}. Halten Sie Ihre Mülltonnen fest – und Ihren Wetterfrosch!`);
  if (D.nextRain && !wet(c)) q.push(`Schirm bereitlegen: Ab etwa ${hm(new Date(D.nextRain.datetime))} Uhr könnte es tröpfeln.`);
  if (!D.nextRain && !wet(c)) q.push(`In den nächsten 24 Stunden bleibt es trocken. Zumindest draußen – mein Kaffee ist schon wieder übergeschwappt.`);
  if (D.pv != null && D.pv > 1500) q.push(`Ihre Solaranlage liefert gerade ${f1(D.pv / 1000)} kW. Ich nehme das als persönliches Kompliment.`);
  if (D.dlDiff != null) q.push(`Der Tag ist heute ${Math.abs(Math.round(D.dlDiff * 60))} Sekunden ${D.dlDiff < 0 ? "kürzer" : "länger"} als gestern. Ich hab nachgezählt. Zweimal.`);
  if (D.p != null && D.p3 != null) { const d = D.p - D.p3; q.push(Math.abs(d) < 1 ? `Luftdruck ${fP(D.p)} ${UN.p}, ziemlich stabil. Wie meine Beziehung zu dieser Leiter.` : d > 0 ? `Der Luftdruck steigt – ${fPd(d)} ${UN.p} in drei Stunden. Ich klettere vorsichtshalber eine Sprosse höher.` : `Der Luftdruck fällt um ${fPd(-d)} ${UN.p} in drei Stunden. Ich steige lieber schon mal runter.`); }
  if (D.dew != null && t != null && D.dew < 0 && t < 3) q.push(`Taupunkt ${fT(D.dew)} Grad – Achtung, Reif und Glätte! Das gilt auch für meine Pointe.`);
  if (D.moon) q.push(`Der Mond ist zu ${Math.round(D.moon.ill * 100)} % beleuchtet – ${D.moon.name}. Ich bin zu 100 % unvorbereitet.`);
  if (D.extra != null) q.push(`${D.extraName}: ${fT(D.extra)} Grad. Ich wollte nur sagen: Ich weiß Bescheid.`);
  if (D.out != null && t != null && Math.abs(D.out - t) >= 2) q.push(`Ihr eigenes Thermometer sagt ${fT(D.out)} Grad, mein Wetterdienst ${fT(t)}. Ich halte mich da raus.`);
  return q;
}
function quipsEn(D) {
  const c = D.c, t = D.t, q = [], dir = D.wb != null ? dirLong(D.wb) : "", top = D.warns[0], deg = UN.t === "°F" ? "°F" : "degrees";
  if (top) {
    const ev = (top.event || "").toUpperCase();
    if (top.level >= 3) q.push(`BREAKING NEWS! The DWD warns of ${ev} – level ${top.level}! Please stay indoors. I'm staying indoors too. Under the desk.`);
    else if (top.level === 2) q.push(`Attention, attention! Official warning: ${ev}. I repeat: ${ev}! … Has anyone seen my emergency cue card?`);
    else q.push(`The weather service has issued a level 1 warning: ${ev}. Don't panic. I'm only panicking a tiny bit.`);
    if (top.end) q.push(`The warning is in force until ${dhm(top.end)}. Until then, I'm holding on to my ladder.`);
  } else if (D.pre[0]) q.push(`Heads-up from the DWD: ${D.pre[0].event || "a weather warning"} might be on its way. I'm mentally preparing already.`);
  else if (D.dwd) q.push(`No weather warnings for ${D.loc} right now. I'm wearing my wellies anyway. Just in case.`);
  if (c === "sunny") q.push(`Sunshine galore! I predicted that. Well … I would have, if I'd found my cue cards.`);
  if (c === "clear-night") q.push(`A clear night. Perfect for stargazing – although all I can see is my steamed-up glasses.`);
  if (c === "partlycloudy") q.push(`Sun, then cloud, then sun again. Just like my mood before the first coffee.`);
  if (c === "cloudy") q.push(`Grey on grey – it matches my favourite jacket perfectly.`);
  if (c === "fog") q.push(`Fog! I can't see a thing. Not even the teleprompter. Where am I?`);
  if (/rain|pour/.test(c)) q.push(`Rain! Lovely for the garden, terrible for my hairdo.`);
  if (/snow/.test(c)) q.push(`Snow! Finally an excuse to get the sledge out of the props room.`);
  if (/lightning/.test(c)) q.push(`Thunderstorm! Camera crew, please don't touch the antenna.`);
  if (t != null && t < 3) q.push(`${fT(t)} ${deg}. Has anyone seen my woolly hat? Oh, I'm wearing it. Good.`);
  if (t != null && t > 26) q.push(`${fT(t)} ${deg}! From now on I'm presenting from the paddling pool.`);
  if (D.feel != null && t != null && D.feel < t - 2) q.push(`Feels like ${fT(D.feel)} ${deg}. That wind from the ${dir} shows no mercy.`);
  if (D.ws >= 30) q.push(`Winds of ${fW(D.ws)} ${UN.w} from the ${dir}. Hold on to your bins – and to your weather frog!`);
  if (D.nextRain && !wet(c)) q.push(`Keep your umbrella handy: it might start drizzling around ${hm(new Date(D.nextRain.datetime))}.`);
  if (!D.nextRain && !wet(c)) q.push(`Dry for the next 24 hours. Outside, at least – I've just spilled my coffee again.`);
  if (D.pv != null && D.pv > 1500) q.push(`Your solar panels are producing ${f1(D.pv / 1000)} kW right now. I'm taking that as a personal compliment.`);
  if (D.dlDiff != null) q.push(`Today is ${Math.abs(Math.round(D.dlDiff * 60))} seconds ${D.dlDiff < 0 ? "shorter" : "longer"} than yesterday. I counted. Twice.`);
  if (D.p != null && D.p3 != null) { const d = D.p - D.p3; q.push(Math.abs(d) < 1 ? `Pressure ${fP(D.p)} ${UN.p}, nice and steady. Like my relationship with this ladder.` : d > 0 ? `Pressure is rising – up ${fPd(d)} ${UN.p} in three hours. I'll climb one rung higher, just to be safe.` : `Pressure has dropped ${fPd(-d)} ${UN.p} in three hours. I'd better start climbing down.`); }
  if (D.dew != null && t != null && D.dew < 0 && t < 3) q.push(`Dew point ${fT(D.dew)} ${deg} – watch out for frost and black ice! That goes for my punchlines too.`);
  if (D.moon) q.push(`The moon is ${Math.round(D.moon.ill * 100)} % illuminated – ${D.moon.name}. I am 100 % unprepared.`);
  if (D.extra != null) q.push(`${D.extraName}: ${fT(D.extra)} ${deg}. Just saying – I know things.`);
  if (D.out != null && t != null && Math.abs(D.out - t) >= 2) q.push(`Your own thermometer says ${fT(D.out)} ${deg}, my weather service says ${fT(t)}. I'm staying out of this.`);
  return q;
}

class WetterfroschCard extends HTMLElement {
  static getConfigElement() { return document.createElement("wetterfrosch-card-editor"); }
  static getStubConfig(h) { const w = Object.keys((h && h.states) || {}).find(e => e.startsWith("weather.")); return w ? { weather: w } : {}; }
  setConfig(c) {
    const n = Object.assign({}, c || {});
    Object.entries(ALIAS).forEach(([o, k]) => { if (n[o] != null && n[k] == null) n[k] = n[o]; delete n[o]; });
    this._c = Object.assign({}, DEF, n); if (!this.shadowRoot) this.attachShadow({ mode: "open" });
    this._unsubAll(); this._hourly = this._daily = null; this._sig = null; if (this._hass) { this._subscribe(); this._render(); }
  }
  getCardSize() { return 12; }
  getGridOptions() { return { columns: "full", rows: "auto" }; }
  get _wid() {
    if (this._c.weather) return this._c.weather;
    return Object.keys((this._hass && this._hass.states) || {}).find(e => e.startsWith("weather.")) || null;
  }
  set hass(h) {
    this._hass = h;
    if (!this._unsub) this._subscribe();
    const sig = [this._wid, this._c.warning_level, this._c.prewarning_level].map(i => (h.states[i] || {}).last_updated).join("|") + "|" + Math.floor(Date.now() / 600000)
      + "|" + resolveLang(this._c, h);
    if (sig !== this._sig) { this._sig = sig; this._render(); }
  }
  connectedCallback() {
    if (!this._ro) this._ro = new ResizeObserver(() => this._scale());
    this._ro.observe(this);
    this._clk = setInterval(() => this._tick(), 1000);
    this._quip = setInterval(() => this._nextQuip(), 14000);
    if (this._hass && !this._unsub) this._subscribe();
  }
  disconnectedCallback() {
    clearInterval(this._clk); clearInterval(this._quip); clearTimeout(this._pt); this._unsubAll();
  }
  _unsubAll() { (this._unsub || []).forEach(u => { try { u.then ? u.then(f => f && f()) : u(); } catch (e) {} }); this._unsub = null; }
  _subscribe() {
    const conn = this._hass && this._hass.connection, id = this._wid; if (!conn || this._unsub || !id || !this.isConnected) return;
    this._unsub = ["hourly", "daily"].map(t => conn.subscribeMessage(m => { this["_" + t] = m.forecast || []; this._render(); },
      { type: "weather/subscribe_forecast", forecast_type: t, entity_id: id }).catch(() => null));
    clearTimeout(this._pt); this._loadPressure();
  }
  async _loadPressure() {
    try {
      const id = this._wid, r = await this._hass.callWS({ type: "history/history_during_period", start_time: new Date(Date.now() - 3 * 36e5).toISOString(),
        end_time: new Date().toISOString(), entity_ids: [id], minimal_response: false, no_attributes: false, significant_changes_only: false });
      const rows = (r && r[id]) || []; const first = rows.find(x => x.a && x.a.pressure != null);
      this._p3 = first ? first.a.pressure : null; this._render();
    } catch (e) {}
    this._pt = setTimeout(() => this._loadPressure(), 15 * 60000);
  }
  _scale() {
    const st = this.shadowRoot && this.shadowRoot.querySelector(".stage"), wr = this.shadowRoot && this.shadowRoot.querySelector(".wrap");
    if (!st) return; const s = (this.clientWidth || SW) / SW; st.style.transform = `scale(${s})`; wr.style.height = SH * s + "px";
  }
  _v(id) { if (!id) return null; const s = this._hass.states[id]; if (!s || ["unknown", "unavailable", ""].includes(s.state)) return null; const v = parseFloat(s.state); return isNaN(v) ? null : v; }
  _vC(id) { const v = this._v(id); return v == null ? null : toC(v, (this._hass.states[id].attributes || {}).unit_of_measurement || "°C"); }
  _pvW() {
    const id = this._c.pv_power, v = this._v(id); if (v == null) return null;
    const u = ((this._hass.states[id].attributes || {}).unit_of_measurement || "W").toLowerCase();
    return u === "kw" ? v * 1000 : u === "mw" ? v * 1e6 : v;
  }
  _name(id, fb) { const s = id && this._hass.states[id]; return (s && s.attributes.friendly_name) || fb; }
  _setLang() { L = resolveLang(this._c, this._hass); LOC = resolveLocale(L, this._hass); }
  _tick() {
    const el = this.shadowRoot && this.shadowRoot.getElementById("clock"); if (!el) return;
    this._setLang(); el.textContent = new Date().toLocaleTimeString(LOC);
  }

  _data() {
    const h = this._hass, w = h.states[this._wid] || { attributes: {} }, a = w.attributes, sun = h.states[this._c.sun] || { attributes: {} };
    const cfgU = (h.config && h.config.unit_system) || {};
    UN = { t: a.temperature_unit || cfgU.temperature || "°C", w: a.wind_speed_unit || cfgU.wind_speed || "km/h",
      p: a.pressure_unit || cfgU.pressure || "hPa", r: a.precipitation_unit || cfgU.accumulated_precipitation || "mm" };
    const T = v => toC(v, UN.t), Wk = v => toKmh(v, UN.w), P = v => toHpa(v, UN.p), R = v => toMm(v, UN.r);
    const t = T(a.temperature), ws = Wk(a.wind_speed) || 0, hum = a.humidity;
    let feel = t;
    if (t != null && t <= 10 && ws > 4.8) feel = 13.12 + 0.6215 * t - 11.37 * Math.pow(ws, .16) + 0.3965 * t * Math.pow(ws, .16);
    else if (t != null && t >= 27 && hum != null) { const TF = t * 9 / 5 + 32, Rh = hum; feel = ((-42.379 + 2.04901523 * TF + 10.14333127 * Rh - .22475541 * TF * Rh - .00683783 * TF * TF - .05481717 * Rh * Rh + .00122874 * TF * TF * Rh + .00085282 * TF * Rh * Rh - .00000199 * TF * TF * Rh * Rh) - 32) * 5 / 9; }
    const lat = h.config.latitude, lon = h.config.longitude, now = new Date();
    const st = sunTimes(now, lat, lon), sy = sunTimes(new Date(now - 864e5), lat, lon);
    const dl = (st.set - st.rise) / 6e4, dly = (sy.set - sy.rise) / 6e4;
    const day = (sun.attributes.elevation != null ? sun.attributes.elevation > -3 : now > st.rise && now < st.set);
    const norm = x => Object.assign({}, x, { temperature: T(x.temperature), templow: x.templow != null ? T(x.templow) : null, precipitation: R(x.precipitation || 0) });
    const hourly = (this._hourly || []).filter(x => Date.parse(x.datetime) >= now - 36e5).slice(0, 24).map(norm);
    const daily = (this._daily || []).slice(0, 6).map(norm);
    const today = daily[0] || {};
    const rain24 = hourly.reduce((s, x) => s + (x.precipitation || 0), 0);
    const nextRain = hourly.find(x => (x.precipitation || 0) >= 0.2);
    return { w, a, c: w.state, t, feel, ws, wb: a.wind_bearing, hum, dew: T(a.dew_point), p: P(a.pressure), uv: a.uv_index, cc: a.cloud_coverage,
      sun, st, dl, dlDiff: dl - dly, day, hourly, daily, today, rain24, nextRain, moon: moon(now),
      out: this._vC(this._c.outdoor_temperature), extra: this._vC(this._c.extra_temperature),
      extraName: this._c.extra_temperature_name || this._name(this._c.extra_temperature, S().indoor), pv: this._pvW(), p3: P(this._p3),
      loc: this._c.location_name || h.config.location_name || S().area, dwd: !!this._c.warning_level,
      warns: this._warns(this._c.warning_level), pre: this._warns(this._c.prewarning_level) };
  }
  _warns(id) {
    const st = id && this._hass.states[id]; if (!st) return [];
    const a = st.attributes, n = parseInt(a.warning_count) || 0, out = [];
    for (let i = 1; i <= n; i++) { const w = a["warning_" + i]; if (!w) continue;
      out.push({ level: +w.level || 0, event: w.event, headline: w.headline, desc: w.description, color: w.color || WCOL[+w.level || 0],
        start: w.start_time ? new Date(w.start_time) : null, end: w.end_time ? new Date(w.end_time) : null }); }
    return out.sort((x, y) => y.level - x.level);
  }

  _nextQuip() {
    if (!this._q || !this._q.length) return;
    this._qi = ((this._qi || 0) + 1) % this._q.length;
    const el = this.shadowRoot && this.shadowRoot.getElementById("quip"); if (!el) return;
    el.classList.remove("in"); void el.offsetWidth; el.textContent = this._q[this._qi]; el.classList.add("in");
  }

  /* Wetterfrosch-Index: 0 (mies) … 3 (prächtig) */
  _level(D) {
    let s = 1.5;
    if (["sunny", "clear-night"].includes(D.c)) s += 1.5; else if (D.c === "partlycloudy") s += .6;
    if (wet(D.c)) s -= 1.5; if (D.c === "fog" || D.c === "cloudy") s -= .5;
    if (D.ws > 35) s -= .6; if (D.p != null) s += Math.max(-.6, Math.min(.6, (D.p - 1013) / 20));
    return Math.max(0, Math.min(3, Math.round(s)));
  }

  _screen(D) {
    const c = D.c, day = D.day, ws = D.ws || 0;
    const sky = day ? (wet(c) || c === "cloudy" || c === "fog" ? ["#7d8ea3", "#a9b6c4"] : ["#3f8fd8", "#a8d6f5"]) : ["#060c22", "#1e2d55"];
    let s = `<defs><linearGradient id="scrSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${sky[0]}"/><stop offset="1" stop-color="${sky[1]}"/></linearGradient>
      <clipPath id="scrClip"><rect x="0" y="0" width="960" height="430" rx="6"/></clipPath></defs>
      <g clip-path="url(#scrClip)"><rect width="960" height="430" fill="url(#scrSky)"/>`;
    if (!day && !wet(c)) { let st = ""; for (let i = 0; i < 60; i++) st += `<circle cx="${(i * 157) % 960}" cy="${(i * 89) % 240}" r="${1 + (i % 3) * .5}" fill="#fff" class="${i % 4 ? "" : "tw"}" style="animation-delay:${(i % 7) * .5}s"/>`;
      s += `<g opacity="${c === "clear-night" ? 1 : .35}">${st}</g><g transform="translate(780 90)"><circle r="34" fill="#f4efd6"/><circle cx="14" cy="-8" r="31" fill="${sky[0]}" opacity="${1 - D.moon.ill}"/></g>`; }
    if (day && !wet(c) && c !== "fog" && c !== "cloudy") s += `<g transform="translate(790 100)"><g class="spin">${[...Array(12)].map((_, i) => `<path d="M0 -62 L7 -88 L-7 -88Z" fill="#ffe27a" opacity=".85" transform="rotate(${i * 30})"/>`).join("")}</g><circle r="48" fill="#ffd84d"/><circle r="48" fill="none" stroke="#fff3b0" stroke-width="6" opacity=".6"/></g>`;
    const nCl = { sunny: 1, "clear-night": 0, partlycloudy: 4, cloudy: 7, fog: 3, rainy: 7, pouring: 8, snowy: 6, "snowy-rainy": 7, hail: 7, lightning: 7, "lightning-rainy": 8, windy: 4, "windy-variant": 6 }[c] ?? 4;
    const clc = wet(c) || c === "cloudy" ? "#c6ced8" : "#ffffff", dur = Math.max(18, 90 - ws * 1.5);
    for (let i = 0; i < nCl; i++) { const y = 40 + (i * 37) % 150, sc = .8 + (i % 3) * .35;
      s += `<g class="cl" style="animation-duration:${dur + i * 7}s;animation-delay:${-i * 11}s"><g transform="translate(0 ${y}) scale(${sc})" fill="${clc}" opacity="${.75 + (i % 2) * .2}">
        <ellipse cx="0" cy="0" rx="70" ry="22"/><ellipse cx="-25" cy="-14" rx="34" ry="24"/><ellipse cx="22" cy="-18" rx="40" ry="28"/></g></g>`; }
    if (/rain|pour|lightning-rainy|hail/.test(c)) { const n = c === "pouring" ? 120 : 70;
      for (let i = 0; i < n; i++) s += `<line class="rain" x1="${(i * 97) % 960}" y1="-20" x2="${(i * 97) % 960 - 8}" y2="0" stroke="${c === "hail" ? "#fff" : "#bfe3ff"}" stroke-width="${c === "hail" ? 4 : 2}" stroke-linecap="round" style="animation-delay:${-(i % 17) * .07}s;animation-duration:${.6 + (i % 5) * .08}s"/>`; }
    if (/snow/.test(c)) for (let i = 0; i < 70; i++) s += `<circle class="snow" cx="${(i * 113) % 960}" cy="-10" r="${2 + (i % 3)}" fill="#fff" style="animation-delay:${-(i % 23) * .35}s;animation-duration:${4 + (i % 5)}s"/>`;
    if (/lightning/.test(c)) s += `<path class="flash" d="M520 60 L470 190 L510 190 L460 330 L590 160 L540 160 L580 60Z" fill="#fff6b0"/><rect class="flash2" width="960" height="430" fill="#fff"/>`;
    if (c === "fog") for (let i = 0; i < 5; i++) s += `<rect class="fog" x="-200" y="${180 + i * 40}" width="1400" height="34" rx="17" fill="#e9eef2" opacity=".55" style="animation-delay:${-i * 4}s"/>`;
    if (ws >= 25 || /windy/.test(c)) for (let i = 0; i < 8; i++) s += `<path class="gust" d="M0 ${80 + i * 38} q60 -14 120 0 t120 0" fill="none" stroke="#fff" stroke-width="2.4" opacity=".6" stroke-linecap="round" style="animation-delay:${-i * .6}s"/>`;
    // Landschaft mit Haus & Wetterfahne (zeigt echte Windrichtung)
    const ground = day ? (/snow/.test(c) ? "#eef3f7" : "#7fae5a") : "#1e2b22", hill = day ? (/snow/.test(c) ? "#dde6ee" : "#9cc46b") : "#243426";
    s += `<path d="M0 360 Q180 300 360 340 T720 330 T960 320 L960 430 L0 430Z" fill="${hill}"/>
      <path d="M0 395 Q240 360 480 385 T960 375 L960 430 L0 430Z" fill="${ground}"/>
      <g stroke="${day ? "#5d7d3c" : "#2f4a33"}" stroke-width="3" opacity=".8">${[...Array(9)].map((_, i) => `<line x1="${60 + i * 26}" y1="${352 - i * 2}" x2="${60 + i * 26}" y2="${372 - i * 2}"/>`).join("")}</g>
      <g transform="translate(600 300)"><rect x="0" y="20" width="90" height="60" fill="${day ? "#f3ede2" : "#3b3a46"}"/><path d="M-8 24 L45 -14 L98 24Z" fill="#b5433a"/>
        <rect x="14" y="36" width="18" height="16" fill="${day ? "#5d7d99" : "#ffd56b"}"/><rect x="58" y="36" width="18" height="16" fill="${day ? "#5d7d99" : "#ffd56b"}"/><rect x="38" y="50" width="16" height="30" fill="#6b4a33"/>
        <line x1="45" y1="-14" x2="45" y2="-44" stroke="#444" stroke-width="2.5"/>
        <g transform="translate(45 -44) rotate(${D.wb != null ? D.wb + 180 - 90 : 0})"><g class="vane"><path d="M-22 0 L18 0" stroke="#333" stroke-width="2.5"/><path d="M18 -6 L28 0 L18 6Z" fill="#333"/><path d="M-22 -9 L-12 0 L-22 9Z" fill="#c33"/></g></g>
        <text x="45" y="-50" text-anchor="middle" font-size="11" font-weight="700" fill="#333">N</text></g>`;
    s += `</g>`;
    return s;
  }

  _frog(D, lvl) {
    const wl = D.warns[0] ? D.warns[0].level : 0;
    const t = D.t ?? 10, rainy = wet(D.c), cold = t < 5, hot = t > 22 && D.day && ["sunny", "partlycloudy"].includes(D.c), windy = D.ws >= 30, night = !D.day;
    const green = "#56b03b", dark = "#3f8a2a", belly = "#d9ef9b";
    let g = "";
    // Leiter (Wetterfrosch-Klassiker!)
    g += `<g transform="translate(0 0)" stroke="#a87d4f" stroke-width="9" stroke-linecap="round"><line x1="-70" y1="0" x2="-48" y2="-150"/><line x1="70" y1="0" x2="48" y2="-150"/>
      <line x1="-48" y1="-150" x2="48" y2="-150"/></g>
      <g fill="#c49a68">${[0, 1, 2, 3].map(k => `<rect x="${-66 + k * 3}" y="${-12 - k * 45}" width="${132 - k * 6}" height="12" rx="4"/>`).join("")}</g>
      <rect x="-130" y="20" width="260" height="30" rx="15" fill="#fffaf2" stroke="#efc796" stroke-width="2"/><text x="0" y="41" text-anchor="middle" class="idx">${S().index} ${lvl}/3</text>`;
    // Frosch auf Sprosse lvl
    g += `<g class="frog" style="transform:translateY(${-12 - lvl * 45}px)"><g class="${wl >= 2 ? "panic" : ""}">`;
    // Beine & Füße
    g += `<g fill="${green}"><path d="M-46 -6 Q-60 -70 -20 -96 L-4 -90 Q-24 -60 -24 -6Z"/><path d="M46 -6 Q60 -70 20 -96 L4 -90 Q24 -60 24 -6Z"/></g>
      <g fill="#f0a23b">${[-54, -40, -26, 26, 40, 54].map(x => `<circle cx="${x}" cy="-4" r="7"/>`).join("")}</g>`;
    // Jacke (Tweed) + Hemd + Fliege
    g += `<path d="M-70 -90 Q-78 -200 -40 -232 L40 -232 Q78 -200 70 -90 Q0 -76 -70 -90Z" fill="#8a6a4a"/>
      <path d="M-70 -90 Q-78 -200 -40 -232 L40 -232 Q78 -200 70 -90 Q0 -76 -70 -90Z" fill="url(#tweed)"/>
      <path d="M-26 -232 L0 -150 L26 -232Z" fill="#f6f6f2"/><path d="M-26 -232 L-6 -170 L-34 -212Z M26 -232 L6 -170 L34 -212Z" fill="#6e5238"/>
      <g class="${windy ? "flap" : ""}"><path d="M0 -222 L-22 -234 L-22 -208Z M0 -222 L22 -234 L22 -208Z" fill="#d0312d"/><circle cy="-222" r="6" fill="#a8241f"/></g>
      <circle cx="-10" cy="-130" r="4" fill="#5a4330"/><circle cx="-10" cy="-108" r="4" fill="#5a4330"/>`;
    // Schal
    if (cold) g += `<path d="M-44 -236 Q0 -214 44 -236 L46 -220 Q0 -196 -46 -220Z" fill="#2f6fb5"/><path d="M24 -222 L36 -160 L18 -158 L12 -216Z" fill="#2f6fb5"/><g stroke="#fff" stroke-width="3"><line x1="22" y1="-180" x2="34" y2="-182"/><line x1="20" y1="-168" x2="34" y2="-170"/></g>`;
    // linker Arm mit Moderationskarten
    g += `<path d="M-62 -200 Q-110 -170 -96 -120" fill="none" stroke="#8a6a4a" stroke-width="26" stroke-linecap="round"/>
      <g transform="translate(-100 -128) rotate(-14)"><rect x="-20" y="-28" width="44" height="32" rx="3" fill="#fffbe8" stroke="#d8cfa8"/><g stroke="#9aa" stroke-width="2"><line x1="-14" y1="-18" x2="16" y2="-18"/><line x1="-14" y1="-10" x2="10" y2="-10"/></g></g>
      <circle cx="-96" cy="-116" r="13" fill="${green}"/>`;
    // rechter Arm: Zeigestock oder Schirm
    if (rainy) g += `<path d="M60 -200 Q96 -230 92 -290" fill="none" stroke="#8a6a4a" stroke-width="26" stroke-linecap="round"/><circle cx="92" cy="-292" r="13" fill="${green}"/>
      <g transform="translate(92 -300)"><line x1="0" y1="10" x2="0" y2="-150" stroke="#333" stroke-width="5"/><path d="M-130 -110 Q0 -230 130 -110 Q98 -128 66 -110 Q33 -128 0 -110 Q-33 -128 -66 -110 Q-98 -128 -130 -110Z" fill="#e8463a"/>
      <path d="M-66 -110 Q-33 -128 0 -110 Q0 -200 0 -170 Q-40 -170 -66 -110Z" fill="#fff" opacity=".25"/></g>`;
    else g += `<g class="point"><path d="M60 -200 Q120 -230 160 -250" fill="none" stroke="#8a6a4a" stroke-width="26" stroke-linecap="round"/><circle cx="166" cy="-252" r="13" fill="${green}"/>
      <line x1="168" y1="-254" x2="330" y2="-330" stroke="#4a3a2a" stroke-width="5" stroke-linecap="round"/><circle cx="330" cy="-330" r="6" fill="#d0312d"/></g>`;
    // Kopf
    g += `<g class="head"><ellipse cx="0" cy="-290" rx="96" ry="66" fill="${green}"/><ellipse cx="0" cy="-262" rx="70" ry="32" fill="${belly}"/>
      <g fill="${dark}" opacity=".55"><circle cx="-60" cy="-300" r="7"/><circle cx="66" cy="-284" r="5"/><circle cx="-30" cy="-326" r="5"/><circle cx="40" cy="-322" r="6"/></g>
      <circle cx="-50" cy="-344" r="36" fill="${green}"/><circle cx="50" cy="-344" r="36" fill="${green}"/>
      <circle cx="-50" cy="-348" r="27" fill="#fff"/><circle cx="50" cy="-348" r="27" fill="#fff"/>
      <circle cx="-44" cy="-346" r="14" fill="#e0a92a"/><circle cx="56" cy="-346" r="14" fill="#e0a92a"/>
      <circle cx="-44" cy="-346" r="8" fill="#111"/><circle cx="56" cy="-346" r="8" fill="#111"/><circle cx="-41" cy="-350" r="3" fill="#fff"/><circle cx="59" cy="-350" r="3" fill="#fff"/>
      <g class="lid"><path d="M-78 -352 A28 28 0 0 1 -22 -352 L-22 ${night ? -340 : -376} L-78 ${night ? -340 : -376}Z" fill="${green}"/><path d="M22 -352 A28 28 0 0 1 78 -352 L78 ${night ? -340 : -376} L22 ${night ? -340 : -376}Z" fill="${green}"/></g>
      <g transform="rotate(-4 0 -348)" fill="none" stroke="#222" stroke-width="5"><circle cx="-50" cy="-348" r="31"/><circle cx="50" cy="-348" r="31"/><path d="M-19 -350 Q0 -362 19 -350"/></g>
      ${hot ? `<g transform="rotate(-4 0 -348)"><circle cx="-50" cy="-348" r="29" fill="#111" opacity=".8"/><circle cx="50" cy="-348" r="29" fill="#111" opacity=".8"/></g>` : ""}
      <path d="M-54 -268 Q0 ${rainy || D.c === "fog" ? -258 : -238} 54 -268" fill="none" stroke="#24561a" stroke-width="5" stroke-linecap="round"/>
      <circle cx="-66" cy="-262" r="10" fill="#f39a8a" opacity=".55"/><circle cx="66" cy="-262" r="10" fill="#f39a8a" opacity=".55"/>`;
    if (cold) g += `<path d="M-74 -372 Q0 -440 74 -372 Z" fill="#d0312d"/><rect x="-80" y="-382" width="160" height="18" rx="9" fill="#fff"/><circle cx="0" cy="-424" r="14" fill="#fff"/>`;
    else if (night) g += `<path d="M-70 -372 Q-10 -440 80 -420 Q30 -400 70 -372Z" fill="#3d4f9a"/><circle cx="84" cy="-420" r="10" fill="#fff"/>`;
    else if (windy) g += `<g class="hatfly"><rect x="-40" y="-400" width="80" height="34" rx="6" fill="#333"/><rect x="-60" y="-372" width="120" height="10" rx="5" fill="#333"/></g>`;
    if (wl >= 1) g += `<g fill="#9fd8ff">${[[-112, -330], [104, -350], [-100, -280]].slice(0, wl >= 2 ? 3 : 1).map(([x, y], i) => `<path class="sweat" style="animation-delay:${-i * .5}s" d="M${x} ${y} q-8 14 0 18 q8 -4 0 -18Z"/>`).join("")}</g>`;
    if (wl >= 2) g += `<text x="0" y="-460" text-anchor="middle" font-size="64" font-weight="900" fill="${WCOL[wl]}" class="excl">!!</text>`;
    g += `</g></g></g>`;
    return g;
  }

  _hourlyPanel(D) {
    const H = D.hourly; if (!H.length) return `<text x="20" y="120" class="pl">${S().loading}</text>`;
    const W = 560, top = 60, ph = 120, ts = H.map(x => x.temperature), lo = Math.floor(Math.min(...ts) - 1), hi = Math.ceil(Math.max(...ts) + 1);
    const X = i => 30 + i * (W - 50) / (H.length - 1), Y = v => top + (1 - (v - lo) / (hi - lo || 1)) * ph;
    let s = "", path = "", maxP = Math.max(2, ...H.map(x => x.precipitation || 0));
    H.forEach((x, i) => { const p = x.precipitation || 0; if (p > 0) s += `<rect x="${X(i) - 8}" y="${top + ph + 50 - p / maxP * 50}" width="16" height="${p / maxP * 50}" rx="3" fill="#4aa8ff" opacity=".8"/>`;
      path += `${i ? "L" : "M"}${X(i).toFixed(1)} ${Y(x.temperature).toFixed(1)} `; });
    s += `<path d="${path} L${X(H.length - 1)} ${top + ph} L${X(0)} ${top + ph}Z" fill="url(#tempG)" opacity=".5"/><path d="${path}" fill="none" stroke="#f28c28" stroke-width="4" stroke-linejoin="round"/>`;
    H.forEach((x, i) => { if (i % 3) return; const d = new Date(x.datetime);
      s += `<g transform="translate(${X(i)} ${top - 22})">${icon(x.condition, .8)}</g><circle cx="${X(i)}" cy="${Y(x.temperature)}" r="4.5" fill="#f28c28" stroke="#fff" stroke-width="2"/>
        <text x="${X(i)}" y="${Y(x.temperature) - 10}" text-anchor="middle" class="pv">${fT0(x.temperature)}°</text>
        <text x="${X(i)}" y="${top + ph + 72}" text-anchor="middle" class="pl">${hourLbl(d)}</text>`; });
    return s + `<text x="${W - 10}" y="${top + ph + 46}" text-anchor="end" class="pl rn">${S().rain}: ${fR(D.rain24)} ${UN.r}/24 h</text>`;
  }
  _dailyPanel(D) {
    const d = D.daily; if (!d.length) return `<text x="20" y="120" class="pl">${S().loading}</text>`;
    const days = d.slice(0, 5), w = 72; let s = "";
    const lo = Math.min(...days.map(x => x.templow ?? x.temperature)), hi = Math.max(...days.map(x => x.temperature));
    days.forEach((x, i) => { const cx = 40 + i * w, dt = new Date(x.datetime), nm = i === 0 ? S().today : dt.toLocaleDateString(LOC, { weekday: "short" });
      const y1 = 128 + (1 - ((x.temperature - lo) / (hi - lo || 1))) * 56, y2 = 128 + (1 - (((x.templow ?? x.temperature) - lo) / (hi - lo || 1))) * 56;
      s += `<text x="${cx}" y="40" text-anchor="middle" class="pd">${esc(nm)}</text><g transform="translate(${cx} 70)">${icon(x.condition, 1)}</g>
        <rect x="${cx - 5}" y="${y1}" width="10" height="${Math.max(6, y2 - y1)}" rx="5" fill="url(#barG)"/>
        <text x="${cx}" y="${y1 - 8}" text-anchor="middle" class="pv">${fT0(x.temperature)}°</text>
        <text x="${cx}" y="${y2 + 26}" text-anchor="middle" class="pl">${fT0(x.templow)}°</text>
        <text x="${cx}" y="236" text-anchor="middle" class="pl rn">${x.precipitation ? fR(x.precipitation) + " " + UN.r : "–"}</text>`; });
    return s;
  }
  _gauges(D) {
    const gW = 260, X = S(); let s = "";
    const box = (i, title, inner, sub) => `<g transform="translate(${20 + i * gW} 0)"><rect x="0" y="0" width="${gW - 14}" height="96" rx="14" class="gbox"/>
      <text x="14" y="22" class="gt">${title}</text>${inner}<text x="14" y="86" class="gs">${sub}</text></g>`;
    // Wind
    const bf = beaufort(D.ws || 0), dirTxt = D.wb != null ? dir16(D.wb) : "–";
    s += box(0, X.g.wind, `<g transform="translate(206 46)"><circle r="30" class="dial"/>${X.compass.map((n, k) => `<text x="${Math.sin(k * Math.PI / 2) * 24}" y="${-Math.cos(k * Math.PI / 2) * 24 + 4}" text-anchor="middle" class="tiny">${n}</text>`).join("")}
      <g transform="rotate(${(D.wb ?? 0) + 180})"><path d="M0 -30 L7 6 L0 0 L-7 6Z" fill="#ff6b4a"/></g></g>
      <text x="14" y="60" class="gv">${fW(D.ws)}<tspan class="gu"> ${UN.w}</tspan></text>`, `${X.from} ${dirTxt} · ${bf} Bft, ${X.bft[bf]}`);
    // Luftdruck
    const dp = D.p != null && D.p3 != null ? D.p - D.p3 : null, arrow = dp == null ? "" : dp > .7 ? "↗" : dp < -.7 ? "↘" : "→";
    const pa = D.p != null ? Math.max(-120, Math.min(120, (D.p - 1013) * 4)) : 0;
    s += box(1, X.g.press, `<g transform="translate(200 60)"><path d="M-30 0 A30 30 0 1 1 30 0" class="dial" fill="none"/><text x="-30" y="16" class="tiny" text-anchor="middle">${X.lowHi[0]}</text><text x="30" y="16" class="tiny" text-anchor="middle">${X.lowHi[1]}</text>
      <g transform="rotate(${pa})"><line x1="0" y1="0" x2="0" y2="-26" stroke="#d9481c" stroke-width="3" stroke-linecap="round"/></g><circle r="4" fill="#d9481c"/></g>
      <text x="14" y="60" class="gv" style="${(fP(D.p) + UN.p).length > 8 ? "font-size:27px" : ""}">${fP(D.p)}<tspan class="gu"> ${UN.p} ${arrow}</tspan></text>`, dp == null ? X.trendWait : `${dp >= 0 ? "+" : "−"}${fPd(Math.abs(dp))} ${UN.p} ${X.inH} · ${D.p > 1020 ? X.high : D.p < 1005 ? X.low : X.normal}`);
    // Feuchte/Taupunkt
    s += box(2, X.g.hum, `<g transform="translate(196 22)"><path d="M0 0 C14 22 22 34 22 46 A22 22 0 0 1 -22 46 C-22 34 -14 22 0 0Z" fill="none" stroke="#4aa8ff" stroke-width="3"/>
      <clipPath id="dropC"><path d="M0 0 C14 22 22 34 22 46 A22 22 0 0 1 -22 46 C-22 34 -14 22 0 0Z"/></clipPath><rect x="-24" y="${68 - (D.hum ?? 0) * .68}" width="48" height="70" fill="#4aa8ff" opacity=".6" clip-path="url(#dropC)"/></g>
      <text x="14" y="60" class="gv">${f0(D.hum)}<tspan class="gu"> %</tspan></text>`, `${X.dew} ${fT(D.dew)} ${UN.t}${D.dew != null && D.t != null && D.dew < 0 && D.t < 3 ? " · " + X.icy : ""}`);
    // UV & Wolken
    const uv = D.uv ?? 0, uvc = uv < 3 ? "#5cc85c" : uv < 6 ? "#f2d13b" : uv < 8 ? "#f28c28" : uv < 11 ? "#e53935" : "#8e24aa";
    s += box(3, X.g.uv, `<g transform="translate(140 34)">${[...Array(11)].map((_, k) => `<rect x="${k * 9}" y="0" width="7" height="22" rx="2" fill="${k < uv ? uvc : "#efdfcb"}"/>`).join("")}</g>
      <text x="14" y="60" class="gv">${f1(uv)}<tspan class="gu"> UV</tspan></text>`, `${X.clouds} ${f0(D.cc)} % · ${uv < 3 ? X.uvLow : X.uvHigh}`);
    // Sonne
    const now = Date.now(), r = D.st.rise.getTime(), st = D.st.set.getTime(), fr = Math.max(0, Math.min(1, (now - r) / (st - r)));
    const ang = Math.PI * (1 - fr), sx = 200 + Math.cos(ang) * 40, sy = 66 - Math.sin(ang) * 40;
    s += box(4, X.g.sun, `<path d="M160 66 A40 40 0 0 1 240 66" fill="none" stroke="#dcb48a" stroke-width="3" stroke-dasharray="4 5"/><line x1="152" y1="66" x2="248" y2="66" stroke="#dcb48a" stroke-width="2"/>
      ${now > r && now < st ? `<circle cx="${sx}" cy="${sy}" r="8" fill="#f5b81c" stroke="#e08a1c" stroke-width="2"/>` : ""}
      <text x="14" y="50" class="gm">↑ ${hm(D.st.rise)}</text><text x="14" y="72" class="gm">↓ ${hm(D.st.set)}</text>`,
      `${Math.floor(D.dl / 60)} h ${Math.round(D.dl % 60)} min ${X.daylight} · ${D.dlDiff < 0 ? "−" : "+"}${f1(Math.abs(D.dlDiff))} min`);
    // Mond
    const m = D.moon, k = m.ill, rx = Math.abs(1 - 2 * k) * 24;
    s += box(5, X.g.moon, `<g transform="translate(212 44) scale(.85)"><circle r="24" fill="#e9dccb" stroke="#d8c3a8" stroke-width="1.5"/>
      <path d="M0 -24 A24 24 0 0 ${m.waxing ? 1 : 0} 0 24 A${rx} 24 0 0 ${k > .5 ? (m.waxing ? 1 : 0) : (m.waxing ? 0 : 1)} 0 -24Z" fill="#f2c14e"/></g>
      <text x="14" y="60" class="gv">${Math.round(k * 100)}<tspan class="gu"> %</tspan></text>`, `${m.name}, ${X.fullIn} ${Math.round(m.toFull)} ${X.dayAbbr}`);
    return s;
  }

  _warnChip(D) {
    if (!D.dwd) return "";
    const X = S(), w = D.warns[0], p = D.pre[0];
    if (!w) { const txt = p ? `${X.dwdPre}: ${esc(p.event || X.warning)}` : X.dwdNone;
      return `<g transform="translate(560 34)"><rect width="${p ? 420 : 250}" height="40" rx="8" fill="${p ? "#fff6c4" : "#e3f4e1"}" stroke="${p ? "#e0b400" : "#4caf50"}" stroke-width="2"/>
        <circle cx="20" cy="20" r="7" fill="${p ? "#ffeb3b" : "#4caf50"}"/><text x="36" y="27" font-size="18" font-weight="700" fill="${p ? "#6b5400" : "#2c5e2e"}">${txt}</text></g>`; }
    const dark = w.level === 1;
    return `<g transform="translate(560 34)" class="${w.level >= 2 ? "onair" : ""}"><rect width="520" height="40" rx="8" fill="${WCOL[w.level]}"/>
      <text x="16" y="28" font-size="19" font-weight="800" fill="${dark ? "#1c2233" : "#fff"}">⚠ ${X.dwdLevel} ${w.level}: ${esc((w.event || X.wl[w.level]).toUpperCase())}${D.warns.length > 1 ? ` +${D.warns.length - 1}` : ""}</text></g>`;
  }
  _warnBanner(D) {
    const X = S(), w = D.warns[0]; if (!w) return "";
    const dark = w.level === 1, fg = dark ? "#1c2233" : "#fff";
    const items = D.warns.map(x => `${esc(x.headline)} · ${x.start ? dhm(x.start) : ""} – ${x.end ? dhm(x.end) : ""}${X.oclock} · ${esc(x.desc)}`).join("     ◆     ");
    return `<div class="wban" style="background:${WCOL[w.level]};color:${fg}"><b style="color:${WCOL[w.level]};background:${fg}">${w.level >= 3 ? X.breaking : X.dwdWarn}</b><span>${items}</span></div>`;
  }

  _render() {
    if (!this._hass || !this.shadowRoot) return;
    this._setLang();
    const X = S();
    if (!this._wid || !this._hass.states[this._wid]) {
      this.shadowRoot.innerHTML = `<ha-card style="padding:16px">🐸 <b>Wetterfrosch TV:</b> ${X.noWeather}${this._c.weather ? ` (${esc(this._c.weather)})` : ""}. ${X.pickWeather}</ha-card>`;
      return;
    }
    const D = this._data(), lvl = this._level(D);
    this._q = L === "de" ? quipsDe(D) : quipsEn(D); if (this._qi == null || this._qi >= this._q.length) this._qi = 0;
    const cond = X.cond[D.c] || D.c, td = D.today, tk = X.tk;
    const ticker = [...D.warns.map(w => `⚠ ${esc(w.headline)} ${tk.until} ${w.end ? dhm(w.end) : "?"}${X.oclock}`), `☀ ${tk.sunrise} ${hm(D.st.rise)} · ${tk.sunset} ${hm(D.st.set)}`,
      D.out != null ? `🌡 ${tk.measured}: ${fT(D.out)} ${UN.t}` : "",
      D.extra != null ? `🏠 ${esc(D.extraName)}: ${fT(D.extra)} ${UN.t}` : "", D.pv != null ? `🔆 ${tk.pv}: ${D.pv >= 1000 ? f1(D.pv / 1000) + " kW" : f0(D.pv) + " W"}` : "",
      `💧 ${X.dew} ${fT(D.dew)} ${UN.t} · ${tk.hum} ${f0(D.hum)} %`, `🌙 ${D.moon.name}, ${Math.round(D.moon.ill * 100)} % ${tk.lit}`,
      D.nextRain ? `☂ ${tk.nextRain} ${hm(new Date(D.nextRain.datetime))}${X.oclock}` : `☂ ${tk.noRain}`,
      `🧭 ${tk.wind} ${fW(D.ws)} ${UN.w} ${tk.windFrom} ${D.wb != null ? dirLong(D.wb) : "–"}`, `🐸 ${X.index} ${lvl} ${tk.of} 3 – ${X.idxWords[lvl]}`].filter(Boolean).join("     ·     ");
    this.shadowRoot.innerHTML = `<style>
      :host{display:block}
      .wrap{position:relative;width:100%;overflow:hidden;border-radius:var(--ha-card-border-radius,12px);background:#fde8cc}
      .stage{position:absolute;left:0;top:0;width:${SW}px;height:${SH}px;transform-origin:0 0;font-family:"Trebuchet MS","Segoe UI",Roboto,sans-serif;color:#fff}
      svg{position:absolute;left:0;top:0}
      .tw{animation:tw 3s ease-in-out infinite}@keyframes tw{50%{opacity:.2}}
      .spin{animation:spin 40s linear infinite}@keyframes spin{to{transform:rotate(360deg)}}
      .cl{animation:cl 80s linear infinite}@keyframes cl{from{transform:translateX(-200px)}to{transform:translateX(1160px)}}
      .rain{animation:rain .7s linear infinite}@keyframes rain{to{transform:translate(-40px,460px)}}
      .snow{animation:snow 5s linear infinite}@keyframes snow{0%{transform:translate(0,0)}50%{transform:translate(18px,220px)}100%{transform:translate(-6px,450px)}}
      .flash{opacity:0;animation:fl 6s steps(1) infinite}.flash2{opacity:0;animation:fl2 6s steps(1) infinite}
      @keyframes fl{0%,88%,93%,100%{opacity:0}89%,91%{opacity:1}}@keyframes fl2{0%,88%,93%,100%{opacity:0}89%{opacity:.35}91%{opacity:.2}}
      .fog{animation:fog 22s ease-in-out infinite alternate}@keyframes fog{to{transform:translateX(220px)}}
      .gust{animation:gust 3.2s linear infinite}@keyframes gust{from{transform:translateX(-200px);opacity:0}30%{opacity:.6}to{transform:translateX(1100px);opacity:0}}
      .vane{animation:vane 3s ease-in-out infinite alternate}@keyframes vane{from{transform:rotate(-6deg)}to{transform:rotate(6deg)}}
      .frog{transition:transform 2s cubic-bezier(.3,1.6,.5,1)}
      .head{transform-box:fill-box;transform-origin:50% 90%;animation:nod 6s ease-in-out infinite}@keyframes nod{0%,100%{transform:rotate(-2deg)}50%{transform:rotate(3deg)}}
      .lid{transform-box:fill-box;transform-origin:50% 0;animation:blink 5s infinite}@keyframes blink{0%,94%,100%{transform:scaleY(1)}96%{transform:scaleY(2.4)}}
      .point{transform-box:fill-box;transform-origin:0% 100%;animation:pt 4s ease-in-out infinite}@keyframes pt{0%,100%{transform:rotate(0)}50%{transform:rotate(-5deg)}}
      .flap{transform-box:fill-box;transform-origin:center;animation:flapA .4s ease-in-out infinite alternate}@keyframes flapA{to{transform:skewY(12deg) scaleX(.85)}}
      .hatfly{animation:hat 7s ease-in infinite}@keyframes hat{0%,40%{transform:translate(0,0) rotate(0)}70%{transform:translate(160px,-120px) rotate(40deg);opacity:1}71%,100%{opacity:0;transform:translate(260px,-180px)}}
      .onair{animation:oa 2s steps(1) infinite}@keyframes oa{50%{opacity:.35}}
      .steam{animation:steam 3s ease-out infinite}@keyframes steam{from{transform:translateY(0);opacity:.7}to{transform:translateY(-40px);opacity:0}}
      .card1{animation:drop 23s ease-in infinite}@keyframes drop{0%,80%{transform:translate(0,0) rotate(0);opacity:0}81%{opacity:1}100%{transform:translate(-40px,260px) rotate(-200deg);opacity:0}}
      .idx{font-size:17px;font-weight:700;fill:#c8551f;letter-spacing:.5px}
      .pl{font-size:15px;fill:#7a5c48}.pv{font-size:17px;font-weight:700;fill:#3b2a1e}.pd{font-size:17px;font-weight:700;fill:#c8551f}.rn{fill:#2f7fd0}
      .gbox{fill:#fffaf2;stroke:#efc796;stroke-width:2;filter:drop-shadow(0 4px 8px rgba(140,80,30,.18))}.gt{font-size:14px;font-weight:700;fill:#c8551f;letter-spacing:2px}
      .gv{font-size:34px;font-weight:700;fill:#3b2a1e}.gu{font-size:16px;font-weight:400;fill:#7a5c48}.gs{font-size:13px;fill:#7a5c48}.gm{font-size:17px;font-weight:700;fill:#3b2a1e}
      .dial{fill:#fdf1e2;stroke:#dcb48a;stroke-width:2}.tiny{font-size:10px;fill:#a0806a}
      .bubble{position:absolute;left:40px;top:96px;width:470px;min-height:120px;background:#fff;color:#1c2233;border-radius:26px;padding:20px 24px;box-sizing:border-box;
        font-size:21px;line-height:1.35;box-shadow:0 8px 24px rgba(140,80,30,.25);border:3px solid #f2c08a;font-family:"Comic Sans MS","Chalkboard SE","Trebuchet MS",sans-serif}
      .bubble:after{content:"";position:absolute;left:210px;bottom:-26px;border:16px solid transparent;border-top:16px solid #fff;border-left:24px solid #fff}
      #quip{display:block}#quip.in{animation:qin .6s ease-out}@keyframes qin{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}
      .ticker{position:absolute;left:0;right:0;top:${SH - 46}px;height:46px;background:linear-gradient(90deg,#d0312d,#e8463a);overflow:hidden;display:flex;align-items:center}
      .ticker b{flex:none;background:#ffd34d;color:#1c2233;height:100%;display:flex;align-items:center;padding:0 18px;font-size:19px;letter-spacing:1px;z-index:2}
      .ticker .copy{position:absolute;right:0;top:0;height:100%;display:flex;align-items:center;padding:0 18px;background:#8f1f1b;color:#ffe9c7;font-size:15px;font-weight:600;text-decoration:none;z-index:2;box-shadow:-10px 0 14px rgba(0,0,0,.25)}
      .ticker span{white-space:nowrap;font-size:20px;font-weight:600;padding-left:40px;animation:tick 80s linear infinite}@keyframes tick{from{transform:translateX(0)}to{transform:translateX(-100%)}}
      .panic{animation:shake .25s linear infinite}@keyframes shake{0%,100%{transform:translate(0,0)}25%{transform:translate(-3px,1px)}75%{transform:translate(3px,-1px)}}
      .sweat{animation:sweat 1.4s ease-in infinite}@keyframes sweat{from{transform:translateY(0);opacity:1}to{transform:translateY(60px);opacity:0}}
      .excl{animation:oa 1s steps(1) infinite}
      .alarm{opacity:0;animation:alarm 2.4s ease-in-out infinite}@keyframes alarm{50%{opacity:.13}}
      .wban{position:absolute;left:580px;top:478px;width:960px;height:46px;overflow:hidden;display:flex;align-items:center;border-radius:0 0 8px 8px;box-shadow:0 -4px 14px rgba(0,0,0,.35)}
      .wban b{flex:none;height:100%;display:flex;align-items:center;padding:0 16px;font-size:19px;letter-spacing:1px;z-index:2;animation:oa 1.2s steps(1) infinite}
      .wban span{white-space:nowrap;font-size:19px;font-weight:700;padding-left:30px;animation:tick 45s linear infinite}
      @media (prefers-reduced-motion:reduce){.stage *{animation:none!important}}
    </style>
    <div class="wrap"><div class="stage">
      <svg width="${SW}" height="${SH}" viewBox="0 0 ${SW} ${SH}">
        <defs>
          <radialGradient id="studio" cx=".5" cy=".3" r=".8"><stop offset="0" stop-color="#fff6e6"/><stop offset=".6" stop-color="#fcd9ad"/><stop offset="1" stop-color="#f3b27a"/></radialGradient>
          <linearGradient id="floor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d79a63"/><stop offset="1" stop-color="#a86a3c"/></linearGradient>
          <linearGradient id="beamG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff" stop-opacity=".55"/><stop offset="1" stop-color="#fff6d0" stop-opacity="0"/></linearGradient>
          <linearGradient id="tempG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffb03b"/><stop offset="1" stop-color="#ffb03b" stop-opacity="0"/></linearGradient>
          <linearGradient id="barG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff8a3d"/><stop offset="1" stop-color="#4aa8ff"/></linearGradient>
          <pattern id="tweed" width="14" height="14" patternUnits="userSpaceOnUse"><path d="M0 7H14M7 0V14" stroke="#6f5338" stroke-width="2" opacity=".5"/><path d="M0 0L14 14" stroke="#a5835d" stroke-width="1" opacity=".4"/></pattern>
        </defs>
        <rect width="${SW}" height="${SH}" fill="url(#studio)"/>
        <g opacity=".7">${[260, 820, 1380].map(x => `<path d="M${x} 0 L${x - 180} 780 L${x + 180} 780Z" fill="url(#beamG)"/><rect x="${x - 30}" y="0" width="60" height="22" rx="4" fill="#2a2f3a"/>`).join("")}</g>
        ${D.warns[0] && D.warns[0].level >= 3 ? `<rect class="alarm" width="${SW}" height="${SH}" fill="${WCOL[D.warns[0].level]}"/>` : ""}
        <rect x="0" y="780" width="${SW}" height="${SH - 780}" fill="url(#floor)"/>
        <g stroke="#9a6036" stroke-width="2" opacity=".35">${[...Array(13)].map((_, i) => `<line x1="${i * 140 - 100}" y1="780" x2="${i * 170 - 300}" y2="${SH}"/>`).join("")}</g>
        <!-- Kopfzeile -->
        <g transform="translate(40 30)"><rect width="360" height="48" rx="10" fill="#d0312d"/><text x="18" y="33" font-size="27" font-weight="800" letter-spacing="1" fill="#fff" textLength="${L === "de" ? 240 : 236}" lengthAdjust="spacingAndGlyphs">${X.title}</text><rect x="276" y="10" width="72" height="28" rx="6" fill="#fff"/><text x="312" y="31" text-anchor="middle" font-size="20" font-weight="800" fill="#d0312d">TV</text></g>
        <g transform="translate(418 34)" class="onair"><rect width="118" height="40" rx="8" fill="#e8463a"/><circle cx="20" cy="20" r="7" fill="#fff"/><text x="36" y="28" font-size="20" font-weight="800" fill="#fff">${X.onair}</text></g>
        ${this._warnChip(D)}
        <text id="clock" x="${SW - 40}" y="66" text-anchor="end" font-size="34" font-weight="700" fill="#c8551f">${new Date().toLocaleTimeString(LOC)}</text>
        <text x="${SW - 40}" y="90" text-anchor="end" font-size="16" fill="#7a5c48">${new Date().toLocaleDateString(LOC, { weekday: "long", day: "numeric", month: "long" })} · ${X.yourWeather} ${esc(D.loc)}</text>
        <!-- Videowand -->
        <g transform="translate(580 110)"><rect x="-14" y="-14" width="988" height="458" rx="14" fill="#5a3d2b" stroke="#e0a56c" stroke-width="4"/>${this._screen(D)}
          <g transform="translate(26 30)"><rect width="400" height="150" rx="16" fill="rgba(255,250,242,.9)"/>
            <text x="20" y="92" font-size="88" font-weight="800" fill="#3b2a1e">${fT(D.t)}°</text>
            <text x="22" y="128" font-size="22" fill="#c8551f" font-weight="700">${esc(cond)}</text>
            <text x="384" y="40" text-anchor="end" font-size="17" fill="#7a5c48">${X.feels} ${fT(D.feel)}°</text>
            <text x="384" y="64" text-anchor="end" font-size="17" font-weight="700" fill="#d9481c">↑ ${fT0(td.temperature)}°</text><text x="384" y="88" text-anchor="end" font-size="17" font-weight="700" fill="#2f7fd0">↓ ${fT0(td.templow)}°</text></g></g>
        <!-- Prognose-Grafiken -->
        <g transform="translate(580 570)"><rect width="600" height="270" rx="16" class="gbox"/><text x="20" y="32" class="gt">${X.next24}</text><g transform="translate(10 10)">${this._hourlyPanel(D)}</g></g>
        <g transform="translate(1196 570)"><rect width="364" height="270" rx="16" class="gbox"/><text x="20" y="32" class="gt">${X.trend5}</text><g transform="translate(2 14)">${this._dailyPanel(D)}</g></g>
        <!-- Kaffee & fallende Karte -->
        <g transform="translate(470 770)"><rect x="-30" y="0" width="60" height="10" fill="#555"/><rect x="-6" y="10" width="12" height="70" fill="#444"/>
          <path d="M-16 -36 L16 -36 L13 0 L-13 0Z" fill="#f4f1ea"/><path d="M16 -28 Q30 -24 16 -12" fill="none" stroke="#f4f1ea" stroke-width="5"/><text x="0" y="-12" text-anchor="middle" font-size="12">🐸</text>
          <g fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".7"><path class="steam" d="M-6 -42 q-6 -10 0 -20"/><path class="steam" style="animation-delay:-1.4s" d="M6 -42 q6 -10 0 -20"/></g></g>
        <g transform="translate(220 640)"><g class="card1"><rect x="-22" y="-16" width="44" height="32" rx="3" fill="#fffbe8" stroke="#d8cfa8"/><line x1="-14" y1="-6" x2="14" y2="-6" stroke="#9aa" stroke-width="2"/></g></g>
        <!-- Wetterfrosch -->
        <g transform="translate(280 ${780 - 4})">${this._frog(D, lvl)}</g>
        <!-- Instrumente -->
        <g transform="translate(0 850)">${this._gauges(D)}</g>
      </svg>
      <div class="bubble"><span id="quip" class="in">${esc(this._q[this._qi] || X.noScript)}</span></div>
      ${this._warnBanner(D)}
      <div class="ticker"><b>${X.ticker}</b><span>${ticker}</span><a class="copy" href="${COPY_URL}" target="_blank" rel="noopener">${COPYRIGHT}</a></div>
    </div></div>`;
    this._scale();
  }
}

/* ---------- Karteneditor / card editor ---------- */
const ED = {
  de: { sensors: "Eigene Sensoren (optional)", dwd: "DWD-Unwetterwarnungen (optional, nur Deutschland)",
    weather: "Wetter-Entität", location_name: "Ortsname (leer = Name aus Home Assistant)", language: "Sprache",
    outdoor_temperature: "Eigener Außentemperatur-Sensor", extra_temperature: "Zusätzlicher Temperatur-Sensor (z. B. Dachboden, Gewächshaus)",
    extra_temperature_name: "Bezeichnung für den zusätzlichen Sensor", pv_power: "PV-Leistung (W oder kW)",
    warning_level: "DWD – Aktuelle Warnstufe", prewarning_level: "DWD – Vorwarnstufe", auto: "Automatisch (Profilsprache)" },
  en: { sensors: "Your own sensors (optional)", dwd: "DWD severe weather warnings (optional, Germany only)",
    weather: "Weather entity", location_name: "Location name (empty = name from Home Assistant)", language: "Language",
    outdoor_temperature: "Your own outdoor temperature sensor", extra_temperature: "Additional temperature sensor (e.g. attic, greenhouse)",
    extra_temperature_name: "Name for the additional sensor", pv_power: "Solar power (W or kW)",
    warning_level: "DWD – current warning level", prewarning_level: "DWD – advance warning level", auto: "Automatic (profile language)" },
};
const schema = E => [
  { name: "weather", required: true, selector: { entity: { filter: { domain: "weather" } } } },
  { name: "location_name", selector: { text: {} } },
  { name: "language", selector: { select: { mode: "dropdown", options: [{ value: "auto", label: E.auto }, { value: "de", label: "Deutsch" }, { value: "en", label: "English" }] } } },
  { type: "expandable", name: "", title: E.sensors, schema: [
    { name: "outdoor_temperature", selector: { entity: { filter: { domain: "sensor", device_class: "temperature" } } } },
    { name: "extra_temperature", selector: { entity: { filter: { domain: "sensor", device_class: "temperature" } } } },
    { name: "extra_temperature_name", selector: { text: {} } },
    { name: "pv_power", selector: { entity: { filter: { domain: "sensor", device_class: "power" } } } },
  ] },
  { type: "expandable", name: "", title: E.dwd, schema: [
    { name: "warning_level", selector: { entity: { filter: { domain: "sensor", integration: "dwd_weather_warnings" } } } },
    { name: "prewarning_level", selector: { entity: { filter: { domain: "sensor", integration: "dwd_weather_warnings" } } } },
  ] },
];
class WetterfroschCardEditor extends HTMLElement {
  setConfig(c) { this._c = Object.assign({}, c); this._draw(); }
  set hass(h) { this._hass = h; this._draw(); }
  _draw() {
    if (!this._hass || !this._c) return;
    const E = ED[resolveLang({ language: "auto" }, this._hass)];
    if (!this._form) {
      this._form = document.createElement("ha-form");
      this._form.addEventListener("value-changed", e => {
        const v = Object.fromEntries(Object.entries(e.detail.value).filter(([k, x]) => x !== "" && x != null && !(k === "language" && x === "auto")));
        this._c = Object.assign({ type: this._c.type }, v);
        this.dispatchEvent(new CustomEvent("config-changed", { detail: { config: this._c }, bubbles: true, composed: true }));
      });
      const foot = document.createElement("div");
      foot.style.cssText = "margin-top:16px;font-size:12px;opacity:.7";
      foot.innerHTML = `Wetterfrosch TV ${VERSION} · <a href="${COPY_URL}" target="_blank" rel="noopener">${COPYRIGHT}</a>`;
      this.append(this._form, foot);
    }
    this._form.computeLabel = s => E[s.name] || s.title || s.name;
    this._form.hass = this._hass; this._form.schema = schema(E); this._form.data = Object.assign({ language: "auto" }, this._c);
  }
}
if (!customElements.get("wetterfrosch-card")) customElements.define("wetterfrosch-card", WetterfroschCard);
if (!customElements.get("wetterfrosch-card-editor")) customElements.define("wetterfrosch-card-editor", WetterfroschCardEditor);
window.customCards = window.customCards || [];
if (!window.customCards.some(c => c.type === "wetterfrosch-card"))
  window.customCards.push({ type: "wetterfrosch-card", name: "Wetterfrosch TV", preview: true,
    description: "Ein zerstreuter Laubfrosch moderiert Ihr Wetter / A scatterbrained tree frog presents your weather – Deutsch & English.",
    documentationURL: "https://github.com/Andlerg/wetterfrosch-card" });
console.info(`%c 🐸 WETTERFROSCH TV %c ${VERSION} · ${COPYRIGHT} `, "background:#d0312d;color:#fff;font-weight:700", "background:#ffd34d;color:#1c2233");
})();
