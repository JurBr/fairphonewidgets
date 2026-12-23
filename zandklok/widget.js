const M = Modifier;
const K = { rim: "#E9CDB4", bar: "#F0CF8C", under: "#3A2A12", hand: "#F3D595" };
// The clock from the photo, traced in the photo's own pixels. The middle of its hands is at 607, 830.
const BODY = "M575 300C680 300 748 392 813 492C885 605 972 765 972 893C972 1068 845 1153 730 1206C635 1250 548 1298 466 1298C380 1298 328 1165 328 970C328 805 353 625 397 500C432 392 488 300 575 300Z";
const BARS = "M606 322L607 550M796 495L766 545M893 656L836 689M950 822L811 824M930 1008L875 974M803 1153L772 1102M610 1240L612 1023M390 1215L419 1161M346 980L403 944M356 826L494 825M374 694L433 726M421 508L454 560";
const VIEW = [676, 1030], SHARE = VIEW[0] / VIEW[1], OFF = [312, 284];
// The person's own wallpaper behind the clock: a public photo, 1116 x 1230 pixels of their screen.
const PHOTO = "https://raw.githubusercontent.com/JurBr/fairphonewidgets/main/zandklok/bos_achter_klok.jpg";
// Where the widget lies on that photo, in its pixels, from the top left place on their Home screen.
const PLACE = { x: 42, y: 57, w: 498, h: 720 }, PX = [1116, 1230], DENSITY = 3;

const wood = (W, H) => {
  // In the size of the screenshot the photo fits to the pixel. In another size it keeps the scale of the screen, or grows to fill.
  const same = Math.abs(W / H - PLACE.w / PLACE.h) < 0.03 && W < 250;
  const scale = same ? W / PLACE.w : Math.max(1 / DENSITY, W / PX[0], H / PX[1]);
  const w = PX[0] * scale, h = PX[1] * scale;
  const x = Math.max(W - w, -PLACE.x * scale), y = Math.max(H - h, -PLACE.y * scale);
  // What is larger than its room is laid out from the middle: move it back to the top left first.
  return Image(PHOTO, M.absoluteOffset(x + (w - W) / 2, y + (h - H) / 2).requiredSize(w, h), { contentScale: ContentScale.FillBounds });
};

const clock = (ctx, box) => {
  const { w, h } = box, k = w / VIEW[0], t = new Date(ctx.now), min = t.getMinutes(), hour = t.getHours() % 12;
  const says = new Intl.DateTimeFormat(ctx.locale, { hour: "numeric", minute: "2-digit", timeZone: ctx.timeZone }).format(t);
  const line = width => ({ style: Stroke({ width: Math.round(Math.max(1, width * k) * 10) / 10, cap: StrokeCap.Round, join: StrokeJoin.Round }) });
  const hand = (d, turn, length, wide) => {   // a gold hand with a thin dark edge
    const end = r => Offset(Math.round(607 + Math.sin(turn * Math.PI / 180) * r), Math.round(830 - Math.cos(turn * Math.PI / 180) * r));
    for (const [color, more] of [[K.under, 5], [K.hand, 0]]) d.drawLine({ color, start: end(-42 - more), end: end(length + more), strokeWidth: Math.round((wide + 2 * more) * k * 10) / 10 });
  };
  return Canvas(M.absoluteOffset(box.x, box.y).size(w, h).semantics({ contentDescription: says }), { viewport: VIEW }, d =>
    d.translate(-OFF[0], -OFF[1], () => {
      const body = Path(BODY);
      d.drawPath({ path: body, color: K.under, ...line(30) });
      d.drawPath({ path: body, color: K.rim, ...line(21) });
      for (const [color, width] of [[K.under, 22], [K.bar, 13]]) d.drawPath({ path: Path(BARS), color, ...line(width) });
      hand(d, hour * 30 + min / 2, 165, 26);
      hand(d, min * 6, 245, 22);
      d.drawCircle({ color: K.under, radius: 9, center: Offset(607, 830) });
    }));
};

// The clock alone, on the photo of the wood that lies behind the widget.
widget = {
  initialState: {},
  refreshMinutes: 15,
  timeline(ctx) {
    const next = Math.floor(ctx.now / 60000) * 60000 + 60000;
    return Array.from({ length: 60 }, (_, i) => ({ at: next + i * 60000, state: {} }));
  },
  render(ctx) {
    const W = ctx.width, H = ctx.height, w = Math.floor(Math.min(W - 16, (H - 16) * SHARE)), h = Math.floor(w / SHARE);
    const box = { w, h, x: Math.round((W - w) / 2), y: Math.round((H - h) / 2) };
    return Surface({ color: "#3F5A22" }, CompositionLocalProvider(LocalLayoutDirection.provides(LayoutDirection.Ltr), Box(M.fillMaxSize().clip(RectangleShape), { contentAlignment: Alignment.TopStart }, wood(W, H), clock(ctx, box))));
  },
};
