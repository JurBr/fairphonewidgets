// Vier kleine zandklokken voor de goede voornemens van 2027, op de eigen achtergrond.
// Gouden wijzer: hoe ver je bent. Witte wijzer: waar je vandaag zou moeten zijn. Een rondje is het hele doel.
// Bij werk is de grote gouden wijzer het gemiddelde cijfer en de kleine witte het streefcijfer, op een schaal van 5 tot 10, zodat kleine verschillen te zien zijn.
const M = Modifier, YEAR = 2027, LIMIT = 180;          // een vergeten muziektimer stopt vanzelf na 180 minuten
const K = { rim: "#E9CDB4", bar: "#F0CF8C", under: "#3A2A12", grip: "#F3D595" };
const WORK_GOAL = 8;                                   // het streefcijfer voor werk, 1 tot 10
const PLATE = RoundedCornerShape(8);
const GOALS = [
  { key: "km", name: "Fietsen", unit: "km", goal: 2027, icon: "M11 22A8.500 8.500 0 1 1 10.900 22ZM37 22A8.500 8.500 0 1 1 36.900 22ZM11 30.500 18 16H32L37 30.500M18 16 24 30.500 32 16M11 30.500H24M15 12H21M18 16 17 12M32 16 30.500 10H35" },
  { key: "min", name: "Muziek", unit: "min", goal: 20270, icon: "M18 36V11L39 6V32M18 18 39 13M18 36A5.500 4.500 0 1 1 17.900 34ZM39 32A5.500 4.500 0 1 1 38.900 30Z" },
  { key: "app", name: "App", unit: "keer", goal: 2027, icon: "M19.5 11.5A17 17 0 1 1 19.4 11.5ZM19.5 22.5L19.5 17.5M25.2 26.6L30.0 25.1M23.0 33.4L26.0 37.4M16.0 33.4L13.0 37.4M13.8 26.6L9.0 25.1",
    patch: "M19.5 22.5L25.2 26.6L23.0 33.4L16.0 33.4L13.8 26.6ZM13.2 12.7L19.5 17.5L25.8 12.7A17 17 0 0 0 13.2 12.7ZM32.6 17.6L30.0 25.1L36.5 29.6A17 17 0 0 0 32.6 17.6ZM33.9 37.6L26.0 37.4L23.7 45.0A17 17 0 0 0 33.9 37.6ZM15.3 45.0L13.0 37.4L5.1 37.6A17 17 0 0 0 15.3 45.0ZM2.5 29.6L9.0 25.1L6.4 17.6A17 17 0 0 0 2.5 29.6Z", dart: "M23.5 24.5 38 10", wing: "M35 13V6.500L41 0.500V7H47.500L41.500 13Z" },
  { key: "work", name: "Werk", unit: "", goal: 10, icon: "M6 16H42V39H6ZM17 16V9H31V16M6 26H42M24 23V29" },
];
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
    d.translate(46, -94, () => {
      const { icon, patch, dart, wing } = GOALS[i];
      d.drawPath({ path: Path(icon), color: K.under, ...line(dart ? 2.4 : 3.6) });
      if (!dart) return;
      d.drawPath({ path: Path(patch), color: K.under });                               // de dartpijl, met een randje zodat hij los komt van de bal
      d.drawPath({ path: Path(dart), color: live ? K.bar : K.rim, ...line(8.5) });
      d.drawPath({ path: Path(dart), color: K.under, ...line(4.5) });
      d.drawPath({ path: Path(wing), color: K.under });
    });
  });
});

