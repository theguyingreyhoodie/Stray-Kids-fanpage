// The fan card. What you see is the canvas that gets saved.
(() => {
  const { $, $$, clamp } = Kit, { data, state } = Page, root = $('#stay-card'), form = $('.maker-form', root), canvas = $('canvas', root), done = $('.maker-done', root);
  const W = 1200, H = 756, SCALE = 2, ink = data.stayColours, yellow = data.bar.field;
  canvas.width = W * SCALE; canvas.height = H * SCALE;
  const c = canvas.getContext('2d'), DISPLAY = '"Gasoek One","Apple SD Gothic Neo","Malgun Gothic","Arial Black",sans-serif', TEXT = 'Epilogue,"Apple SD Gothic Neo","Malgun Gothic",sans-serif';
  const faces = {};
  let near = false, spare = null;

  const picture = async (src) => { const im = new Image(); im.src = src; await im.decode(); return im; };
  // A page opened straight from disk may show its own photos but not read them back out of a canvas.
  // Then the same portraits are taken from a script file instead, where they are written out as text.
  const readable = async (id) => { const im = await picture(`${data.base}photos/${data.slug}/line-${id}.webp`), t = document.createElement('canvas').getContext('2d'); t.drawImage(im, 0, 0, 1, 1); t.getImageData(0, 0, 1, 1); return im; };
  const written = () => (spare ||= new Promise((ok, no) => { const s = document.createElement('script'); s.src = `${data.base}photos/${data.slug}/portraits.js`; s.onload = ok; s.onerror = no; document.head.append(s); }));
  const face = async (id) => (faces[id] ||= spare ? await written().then(() => picture(window.PORTRAITS[id])) : await readable(id).catch(() => written().then(() => picture(window.PORTRAITS[id]))));
  const fit = (text, font, max, big, small) => { for (let s = big; s > small; s -= 2) { c.font = `400 ${s}px ${font}`; if (c.measureText(text).width <= max) return s; } return small; };
  const cut = (text, max) => { if (c.measureText(text).width <= max) return text; while (text && c.measureText(`${text}…`).width > max) text = text.slice(0, -1); return `${text.trimEnd()}…`; };

  function paint() {
    const m = Page.member(state.bias || form.bias.value), im = faces[m.id], name = form.name.value.trim(), left = 612, room = W - left - 48;
    c.setTransform(SCALE, 0, 0, SCALE, 0, 0);
    c.clearRect(0, 0, W, H);
    c.save(); c.beginPath(); c.roundRect(0, 0, W, H, 40); c.clip();
    c.fillStyle = ink.field; c.fillRect(0, 0, W, H);
    c.fillStyle = '#fff'; c.fillRect(0, 0, 468, H);
    if (im) { const h = im.naturalHeight, w = h * 468 / H, x = clamp(m.focus * im.naturalWidth - w / 2, 0, im.naturalWidth - w); c.drawImage(im, x, 0, w, h, 0, 0, 468, H); }
    data.stripes.forEach((s, i) => { c.fillStyle = s; c.fillRect(468 + i * 24, 0, 24.5, H); });
    c.textBaseline = 'alphabetic';
    c.fillStyle = yellow; c.font = `400 100px ${DISPLAY}`;
    const wide = c.measureText(data.stay.fan).width / 100, big = Math.min(190, room / wide);
    c.font = `400 ${big}px ${DISPLAY}`; c.fillText(data.stay.fan, left - big * 0.03, 56 + big * 0.77);
    let y = 56 + big * 0.77;
    const shown = name || 'Your name', size = fit(shown, DISPLAY, room, 88, 38);
    y += 58 + size * 0.77;
    c.fillStyle = ink.ink; c.globalAlpha = name ? 1 : 0.5; c.font = `400 ${size}px ${DISPLAY}`; c.fillText(cut(shown, room), left - size * 0.03, y); c.globalAlpha = 1;
    y += 66;
    const loved = data.releases.filter((r) => state.loved.includes(r.id)).map((r) => r.title);
    for (const [k, v] of [['Since', form.since.value], ['Bias', `${m.name} ${m.korean}`], data.releases.length && ['Loves', loved.join(', ') || 'everything so far'], data.cards.length && ['Cards', `${state.cards.length} of ${data.cards.length}`]].filter(Boolean)) {
      c.font = `400 29px ${TEXT}`; c.globalAlpha = 0.72; c.fillText(k, left, y); c.globalAlpha = 1;
      c.font = `500 29px ${TEXT}`; c.fillText(cut(v, room - 104), left + 104, y); y += 47;
    }
    c.font = `400 18.500px ${TEXT}`; c.globalAlpha = 0.82;
    c.fillText('Fan-made. Not an official membership.', left, H - 74);
    c.fillText(cut(`Photo: ${data.photoBy.by}, ${data.photoBy.licence}, cropped.`, room), left, H - 46);
    c.restore();
    canvas.setAttribute('aria-label', `${data.stay.fan} card for ${name || 'you'}: since ${form.since.value}, bias ${m.name}${data.cards.length ? `, ${state.cards.length} of ${data.cards.length} cards` : ''}.`);
  }
  async function refresh() {
    done.hidden = true;
    paint();
    const id = state.bias || form.bias.value;
    const words = `${data.stay.fan}${form.name.value}Your name…`;
    // Each part is drawn if it arrives: a font that is refused must not cost the card its photo.
    const parts = await Promise.allSettled([face(id), document.fonts.load('400 90px "Gasoek One"', words), document.fonts.load('400 29px Epilogue'), document.fonts.load('500 29px Epilogue')]);
    if (parts[0].reason) { delete faces[id]; console.warn('The card is missing its photo', parts[0].reason); }
    paint();
  }

  form.name.value = state.name; form.since.value = state.since;
  const same = () => { const id = state.bias || data.members.list[0].id; const r = $$('input[name=bias]', form).find((x) => x.value === id); if (r) r.checked = true; };
  same();
  form.addEventListener('submit', (e) => e.preventDefault());
  form.name.addEventListener('input', () => { Page.set('name', form.name.value); refresh(); });
  form.since.addEventListener('change', () => { Page.set('since', +form.since.value); refresh(); });
  form.addEventListener('change', (e) => { if (e.target.name === 'bias') Page.set('bias', e.target.value); });
  Page.on('bias', () => { same(); if (near) refresh(); });
  Page.on('loved', () => { if (near) refresh(); });
  Page.on('cards', () => { if (near) refresh(); });

  // Hands the picture over as a file. Another host can replace this if it saves files its own way, and may
  // return the words the button should end on.
  Page.saveFile ||= async (blob, name) => { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 60000); };
  let url = '';
  const save = Kit.progress($('[data-save]', root), {
    idle: () => 'Save it again', done: 'Saved',
    async job(step) {
      step(0.08); await document.fonts.ready;
      step(0.25); await face(state.bias || form.bias.value);
      step(0.5); paint();
      const blob = await new Promise((ok, no) => canvas.toBlob((b) => (b ? ok(b) : no(new Error('The picture could not be made'))), 'image/png'));
      step(0.85);
      URL.revokeObjectURL(url); url = URL.createObjectURL(blob); done.src = url; await done.decode(); done.hidden = false;
      const tidy = form.name.value.trim().toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, '');
      const words = await Page.saveFile(blob, `${data.stay.fan.toLowerCase()}-card${tidy ? `-${tidy}` : ''}.png`);
      step(1);
      Page.stay.blob = blob;
      return words;
    },
  });
  new IntersectionObserver((hits, io) => { if (hits.some((h) => h.isIntersecting)) { io.disconnect(); near = true; refresh(); } }, { rootMargin: '900px 0px' }).observe(root);
  paint();
  Page.stay = { save, refresh, blob: null };
})();
