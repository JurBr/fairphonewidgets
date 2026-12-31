// Vier kleine zandklokken voor de goede voornemens van 2027, op de eigen achtergrond.
// Gouden wijzer: hoe ver je bent. Witte wijzer: waar je vandaag zou moeten zijn. Een rondje is het hele doel.
// Bij werk is de grote gouden wijzer het gemiddelde cijfer en de kleine witte het streefcijfer, op een schaal van 5 tot 10, zodat kleine verschillen te zien zijn.
const M = Modifier, YEAR = 2027, LIMIT = 180;          // een vergeten muziektimer stopt vanzelf na 180 minuten
const K = { rim: "#E9CDB4", bar: "#F0CF8C", under: "#3A2A12", grip: "#F3D595" };
const WORK_GOAL = null;                                // het streefcijfer voor werk, 1 tot 10
const PLATE = RoundedCornerShape(8);
const GOALS = [
  { key: "km", name: "Fietsen", unit: "km", goal: 2027, icon: "M11 22A8.500 8.500 0 1 1 10.900 22ZM37 22A8.500 8.500 0 1 1 36.900 22ZM11 30.500 18 16H32L37 30.500M18 16 24 30.500 32 16M11 30.500H24M15 12H21M18 16 17 12M32 16 30.500 10H35" },
  { key: "min", name: "Muziek", unit: "min", goal: 20270, icon: "M18 36V11L39 6V32M18 18 39 13M18 36A5.500 4.500 0 1 1 17.900 34ZM39 32A5.500 4.500 0 1 1 38.900 30Z" },
  { key: "app", name: "App", unit: "keer", goal: 2027, icon: "M24 5A19 19 0 1 1 23.900 5ZM24 16 32 22 29 31H19L16 22ZM24 16V6M32 22 42 19M29 31 35 39M19 31 13 39M16 22 6 19" },
  { key: "work", name: "Werk", unit: "", goal: 10, icon: "M6 16H42V39H6ZM17 16V9H31V16M6 26H42M24 23V29" },
];
const STOP = "M15 15H33V33H15Z";
// The clock from the photo, as in the Zandklok widget, moved so that 0, 0 is its middle.
const BODY = "M-15 -99C6 -99 19.500 -81 32.300 -61C46.500 -38.600 63.800 -7 63.800 18.400C63.800 53 38.600 69.900 15.800 80.400C-3 89.100 -20.200 98.600 -36.400 98.600C-53.500 98.600 -63.800 72.300 -63.800 33.700C-63.800 1 -58.800 -34.700 -50.100 -59.400C-43.200 -80.800 -32.100 -99 -15 -99Z";
const PIN = [-6, 6], round = n => Math.round(n * 10) / 10;
const at = (share, r) => [round(PIN[0] + r * Math.sin(share * 2 * Math.PI)), round(PIN[1] - r * Math.cos(share * 2 * Math.PI))];
const TICKS = Array.from({ length: 12 }, (_, i) => `M${at(i / 12, 46).join(" ")}L${at(i / 12, 56).join(" ")}`).join("");
// The piece of wallpaper around this widget: trees only. The widget lies on it at PLACE, in pixels of a 1116 x 2484 screen.
const PHOTO = "https://raw.githubusercontent.com/JurBr/fairphonewidgets/main/voornemens/bos_achter_voornemens.jpg";
const PLACE = { x: 42, y: 67, w: 1032, h: 335 }, PX = [1116, 470];

const wood = (W, H) => {
  const same = Math.abs(W / H - PLACE.w / PLACE.h) < 0.25, scale = same ? W / PLACE.w : Math.max(W / PX[0], H / PX[1]);
  const w = PX[0] * scale, h = PX[1] * scale, x = same ? -PLACE.x * scale : (W - w) / 2, y = same ? -PLACE.y * scale : (H - h) / 2;
  return Image(PHOTO, M.absoluteOffset(x + (w - W) / 2, y + (h - H) / 2).requiredSize(w, h), { contentScale: ContentScale.FillBounds });
};
// The share of the year that is done at the end of today.
const pace = now => { const t = new Date(now); return Math.min(1, Math.max(0, (Date.UTC(t.getFullYear(), t.getMonth(), t.getDate()) - Date.UTC(YEAR, 0, 1)) / 864e5 + 1) / 365); };
const mark = n => Math.min(1, Math.max(0, (n - 5) / 5));     // een cijfer op de schaal van 5 tot 10
const running = (s, now) => s.start != null && now - s.start < LIMIT * 60e3;
const played = (s, now) => s.start == null ? 0 : Math.min(LIMIT, Math.max(0, Math.round((now - s.start) / 60e3)));
const amount = (s, i, now) => i === 1 ? s.min + played(s, now) : s[GOALS[i].key];
const show = (n, digits = 0) => new Intl.NumberFormat("nl-NL", { maximumFractionDigits: digits }).format(n);

