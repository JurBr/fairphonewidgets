// Archiefkast: a see-through filing cabinet on the person's own wallpaper. A tap opens it: collect links, pick a drawer.
// Each link goes to a Google Form that belongs to the person's own sheet. Every drawer has its own tab in that sheet.
const M = Modifier;
const FORM = { id: "FORM_ID", field: "entry.0" };                  // the form of the sheet, and its one question
const SHEET = "https://docs.google.com/spreadsheets/d/SHEET_ID/edit";
const tab = d => SHEET + "?gid=" + (101 + d) + "#gid=" + (101 + d);   // the tabs of the ten drawers have the ids 101 to 110
// The piece of wallpaper behind this widget, top right on a 1116 x 2484 screen. Only trees, never the whole photo.
const PHOTO = "https://raw.githubusercontent.com/JurBr/fairphonewidgets/main/archiefkast/bos_achter_kast.jpg";
const DRAWERS = ["Werk", "Voetbal", "Muziek maken", "Hobbyprojecten", "Eten", "Activiteiten", "Consumeren", "Nieuws", "Weetjes", "Overig"];
// The cabinet from the front, in pixels of the screen: 384 x 666, as high as the clock beside it.
const VIEW = [384, 666], SHARE = VIEW[0] / VIEW[1];
const K = { rim: "#E9CDB4", bar: "#F0CF8C", under: "#3A2A12", grip: "#F3D595" };
// The logos of the ten drawers of the archive, each on a field of 48 x 48.
const LOGOS = [[
  "M15 17 21.500 7.500H27.500L33 16M34.500 8.500 33.200 16.500 25.500 14.500M37.500 22 43 32 40 37.500H29.500M34 32.500 29 37.500 34 42.500M19.500 37.500H8.500L5.500 32 11.500 22M4.500 24 11.700 21.500 14.500 28.500",
  "M24 5A19 19 0 1 1 23.900 5ZM24 16 32 22 29 31H19L16 22ZM24 16V6M32 22 42 19M29 31 35 39M19 31 13 39M16 22 6 19",
  "M18 36V11L39 6V32M18 18 39 13M18 36A5.500 4.500 0 1 1 17.900 34ZM39 32A5.500 4.500 0 1 1 38.900 30Z",
], [
  "M4 12H44V37H4ZM11 20H13M19 20H21M27 20H29M35 20H37M14 30H34",
  "M24 15A9 9 0 1 1 23.900 15ZM5 7V15Q5 20 9 20T13 15V7M9 7V42M41 42V7Q35 11 35 26H41",
  "M12 9Q24 4 36 9 38 15 35 20L32 42H16L13 20Q10 15 12 9ZM12 16H36",
], [
  "M3 8H10L16 31H37L42 14H12M19 40H20M33 40H34",
  "M5 8H36V40H9Q5 40 5 36ZM36 16H43V36Q43 40 39 40H36M12 17H29M12 25H29M12 33H22",
  "M18 35V31Q11 27 11 20A13 13 0 0 1 37 20Q37 27 30 31V35ZM19 42H29M24 1V2M3 20H4M44 20H45",
  "M8 21A5 6 0 1 1 7.900 21ZM17 21 21 33 25 21M29 27H38Q38 21 33.500 21T29 27 34 33L37 32M43 33V21M43 26Q44 21 48 21M53 21V33M53 15V15.500M64 27A4.500 6 0 1 1 64 26.500M64 21V35Q63 40 57 38",
]];
const Y = [44, 246, 448];                       // the top of each open drawer
const FRAME = "M34 14H350Q360 14 360 24V640H24V24Q24 14 34 14ZM42 640V654H70V640M314 640V654H342V640";
const HOLES = Y.map(y => `M46 ${y}H338V${y + 90}H46Z`).join("");
const FRONTS = Y.map(y => `M20 ${y + 84}H364Q372 ${y + 84} 372 ${y + 92}V${y + 176}Q372 ${y + 184} 364 ${y + 184}H20Q12 ${y + 184} 12 ${y + 176}V${y + 92}Q12 ${y + 84} 20 ${y + 84}Z`).join("");
const GRIPS = Y.map(y => `M150 ${y + 134}H234`).join("");
// The folders: a raised tab for each logo, a row behind each front.
const TABS = LOGOS.map((row, i) => row.map((_, n) => {
  const w = 272 / row.length, x = 56 + n * w, y = Y[i] + 14;
  return `M${x} ${y + 70}V${y + 8}Q${x} ${y} ${x + 8} ${y}H${x + w - 14}Q${x + w - 6} ${y} ${x + w - 6} ${y + 8}V${y + 70}`;
}).join(""));
const spot = (i, n) => { const w = 272 / LOGOS[i].length; return [56 + n * w + (w - 6) / 2, Y[i] + 47]; };
const SAND = "#F4E2D0", INK = K.under, SOFT = "#6A5537", WAIT = 180000, KEEP = 60;
const logo = n => LOGOS[Math.min(2, Math.floor(n / 3))][n < 9 ? n % 3 : 3];
const line = width => ({ style: Stroke({ width: Math.round(Math.max(0.7, width) * 10) / 10, cap: StrokeCap.Round, join: StrokeJoin.Round }) });

