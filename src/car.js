export const colors = [
  ['#ff9571', '#ff373f', '#cd123e', '#670f42'],
  ['#98fbff', '#31cfff', '#3270d9', '#221358'],
  ['#fff6a2', '#ffd030', '#ea6724', '#913343'],
  ['#f3fdff', '#bec8e9', '#8d8fc4', '#3e4279'],
  ['#e998ff', '#bb50ff', '#7137be', '#352052'],
  ['#aaffea', '#10e1a8', '#149d99', '#155768'],
];
export function carImage(id) {
  const canvas = document.createElement('canvas');
  canvas.width = 880;
  canvas.height = 470;
  const c = canvas.getContext('2d');
  c.scale(2, 2);
  c.translate(220, 225);
  c.lineJoin = 'round';
  function path(d, fill, stroke = null, n = 2) {
    const p = new Path2D(d);
    if (fill) {
      c.fillStyle = fill;
      c.fill(p);
    }
    if (stroke) {
      c.strokeStyle = stroke;
      c.lineWidth = n;
      c.stroke(p);
    }
  }
  function rect(x, y, w, h, f) {
    c.fillStyle = f;
    c.fillRect(x, y, w, h);
  }
  function grad(y, Y, ...s) {
    const g = c.createLinearGradient(0, y, 0, Y);
    s.forEach((v, i) => g.addColorStop(i / (s.length - 1), v));
    return g;
  }
  const [shine, light, body, low] = colors[id],
    ink = '#100d25';
  c.fillStyle = '#09071caa';
  c.beginPath();
  c.ellipse(0, -9, 210, 14, 0, 0, Math.PI * 2);
  c.fill();
  for (let k of [-1, 1]) {
    c.save();
    c.scale(k, 1);
    path('M114 -110 L190 -117 Q199 -110 194 -18 Q195 -5 186 -3 H133 Q122 -5 124 -15 Z', ink);
    rect(179, -47, 10, 38, '#221832');
    path('M134 -135 L174 -145 L176 -159 L207 -158 Q216 -143 201 -138 L142 -126Z', light, ink, 4);
    path('M170 -145L207 -154L201 -139L152 -134Z', low);
    c.restore();
  }
  path(
    'M-188 -108 L-154 -135 L-109 -190 Q-99 -199 -69 -201 H69 Q99 -199 109 -190 L154 -135 L188 -108 Z',
    grad(-201, -107, shine, light, body),
    ink,
    4,
  );
  path(
    'M-135 -133L-99 -188Q0 -196 99 -188L135 -133Z',
    grad(-190, -130, '#633769', '#181b42', '#050d29'),
    ink,
    3,
  );
  path('M-103 -181L-98 -188Q-44 -194 58 -189L-77 -183L-109 -163Z', '#ffb897aa');
  for (let i = 0; i < 6; i++) {
    const w = 102 + i * 5;
    rect(-w, -174 + i * 8, w * 2, 5, ink);
    rect(-w, -174 + i * 8, w * 2, 1, '#66628f');
  }
  path(
    'M-203 -88L-191 -114L-145 -137H145L191 -114L203 -88L197 -32Q185 -19 110 -24L98 -30H-98L-110 -24Q-185 -19 -197 -32Z',
    grad(-135, -28, light, body, low),
    ink,
    4,
  );
  path('M-191 -112L-145 -137H145L191 -112L174 -106H-174Z', grad(-137, -107, shine, light, body));
  path('M-194 -97L-185 -109H185L194 -97L183 -67H-183Z', ink);
  for (let k of [-1, 1]) {
    c.save();
    c.scale(k, 1);
    path('M204 -90L190 -114L142 -135L161 -113L172 -108L194 -105L199 -73Z', shine);
    path('M200 -68L157 -61H69L74 -44H179L194 -52Z', light);
    path('M191 -32L166 -29L160 -18L63 -23L96 -47L197 -46Z', ink);
    path('M183 -53H83L72 -46H175Z', body);
    c.shadowColor = '#ff171b';
    c.shadowBlur = 14;
    for (let i = 0; i < 3; i++) {
      const x = 64 + 40 * i;
      path('M' + x + ' -99h37l-7 24h-35Z', '#ff293f');
      path('M' + (x + 2) + ' -97h32l-3 9h-32Z', '#fff5c2');
      rect(x + 1, -84, 29, 4, '#ffae86');
    }
    c.shadowBlur = 0;
    path('M103 -29h53l7 -14h-53Z', '#73728e');
    for (let x of [120, 144]) {
      c.fillStyle = ink;
      c.beginPath();
      c.ellipse(x, -36, 9, 5, 0, 0, Math.PI * 2);
      c.fill();
    }
    path('M118 -125L128 -151H144L137 -125Z', ink);
    path('M143 -144L147 -156H187L183 -147L165 -143Z', low);
    c.restore();
  }
  path('M-87 -45H87L54 -18H-54Z', ink);
  for (let i = -3; i <= 3; i++) rect(i * 17 - 2, -33, 5, 18, '#2a2139');
  path('M-52 -67H52L47 -33H-47Z', '#26152e');
  rect(-36, -64, 72, 25, '#fff1b0');
  c.fillStyle = '#29213a';
  c.font = 'bold italic 17px Arial';
  c.textAlign = 'center';
  c.fillText(id ? 'GT  0' + id : 'RUSH', 0, -45);
  for (let i = 0; i < 4; i++) rect(-50, -102 + 8 * i, 100, 3, '#39233c');
  path('M-15 -96L0 -82L15 -96L0 -92Z', shine);
  path('M-184 -160H184L181 -144H-181Z', ink, ink, 3);
  rect(-183, -160, 366, 5, light);
  rect(-180, -155, 360, 3, shine);
  for (const x of [-190, 179]) rect(x, -164, 11, 23, low);
  return canvas;
}
