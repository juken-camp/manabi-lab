// Small original illustrations for the 3D model, the 2D view and the data sheet.
// The silhouettes and patterns are schematic, not surface maps.
function planetArt(body) {
  const surface = document.createElement('canvas');
  surface.width = 256;
  surface.height = 128;
  const ctx = surface.getContext('2d');
  const name = body.en;
  let seed = body.col;
  function random() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  function oval(x, y, w, h, color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.ellipse(x, y, w, h, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.fillStyle = '#' + body.col.toString(16).padStart(6, '0');
  ctx.fillRect(0, 0, 256, 128);
  if (name === 'EARTH') {
    ctx.fillStyle = '#327ada';
    ctx.fillRect(0, 0, 256, 128);
    ctx.fillStyle = '#8fcd7e';
    ctx.fill(
      new Path2D(
        'M5 28L27 24 42 31 65 32 42 54 38 66 22 56ZM39 63L69 79 53 100 47 106ZM85 51L114 46 133 72 113 95 104 74 85 70ZM89 47L96 34 118 39 123 28 153 32 169 21 221 34 183 48 164 64 153 58 146 69 127 50 111 46ZM174 86L187 74 204 86 201 92 176 93Z'
      )
    );
    ctx.fillStyle = '#e1f8fe';
    ctx.fillRect(0, 0, 256, 13);
    ctx.fillRect(0, 114, 256, 14);
    for (let i = 0; i < 33; i++)
      oval(random() * 256, random() * 128, random() * 22, random() * 2.6, '#f6fcff9c');
  } else if (['MERCURY', 'MARS', 'SUN'].includes(name)) {
    for (let i = 0; i < 540; i++) {
      const r = random() * (name === 'SUN' ? 3 : 8);
      oval(
        random() * 256,
        random() * 128,
        r * 1.2,
        r,
        random() < 0.5 ? '#fff7bd42' : name === 'SUN' ? '#ff951647' : '#5029393a'
      );
    }
    if (name === 'MARS') oval(145, 6, 134, 11, '#ffe9c6');
  } else {
    const jupiter = name === 'JUPITER';
    const width = jupiter ? 10 : 5;
    for (let i = 0; i < 128; i += width) {
      const y = i + random() * 2;
      ctx.fillStyle = i % (width * 2) === 0 ? '#fff6dc80' : jupiter ? '#8c34266c' : '#28325024';
      ctx.beginPath();
      for (let x = 0; x <= 256; x += 2) ctx.lineTo(x, y + Math.sin((x * Math.PI) / 64 + y) * 1.7);
      ctx.lineTo(256, y + width * 0.85);
      ctx.lineTo(0, y + width * 0.85);
      ctx.fill();
    }
    if (jupiter) {
      oval(144, 79, 17, 6, '#ffdfad');
      oval(144, 79, 14, 5, '#b65234');
      oval(144, 79, 10, 2.5, '#dd8055');
    }
  }

  // The same disc is reused at all sizes. Draw the far side of Saturn's rings first.
  const disc = document.createElement('canvas');
  disc.width = disc.height = 180;
  const c = disc.getContext('2d');
  const saturn = name === 'SATURN';
  const r = saturn ? 47 : 77;
  c.translate(90, 90);
  c.rotate(saturn ? -0.38 : -0.2);
  function rings(start) {
    for (const [a, b, color] of [
      [74, 19, '#f7e4b3'],
      [83, 22, '#ccb278'],
    ]) {
      c.beginPath();
      c.ellipse(0, 0, a, b, 0, start, start + Math.PI);
      c.strokeStyle = color;
      c.lineWidth = a === 74 ? 7 : 3;
      c.stroke();
    }
  }
  if (saturn) rings(Math.PI);
  c.save();
  c.beginPath();
  c.arc(0, 0, r, 0, Math.PI * 2);
  c.clip();
  c.drawImage(surface, 64, 0, 128, 128, -r, -r, 2 * r, 2 * r);
  const light = c.createRadialGradient(-r * 0.38, -r * 0.43, 1, 0, 0, r);
  if (name === 'SUN') {
    light.addColorStop(0, '#fffac7cc');
    light.addColorStop(1, '#ff971e66');
  } else {
    light.addColorStop(0, '#ffffff54');
    light.addColorStop(0.52, '#101d2a00');
    light.addColorStop(0.95, '#02091d96');
    light.addColorStop(1, '#bed6ff44');
  }
  c.fillStyle = light;
  c.fillRect(-r, -r, r * 2, r * 2);
  c.restore();
  if (saturn) rings(0);
  return { surface, disc };
}