const cabinet = (w, h) => Canvas(M.size(w, h), { viewport: VIEW }, d => {
  const k = w / VIEW[0], both = (path, wide, color, thin) => { d.drawPath({ path, color: K.under, ...line(wide * k) }); d.drawPath({ path, color, ...line(thin * k) }); };
  d.drawPath({ path: Path(HOLES), color: Color(K.under).copy({ alpha: 0.28 }) });
  d.drawPath({ path: Path(HOLES), color: K.under, ...line(5 * k) });
  for (const row of TABS) {
    d.drawPath({ path: Path(row), color: Color(K.rim).copy({ alpha: 0.62 }) });
    d.drawPath({ path: Path(row), color: K.under, ...line(4 * k) });
  }
  LOGOS.forEach((row, i) => row.forEach((path, n) => {
    const [x, y] = spot(i, n), word = i === 2 && n === 3, s = word ? 0.78 : row.length === 4 ? 0.98 : 1.05;
    d.translate(x - (word ? 36 : 24) * s, y - 24 * s, () => d.scale(s, s, Offset(0, 0), () => d.drawPath({ path: Path(path), color: K.under, ...line(4 * k) })));
  }));
  both(Path(FRAME), 22, K.rim, 14);
  d.drawPath({ path: Path(FRONTS), color: Color(K.rim).copy({ alpha: 0.22 }) });
  both(Path(FRONTS), 20, K.rim, 13);
  both(Path(GRIPS), 20, K.bar, 12);
});
const picture = (n, size) => Canvas(M.size(n === 9 ? size * 1.5 : size, size), { viewport: [n === 9 ? 72 : 48, 48] }, d => d.drawPath({ path: Path(logo(n)), color: INK, ...line(size / 13) }));
const say = (text, size, color = INK, m = M, more) => Text(text, m, { fontSize: size, color, fontWeight: FontWeight.SemiBold, letterSpacing: 0, maxLines: 1, overflow: TextOverflow.Ellipsis, ...more });
const middle = { verticalAlignment: Alignment.CenterVertically };

