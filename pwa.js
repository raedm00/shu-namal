(() => {
  // src/weather.mjs
  var RANK = { clear: 0, partly_cloudy: 1, cloudy: 2, fog: 3, drizzle: 4, rain: 5, sleet: 6, snow: 7, thunderstorm: 8 };
  var cond = (s = "") => /thunder/.test(s) ? "thunderstorm" : /sleet/.test(s) ? "sleet" : /snow/.test(s) ? "snow" : /lightrain/.test(s) ? "drizzle" : /rain/.test(s) ? "rain" : /fog/.test(s) ? "fog" : /clearsky|fair/.test(s) ? "clear" : /partlycloudy/.test(s) ? "partly_cloudy" : "cloudy";
  function daily(series, before = [], off = 3) {
    const D = {};
    for (const x of series || []) {
      const t = new Date(Date.parse(x.time) + off * 36e5), k = t.toISOString().slice(0, 10), h = t.getUTCHours(), i = x.data?.instant?.details || {}, n = x.data?.next_1_hours || x.data?.next_6_hours;
      const o = D[k] || (D[k] = { hi: -99, lo: 99, p: null, w: 0, wet: "", noon: "", gap: 99, n: 0 });
      if (Number.isFinite(i.air_temperature)) {
        o.hi = Math.max(o.hi, i.air_temperature);
        o.lo = Math.min(o.lo, i.air_temperature);
        o.n++;
      }
      if (Number.isFinite(i.wind_speed)) o.w = Math.max(o.w, i.wind_speed * 3.6);
      const pr = n?.details?.probability_of_precipitation;
      if (Number.isFinite(pr)) o.p = Math.max(o.p ?? 0, pr);
      const c = n?.summary?.symbol_code ? cond(n.summary.symbol_code) : "";
      if (c && RANK[c] >= 4 && h >= 5 && RANK[c] > (RANK[o.wet] ?? 0)) o.wet = c;
      if (c && Math.abs(h - 13) < o.gap) {
        o.gap = Math.abs(h - 13);
        o.noon = c;
      }
    }
    const K = Object.keys(D).sort();
    return K.filter((k, i) => D[k].n && (i == 0 || D[k].n >= 3)).slice(0, 8).map((k, i) => {
      const o = D[k], b = i == 0 && before.find((x) => x[0] == k);
      return [k, Math.round(Math.max(o.hi, b ? b[1] : -99)), Math.round(Math.min(o.lo, b ? b[2] : 99)), o.p == null ? null : Math.round(o.p), o.wet || o.noon || "cloudy", Math.round(o.w)];
    });
  }
  var POINTS = [["am", 31.954, 35.911], ["ir", 32.556, 35.85], ["ds", 31.718, 35.588], ["wm", 30.322, 35.48], ["aq", 29.532, 35.006]];
  var baked = (k) => {
    try {
      return WX.r[k] || [];
    } catch {
      return [];
    }
  };
  var busy = {};
  async function forecast(api2, get2, ls2, put2) {
    const cc = api2.cc(), key = cc == "jo" ? "wx" : "wx_" + cc, c = ls2(key, null), now = Date.now(), off = api2.off(), r = {};
    if (c?.wx) api2.wx(c.wx);
    if (c && now - c.t < 3 * 36e5 || busy[cc]) return;
    const make = () => ({ at: new Date(now + off * 36e5).toISOString().slice(0, 10), r: { ...r }, sus: 1, src: "Weather data: MET Norway, CC BY 4.0, summarised by day." });
    busy[cc] = 1;
    try {
      for (const [k, lat, lon] of cc == "jo" ? POINTS : api2.pts()) {
        const d = await get2(`https://api.met.no/weatherapi/locationforecast/2.0/complete?lat=${lat}&lon=${lon}`);
        r[k] = daily(d.properties.timeseries, c?.wx?.r?.[k] || (cc == "jo" ? baked(k) : []), off);
        if (!r[k].length) throw new Error("weather empty");
        if (cc != "jo" && Object.keys(r).length == 1 && !c && api2.cc() == cc) api2.wx(make());
      }
      put2(key, { t: now, wx: make() });
      if (api2.cc() == cc) api2.wx(make());
    } finally {
      busy[cc] = 0;
    }
  }
  async function cityForecast(get2, ls2, put2, k, lat, lon, off) {
    const all = ls2("wxl", {}), now = Date.now();
    if (all[k] && now - all[k].t < 3 * 36e5) return all[k].r;
    const d = await get2(`https://api.met.no/weatherapi/locationforecast/2.0/complete?lat=${lat}&lon=${lon}`), r = daily(d.properties.timeseries, [], off);
    if (!r.length) throw new Error("weather empty");
    put2("wxl", Object.fromEntries([...Object.entries(ls2("wxl", {})).filter((x) => x[0] != k), [k, { t: now, r }]].slice(-12)));
    return r;
  }

  // src/pwa.js
  var ls = (k, d) => {
    try {
      return JSON.parse(localStorage.getItem(k)) ?? d;
    } catch {
      return d;
    }
  };
  var put = (k, v) => {
    try {
      localStorage.setItem(k, JSON.stringify(v));
    } catch {
    }
  };
  var get = async (u) => {
    const a = await fetch(u);
    if (!a.ok) throw new Error(u + " " + a.status);
    return a.json();
  };
  var api = null;
  var weather = () => forecast(api, get, ls, put);
  async function content() {
    const old = ls("cms", null);
    if (old) api.cms(old);
    const a = await fetch("content.json", { cache: "no-cache" });
    if (!a.ok) return;
    const d = await a.json();
    if (+d.rev) {
      put("cms", d);
      api.cms(d);
    }
  }
  var root = document.documentElement;
  var app = navigator.standalone === true || matchMedia("(display-mode: standalone)").matches;
  root.classList.add("native");
  var tint = () => {
    const h = document.querySelector("header"), m = document.querySelector("meta[name=theme-color]"), c = h && h.offsetHeight && h.getBoundingClientRect().bottom > 40 ? root.classList.contains("pch") ? "#6fabdc" : "#708dc9" : getComputedStyle(document.body).backgroundColor;
    if (m && m.content != c) m.content = c;
  };
  addEventListener("scroll", tint, { passive: true });
  addEventListener("click", () => setTimeout(tint, 60));
  addEventListener("popstate", () => setTimeout(tint, 60));
  addEventListener("look", () => setTimeout(tint, 60));
  setTimeout(tint, 800);
  var iphone = /iPhone|iPad|iPod/.test(navigator.userAgent) || navigator.platform == "MacIntel" && navigator.maxTouchPoints > 1;
  function tip() {
    if (app || !iphone || ls("tip", 0)) return;
    const ar = api.ar(), d = document.createElement("div");
    d.id = "addtip";
    d.innerHTML = `<p><b>${ar ? "\u062E\u0644\u0651\u064A\u0647 \u0623\u064A\u0642\u0648\u0646\u0629 \u0639\u0644\u0649 \u0647\u0627\u062A\u0641\u0643" : "Put it on your Home Screen"}</b><br>${ar ? "\u0645\u0646 Safari \u0627\u0636\u063A\u0637 \u0632\u0631 \u0627\u0644\u0645\u0634\u0627\u0631\u0643\u0629" : "In Safari tap Share"} <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 15V3M8 7l4-4 4 4M6 11H5v10h14V11h-1"/></svg> ${ar ? '\u0648\u0628\u0639\u062F\u0647\u0627 "\u0625\u0636\u0627\u0641\u0629 \u0625\u0644\u0649 \u0627\u0644\u0634\u0627\u0634\u0629 \u0627\u0644\u0631\u0626\u064A\u0633\u064A\u0629".' : 'and then "Add to Home Screen".'}</p><button>${ar ? "\u062A\u0645\u0627\u0645" : "OK"}</button>`;
    const bye = (e) => {
      e.preventDefault();
      d.remove();
    }, b = d.querySelector("button");
    for (const t of ["click", "touchend", "pointerup"]) b.addEventListener(t, bye);
    document.getElementById("home").prepend(d);
    put("tip", 1);
  }
  window.PWA = {
    city: (k, lat, lon, off) => cityForecast(get, ls, put, k, lat, lon, off),
    wx: () => {
      if (api) weather().catch(() => {
      });
    },
    ready(a) {
      api = a;
      const fresh = () => {
        weather().catch(() => {
        });
        content().catch(() => {
        });
      };
      fresh();
      setTimeout(tip, 2500);
      document.addEventListener("visibilitychange", () => {
        if (!document.hidden) fresh();
      });
    }
  };
  if ("serviceWorker" in navigator) addEventListener("load", () => navigator.serviceWorker.register("sw.js").catch(() => {
  }));
})();