// "7,5" komt erbij, "-30" gaat eraf, "=812" wordt het nieuwe totaal, "1u30" is anderhalf uur.
const read = (text, i) => {
  const t = text.toLowerCase().replace(/\s+/g, "").replace(/[\u2212\u2013]/g, "-"), clock = i === 1 && t.match(/^([=+-]?)(\d{1,3})(?:u|uur|:)(\d{0,2})(?:m|min)?$/);
  if (clock) return { sign: clock[1], n: Number(clock[2]) * 60 + Number(clock[3] || 0) };
  const m = t.match(/^([=+-]?)(\d{1,3}(?:\.\d{3})+|\d{1,6})(?:[.,](\d{1,2}))?(km|min|minuten|keer|x)?$/);
  if (!m) throw new Error("Typ een getal");
  return { sign: m[1], n: Number(m[2].replace(/\./g, "") + "." + (m[3] || 0)) };
};

const dial = (i, share, white, live, size) => Canvas(M.size(size, size), { viewport: [220, 220] }, d => {
  const k = size / 220, line = w => ({ style: Stroke({ width: Math.round(Math.max(0.6, w * k) * 100) / 100, cap: StrokeCap.Round, join: StrokeJoin.Round }) });
  const both = (path, wide, color, thin) => { d.drawPath({ path, color: K.under, ...line(wide) }); d.drawPath({ path, color, ...line(thin) }); };
  const hand = (part, r) => Path(`M${PIN.join(" ")}L${at(part, r).join(" ")}`);
  d.translate(110, 110, () => {
    const body = Path(BODY);
    d.drawPath({ path: body, color: Color(K.under).copy({ alpha: 0.42 }) });
    both(Path(TICKS), 9, K.grip, 5);
    const aim = r => white != null && both(hand(white, r), 15, "#FFFFFF", 8), gold = r => share != null && both(hand(Math.min(1, share), r), 21, K.bar, 13);
    if (i === 3) { gold(54); aim(34); } else { aim(57); gold(42); }
    d.drawCircle({ color: K.under, radius: 6, center: Offset(PIN[0], PIN[1]) });
    both(body, 22, K.rim, 14);
    d.drawCircle({ color: K.under, radius: 37, center: Offset(70, -70) });
    d.drawCircle({ color: live ? K.bar : K.rim, radius: 33, center: Offset(70, -70) });
    d.translate(46, -94, () => d.drawPath({ path: Path(live ? STOP : GOALS[i].icon), color: K.under, ...line(3.6) }));
  });
});