// Reading what was pasted or shared: every web address in it, cleaned of tracking.
const JUNK = /^(utm_[^=]*|fbclid|gclid|igsh|igshid|trk|rcm|si)(=|$)/i;
const read = text => [...new Set(text.replace(/([^\s/=])(?=https?:\/\/)/gi, "$1 ").split(/\s+/).filter(w => /^https?:\/\/[^\s/]+\.[a-z]{2,}/i.test(w)).map(w => {
  const [, base, query, hash] = w.replace(/[)\].,;:!?'"]+$/, "").replace(/^http:/i, "https:").match(/^([^?#]*)(\?[^#]*)?(#.*)?$/);
  const rest = (query ?? "").slice(1).split("&").filter(p => p && !JUNK.test(p)).join("&");
  return (base + (rest ? "?" + rest : "") + (hash ?? "")).replace(/\|/g, "%7C");
}))];
const site = url => url.slice(8).split(/[/?#]/)[0].replace(/^(www|m)\./, "");
const KNOWN = [[/^instagram\.com\/([^/]+\/)?reels?\//, "Instagram reel"], [/^instagram\.com\/stories\//, "Instagram verhaal"], [/^instagram\.com\/([^/]+\/)?p\//, "Instagram bericht"], [/^(youtu\.be\/|youtube\.com\/(watch|shorts))/, "YouTube video"], [/^lnkd\.in\/|^linkedin\.com\/(posts|feed)/, "LinkedIn bericht"], [/tiktok\.com\//, "TikTok video"], [/^open\.spotify\.com\//, "Spotify"]];
const plain = url => KNOWN.find(([test]) => test.test(url.slice(8).replace(/^(www|m)\./, "")))?.[1] ?? site(url);
const title = url => {
  const part = url.slice(8).split(/[?#]/)[0].split("/").slice(1).map(p => p.replace(/-(activity|share|ugcPost)-.*$/, "").replace(/^[^_]+_(?=.*-)/, "").replace(/\.html?$/, "")).filter(p => (p.match(/-/g) ?? []).length > 1 && /[a-z]{3}/i.test(p)).sort((a, b) => b.length - a.length)[0];
  if (!part) return plain(url);
  const words = part.replace(/~.*$/, "").replace(/[-_]+/g, " ").replace(/^\d+ | \d{4,}$/g, "").trim();
  return words ? words[0].toUpperCase() + words.slice(1, 90) : plain(url);
};
const short = (text, n) => { let out = ""; for (const w of text.split(" ")) { if (out && (out + " " + w).length > n) break; out += (out ? " " : "") + w; } return out.length < text.length ? out.replace(/( (in|de|het|een|van|op|the|a|of|and|en|to|voor|met|over|for|with|is))+$/i, "") : out; };   // whole words, no dots
// The cabinet closes by itself: soon after a look, much later while the person is still collecting links.
const touch = (ctx, view) => { ctx.state.view = view; ctx.state.until = ctx.now + (ctx.state.queue.length ? 2 * 3600e3 : 30e3); };
const send = async (ctx, few) => {
  await Promise.all(ctx.state.items.filter(i => !i.sent).slice(0, few).map(async one => {
    try {
      const r = await fetch("https://docs.google.com/forms/d/e/" + FORM.id + "/formResponse", { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: FORM.field + "=" + encodeURIComponent([DRAWERS[one.d], one.url, one.id, ...(one.g ? [one.g] : [])].join(" | ")) });
      one.sent = r.ok;
    } catch (e) { one.sent = false; }   // it waits here, and goes along with the next tap
  }));
  ctx.state.items = ctx.state.items.filter(i => !i.sent);
};

widget = {
  initialState: { view: "kast", until: 0, queue: [], items: [], next: 0, group: "" },
  timeline: ctx => ctx.state.view !== "kast" && ctx.state.until > ctx.now ? [{ at: ctx.state.until, state: { view: "kast" } }] : [],
  actions: {
    async show(ctx, a) {
      touch(ctx, a.view === "menu" && ctx.state.queue.length ? "meer" : a.view);
      await send(ctx, 8);
    },
    // Links to collect, or, from the button Groeperen, the name that ties them together.
    add(ctx, a) {
      const found = read(a.text), s = ctx.state, name = a.text.replace(/[|\s]+/g, " ").trim().slice(0, 60);
      if (!found.length && a.group && name && s.queue.length > 1) { s.group = name; return touch(ctx, "kies"); }
      if (!found.length) throw new Error("Geen link gevonden");
      if (s.queue.length + found.length > 30) throw new Error("Vol");
      s.queue = [...s.queue, ...found.filter(u => !s.queue.includes(u))];
      touch(ctx, "meer");
    },
    async file(ctx, a) {
      const s = ctx.state, many = s.group ? s.queue.length : 1, now = s.queue.slice(0, many);
      if (!now.length) return touch(ctx, "kast");
      for (const url of now) {
        s.next = (s.next + 1) % 1296;
        s.items = [...s.items, { id: "w" + ctx.now.toString(36) + s.next.toString(36).padStart(2, "0"), url, d: a.d, g: s.group, sent: false }];
      }
      s.queue = s.queue.slice(many);
      s.group = "";
      touch(ctx, s.queue.length ? "kies" : "kast");
      await send(ctx, 8);
    },
    skip(ctx, a) {
      const s = ctx.state;
      if (s.group) s.group = "";
      else s.queue = a?.last ? s.queue.slice(0, -1) : s.queue.slice(1);
      touch(ctx, s.queue.length ? (a?.last || s.view !== "kies" ? "meer" : "kies") : "menu");
    },
    async retry(ctx) { touch(ctx, "open"); await send(ctx, 8); },
  },
  render(ctx) {
    const s = ctx.state, W = ctx.width, H = ctx.height, big = ctx.fontScale, small = ctx.size === "small", side = ctx.size === "wide" || ctx.size === "large";
    const view = ctx.now >= s.until ? "kast" : s.view, n = s.queue.length, waiting = s.items.filter(i => !i.sent).length;
    const room = small ? [W, H] : side ? [W * 0.42, H] : [W, H * 0.45], cw = Math.floor(Math.min(room[0] - 20, (room[1] - 18) * SHARE)), kast = cabinet(cw, Math.floor(cw / SHARE));
    const fits = Math.abs(W / H - 498 / 720) < 0.03, PH = side || small ? H : H * 0.55;
    const plate = (m, label, size, onClick, fill) => Box(m.clip(RoundedCornerShape(16)).background(fill).border(1.5, INK, RoundedCornerShape(16)).clickable(onClick).padding({ horizontal: 6 }), { contentAlignment: Alignment.Center }, say(label, size));
    const round = (m, name, says, onClick) => Box(m.clip(CircleShape).background(SAND).clickable(onClick), { contentAlignment: Alignment.Center }, Icon(name, M.size(18), { tint: INK, bold: true, contentDescription: says }));
    const pill = (text, extra) => Row(M.weight(1).background(SAND, RoundedCornerShape(10)).padding({ horizontal: 10, vertical: 6 }), middle, say(text, 13, INK, M.weight(1)), extra ? say(extra, 13) : null);
    const wide = M.weight(1).fillMaxWidth(), high = M.weight(1).fillMaxHeight(), space = { horizontalArrangement: Arrangement.spacedBy(8) };
    // After a paste the same places hold: another link, go on, and tie several together under one name.
    const menu = () => {
      const got = n > 0 && view === "meer", last = PH >= 150, away = round(M.size(36), "x", "Laatste link weg", action("skip", { last: true }));
      const on = m => plate(m, W < 150 || !last ? "Verder" : "Verder met " + n, 15, action("show", { view: "kies" }), K.bar);
      return Column(M.fillMaxSize().padding(last ? 12 : 8), { verticalArrangement: Arrangement.spacedBy(last ? 8 : 6) },
        plate(M.weight(last ? 1.4 : 1).fillMaxWidth(), got ? "Nog een link" : "Plak", got ? 15 : PH < 130 ? 20 : 28, action("add"), got ? SAND : K.bar),
        !got ? plate(wide, "Aan de slag", 15, action("show", { view: "open" }), SAND) : last ? on(wide) : Row(wide, space, on(high), away),
        !last ? null : got ? Row(M.fillMaxWidth().height(36), space, n > 1 ? plate(high, (side ? W * 0.58 : W) < 160 ? "Groep" : "Groeperen", 15, action("add", { group: true }), SAND) : Spacer(high), away)
          : small ? plate(M.height(36).fillMaxWidth(), "Sluit", 15, action("show", { view: "kast" }), SAND) : Spacer(M.height(36)));
    };
    // The keypad: with links in hand a key files them, else it opens the tab of that drawer.
    const pad = () => {
      const filing = n > 0, url = s.queue[0] ?? "", cols = H >= 160 && W < 250 ? 3 : 5, lines = cols === 3 ? 4 : 2, flat = H < (cols === 3 ? 190 : 130), gap = flat ? 4 : 6;
      const key = d => Box(high.clip(RoundedCornerShape(12)).background(SAND).border(1.5, INK, RoundedCornerShape(12)).clickable(filing ? action("file", { d }) : openUrl(tab(d))).semantics({ contentDescription: DRAWERS[d] }), { contentAlignment: Alignment.Center }, picture(d, Math.floor(Math.min(40, (H - (flat ? 28 : 74)) / lines - 10, (W - 44) / cols / (d === 9 ? 1.7 : 1.2)))));
      const back = filing ? round(M.size(32), "x", s.group ? "Groep opheffen" : "Weg, " + site(url), action("skip")) : round(M.size(32), "caretLeft", "Terug", action("skip"));
      const again = !filing && waiting ? round(M.size(32), "arrowClockwise", "Verstuur " + waiting + " wachtende links", action("retry")) : null, corner = c => Box(high, { contentAlignment: Alignment.Center }, c);
      const count = filing && n > 1 ? (s.group ? " " + n : " +" + (n - 1)) : null, fit = (W - (cols === 5 ? 100 : 40) - (count ? 24 : 0)) / 7.6 / big;
      const grid = cols === 3 ? [[0, 1, 2], [3, 4, 5], [6, 7, 8]].map(r => r.map(key)).concat([[corner(back), key(9), corner(again)]]) : [[0, 1, 2, 3, 4].map(key), [5, 6, 7, 8, 9].map(key)];
      return Column(M.fillMaxSize().padding(flat ? 8 : 10), { verticalArrangement: Arrangement.spacedBy(gap) },
        flat ? null : Row(M.fillMaxWidth().height(32), { ...middle, ...space }, pill(filing ? short(s.group || title(url), fit) : "Welke la?", count), cols === 5 ? again : null, cols === 5 ? back : null),
        ...grid.map(r => Row(wide, { horizontalArrangement: Arrangement.spacedBy(gap) }, ...r)));
    };
    const note = n ? n + (n > 1 ? " links" : " link") : waiting ? waiting + " wacht" : null;
    const door = m => Box(m.clickable(action("show", { view: "menu" })).semantics({ contentDescription: "Archiefkast openen" }), { contentAlignment: Alignment.Center }, kast,
      note ? Box(M.align(Alignment.BottomCenter).padding({ bottom: 10 }).background(SAND, CircleShape).padding({ horizontal: 10, vertical: 4 }), say(note, 13)) : null);
    const body = (n && view === "kies") || (!n && view === "open") ? pad()
      : small ? (view === "kast" ? door(M.fillMaxSize()) : menu())
      : side ? Row(M.fillMaxSize(), door(M.width(room[0]).fillMaxHeight()), Box(M.weight(1).fillMaxHeight(), menu())) : Column(M.fillMaxSize(), door(M.fillMaxWidth().height(room[1])), Box(wide, menu()));
    return Surface({ color: "#3F5A22", contentColor: INK }, Box(M.fillMaxSize(), Image(PHOTO, M.matchParentSize(), { contentScale: fits ? ContentScale.FillBounds : ContentScale.Crop }), body));
  },
};