// Alles wat er over een doel te zeggen valt. Dit staat pas in beeld na een tik op de klok.
const facts = (ctx, i, brief) => {
  const s = ctx.state, g = GOALS[i], now = ctx.now, work = i === 3, live = i === 1 && running(s, now), value = amount(s, i, now), day = pace(now), empty = value == null;
  const unit = work ? "" : " " + g.unit, done = !work && value >= g.goal, gap = work ? 0 : Math.round(value - g.goal * day), weeks = Math.max(1, (1 - day) * 365 / 7);
  return {
    g, work, live, empty, share: empty ? null : work ? mark(value) : value / g.goal, white: work ? mark(WORK_GOAL) : day,
    text: empty ? "Nog leeg" : show(value, work ? 2 : i === 0 && value < 100 ? 1 : 0) + unit,
    aim: work ? "doel " + show(WORK_GOAL, 1) : "van " + show(g.goal),
    status: work ? (empty ? "1x per week" : value >= WORK_GOAL ? "Gehaald!" : brief ? "\u2212" + show(WORK_GOAL - value, 2) : show(WORK_GOAL - value, 2) + " te gaan") : done ? "Gehaald!" : day === 0 ? (brief ? "vanaf 1/1" : "Start 1 januari") : Math.abs(gap) < 1 ? "Op schema" : brief ? (gap > 0 ? "+" : "\u2212") + show(Math.abs(gap)) : show(Math.abs(gap)) + (i < 2 ? unit : "") + (gap > 0 ? " voor" : " achter"),
    need: work || done ? null : "nog " + show(Math.ceil((g.goal - value) / weeks)) + " per week",
  };
};
const say = (words, size, weight, more) => Text(words, { fontSize: size, color: K.under, fontWeight: weight, letterSpacing: 0, maxLines: 1, fontFeatureSettings: "tnum", ...more });
const face = (ctx, i, size, tap, extra) => {
  const f = facts(ctx, i);
  return Box(M.size(size, size).clickable(tap).semantics({ contentDescription: extra ?? `${f.g.name}, ${f.text}, ${f.aim}, ${f.status}${f.live ? ", timer loopt" : ""}` }), dial(i, f.share, f.white, f.live, size));
};
const button = (m, tap, child, label) => Box((label ? m.semantics({ contentDescription: label }) : m).background(K.bar, RoundedCornerShape(12)).border(1.5, K.under, RoundedCornerShape(12)).clickable(tap), { contentAlignment: Alignment.Center }, child);
// Het bordje na een tik: hoe je ervoor staat, en de knoppen.
const plate = (ctx, i, w, h, side, shut) => {
  const room = w - (side ? 92 : 20), f = facts(ctx, i, room < 105), typed = action("typ", { i }), bold = FontWeight.Bold, soft = FontWeight.Medium, tight = h < 150;
  const count = i === 1 || i === 2, pencil = Icon("edit", M.size(18), { tint: K.under, contentDescription: f.g.name + " verbeteren" });
  const main = i === 1 ? [f.live ? "Stop" : "Start", action("tik", { i, on: f.live })] : i === 2 ? ["+1", action("tik", { i })] : ["Vul in", typed];
  const word = say(main[0], 15, bold);
  const lines = Column(side ? M.weight(1) : M.fillMaxWidth(), { verticalArrangement: Arrangement.spacedBy(2) },
    shut ? Row(M.fillMaxWidth().height(32), { verticalAlignment: Alignment.CenterVertically }, say(f.g.name, 13, soft), Spacer(M.weight(1)), Box(M.size(32).clickable(shut), { contentAlignment: Alignment.CenterEnd }, Icon("x", M.size(16), { tint: K.under, bold: true, contentDescription: "Terug naar de vier klokken" }))) : side && tight ? null : say(f.g.name, 13, soft), say(f.text, room < 90 ? 15 : tight ? 17 : 20, bold), shut && h < 160 ? null : say(f.aim, 13, soft),
    f.live ? Row({ horizontalArrangement: Arrangement.spacedBy(4) }, say("Loopt", 13, soft), Chronometer({ base: ctx.state.start, fontSize: 13, color: K.under, fontWeight: bold })) : say(f.status, 13, bold),
    f.need && room >= 120 && h >= (side ? 94 : 175) ? say(f.need, 13, soft) : null);
  const keys = side
    ? Column(M.width(64).fillMaxHeight(), { verticalArrangement: Arrangement.spacedBy(6) }, button(M.fillMaxWidth().weight(1), main[1], word), count ? button(M.fillMaxWidth().weight(1), typed, pencil) : null)
    : Row(M.fillMaxWidth().height(shut ? 36 : 40), { horizontalArrangement: Arrangement.spacedBy(6) }, button(M.weight(1).fillMaxHeight(), main[1], word), count ? button(M.weight(1).fillMaxHeight(), typed, pencil) : null);
  const box = M.size(w, h).background(K.rim, RoundedCornerShape(16)).border(1.5, K.under, RoundedCornerShape(16)).padding({ horizontal: 10, vertical: side && tight ? 4 : shut ? 6 : 8 });
  return side ? Row(box, { verticalAlignment: Alignment.CenterVertically, horizontalArrangement: Arrangement.spacedBy(8) }, lines, keys) : Column(box, lines, Spacer(M.weight(1)), keys);
};
const OPEN = 60e3, open = (s, i, now) => { s.view = i; s.until = now + OPEN; };   // na een minuut staan de vier klokken er weer