const goal = (ctx, i, w, h) => {
  const s = ctx.state, g = GOALS[i], now = ctx.now, work = i === 3, live = i === 1 && running(s, now), value = amount(s, i, now), day = pace(now);
  const white = work ? (WORK_GOAL == null ? null : mark(WORK_GOAL)) : day, empty = value == null, done = !work && value >= g.goal;
  const lines = h < 128 || w < 76 ? 1 : h < 170 ? 2 : w < 120 ? 3 : 4, plate = [0, 22, 38, 56, 76][lines], foot = Math.max(32, plate + 4), size = Math.floor(Math.min(w, h - foot));
  const text = empty ? g.name : show(value, work ? 2 : i === 0 && value < 100 ? 1 : 0) + (g.unit && w >= 80 ? " " + g.unit : "");
  const gap = work ? 0 : Math.round(value - g.goal * day);
  const status = work ? (empty ? "nog leeg" : WORK_GOAL == null ? "gemiddeld" : "doel " + show(WORK_GOAL, 1)) : done ? "Gehaald!" : day === 0 ? "van " + show(g.goal) : Math.abs(gap) < 1 ? "Op schema" : w < 100 ? (gap > 0 ? "+" : "\u2212") + show(Math.abs(gap)) : show(Math.abs(gap)) + (gap > 0 ? " voor" : " achter");
  // Wat er per week nog nodig is om het doel te halen.
  const weeks = Math.max(1, (1 - day) * 365 / 7), need = work ? "schaal 5 tot 10" : done ? "doel " + show(g.goal) : "nog " + show(Math.ceil((g.goal - value) / weeks)) + " per week";
  const say = (words, weight, px = 12) => Text(words, { fontSize: px, lineHeight: px + 3, color: K.under, fontWeight: weight, letterSpacing: 0, maxLines: 1, textAlign: TextAlign.Center, fontFeatureSettings: "tnum" });
  const main = live ? Chronometer({ base: s.start, fontSize: 12, color: K.under, fontWeight: FontWeight.Bold }) : say(text, empty || (work && ctx.size === "small") ? FontWeight.Normal : FontWeight.Bold, lines === 4 ? 17 : w >= 80 ? 12 : 13);
  const box = Column(M.height(plate).widthIn({ min: Math.min(w, 44), max: w }).background(live || done ? K.bar : K.rim, PLATE).border(1.3, K.under, PLATE).padding({ horizontal: w < 76 ? 5 : 8 }),
    { verticalArrangement: Arrangement.Center, horizontalAlignment: Alignment.CenterHorizontally }, lines > 2 && !empty ? say(g.name, FontWeight.SemiBold) : null, main, lines > 1 ? say(live ? "bezig" : status, FontWeight.Medium, 11) : null, lines === 4 ? say(need, FontWeight.Medium, 11) : null);
  const says = `${g.name}, ${empty ? "zonder cijfer" : `${text}, ${status}`}`, centre = { contentAlignment: Alignment.Center };
  const typed = action("typ", { i }), face = dial(i, empty ? null : work ? mark(value) : value / g.goal, white, live, size);
  // Fietsen en werk: overal tikken is typen. Muziek en app: de klok telt, het bordje eronder verbetert.
  if (i === 0 || work) return Column(M.size(w, size + foot).clickable(typed).semantics({ contentDescription: says + ", invoeren" }), { horizontalAlignment: Alignment.CenterHorizontally }, face, Box(M.size(w, foot), centre, box));
  const tap = i === 1 ? (live ? "Stop de muziektimer, die loopt" : "Start de muziektimer, nu " + text) : "Eén download erbij, nu " + text;
  return Column(M.size(w, size + foot), { horizontalAlignment: Alignment.CenterHorizontally },
    Box(M.size(w, size).clickable(action("tik", { i, on: live })).semantics({ contentDescription: tap }), centre, face),
    Box(M.size(w, foot).clickable(typed).semantics({ contentDescription: says + ", verbeteren" }), centre, box));
};

widget = {
  initialState: { km: 0, min: 0, app: 0, work: null, start: null },
  refreshMinutes: 360,
  timeline(ctx) {
    const s = ctx.state, t = new Date(ctx.now), out = [];
    for (let n = 1; n <= 4; n++) out.push({ at: new Date(t.getFullYear(), t.getMonth(), t.getDate() + n).getTime(), state: {} });
    if (running(s, ctx.now)) for (let m = 15; m <= LIMIT; m += 15) if (s.start + m * 60e3 > ctx.now) out.push({ at: s.start + m * 60e3, state: {} });
    return out.sort((a, b) => a.at - b.at);
  },
  actions: {
    tik(ctx, a) {
      const s = ctx.state;
      if (a.i === 2) { s.app += 1; return; }
      s.min += played(s, ctx.now);                     // ook een timer die vanzelf stopte telt nu mee
      s.start = a.on ? null : ctx.now;
    },
    typ(ctx, a) {
      const s = ctx.state, i = a.i ?? 0, g = GOALS[i], { sign, n } = read(a.text, i);
      if (i === 3) { if (n < 1 || n > 10 || sign === "-") throw new Error("Typ een cijfer van 1 tot 10"); s.work = n; return; }
      const next = sign === "=" ? n : s[g.key] + (sign === "-" ? -n : n);
      s[g.key] = Math.min(999999, Math.max(0, i === 0 ? round(next) : Math.round(next)));
    },
  },
  render(ctx) {
    const W = ctx.width, H = ctx.height, cols = W >= 250 && H < 280 ? 4 : H / W > 2.6 ? 1 : 2, rows = 4 / cols, pad = W >= 250 && H >= 280 ? 14 : H < 160 ? 8 : 12;
    const w = Math.floor((W - 2 * pad) / cols), h = Math.floor((H - 2 * pad) / rows), cell = { contentAlignment: Alignment.Center };
    const grid = Column(M.fillMaxSize().padding(pad), Array.from({ length: rows }, (_, r) => Row(M.weight(1).fillMaxWidth(), Array.from({ length: cols }, (_, c) => Box(M.weight(1).fillMaxHeight(), cell, goal(ctx, r * cols + c, w, h))))));
    return Surface({ color: "#3F5A22", contentColor: K.under }, CompositionLocalProvider(LocalLayoutDirection.provides(LayoutDirection.Ltr), Box(M.fillMaxSize().clip(RectangleShape), { contentAlignment: Alignment.TopStart }, wood(W, H), grid)));
  },
};