widget = {
  initialState: { km: 0, min: 0, app: 0, work: null, start: null, view: null, until: 0 },
  refreshMinutes: 360,
  timeline(ctx) {
    const s = ctx.state, t = new Date(ctx.now), out = s.view != null && s.until > ctx.now ? [{ at: s.until, state: { view: null } }] : [];
    for (let n = 1; n <= 4; n++) out.push({ at: new Date(t.getFullYear(), t.getMonth(), t.getDate() + n).getTime(), state: {} });
    if (running(s, ctx.now)) for (let m = 15; m <= LIMIT; m += 15) if (s.start + m * 60e3 > ctx.now) out.push({ at: s.start + m * 60e3, state: {} });
    return out.sort((a, b) => a.at - b.at);
  },
  actions: {
    kijk(ctx, a) { open(ctx.state, a.i, ctx.now); },
    dicht(ctx) { ctx.state.view = null; },
    tik(ctx, a) {
      const s = ctx.state;
      open(s, a.i, ctx.now);
      if (a.i === 2) { s.app += 1; return; }
      s.min += played(s, ctx.now);                     // ook een timer die vanzelf stopte telt nu mee
      s.start = a.on ? null : ctx.now;
    },
    typ(ctx, a) {
      const s = ctx.state, i = a.i ?? 0, g = GOALS[i], { sign, n } = read(a.text, i);
      if (i === 3) { if (n < 1 || n > 10 || sign === "-") throw new Error("Typ een cijfer van 1 tot 10"); s.work = n; open(s, i, ctx.now); return; }
      const next = sign === "=" ? n : s[g.key] + (sign === "-" ? -n : n);
      s[g.key] = Math.min(999999, Math.max(0, i === 0 ? round(next) : Math.round(next)));
      open(s, i, ctx.now);
    },
  },
  render(ctx) {
    const W = ctx.width, H = ctx.height, s = ctx.state, row = W >= 250 && H < 280, cols = row ? 4 : H / W > 2.6 ? 1 : 2, rows = 4 / cols, pad = 8, w = W - 2 * pad, h = H - 2 * pad, cell = { contentAlignment: Alignment.Center };
    const size = Math.floor(Math.min(w / cols, h / rows)), i = s.view != null && ctx.now < s.until ? s.view : null, shut = action("dicht");
    const each = () => Column(M.fillMaxSize().padding(pad), Array.from({ length: rows }, (_, r) => Row(M.weight(1).fillMaxWidth(), Array.from({ length: cols }, (_, c) => Box(M.weight(1).fillMaxHeight(), cell, face(ctx, r * cols + c, size, action("kijk", { i: r * cols + c })))))));
    const one = () => {
      const big = Math.floor(row ? Math.min(h, w * 0.36, w - 170) : H < 280 ? 0 : Math.min(w, h - 190)), clock = big ? face(ctx, i, big, shut, "Terug naar de vier klokken") : null;
      if (row) return Row(M.fillMaxSize().padding(pad), { verticalAlignment: Alignment.CenterVertically, horizontalArrangement: Arrangement.spacedBy(8) }, clock, plate(ctx, i, w - big - 8, Math.min(h, 130), true));
      return Column(M.fillMaxSize().padding(pad), { horizontalAlignment: Alignment.CenterHorizontally, verticalArrangement: Arrangement.SpaceBetween }, clock, plate(ctx, i, Math.min(w, 260), big ? 182 : h, false, big ? null : shut));
    };
    const grid = i == null ? each() : one();
    return Surface({ color: "#3F5A22", contentColor: K.under }, CompositionLocalProvider(LocalLayoutDirection.provides(LayoutDirection.Ltr), Box(M.fillMaxSize().clip(RectangleShape), { contentAlignment: Alignment.TopStart }, wood(W, H), grid)));
  },
};
