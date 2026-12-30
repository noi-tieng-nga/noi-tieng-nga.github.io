/* Мягкое тело персонажа: одна картинка на сетке, которую тянут пружины. Там, где нажали, вминается; тело качается,
   голова, хвост и лапы догоняют с опозданием, глаза щурятся. Новое нажатие добавляет толчок к тому, что уже движется, поэтому скачков нет.
   SOFT.poke(элемент .ac, x, y, сила) — x и y в долях картинки. false, если телефон не умеет WebGL 2: тогда сработает простое движение.
   Холст живёт, пока персонаж качается, потом на его место возвращается обычная картинка: в покое телефон ничего не считает. */
const SOFT = (() => {
  const PAD = .14, NX = 56, NY = 76;
  // части, которые догоняют: центр и размах в долях картинки (сверху вниз); глаза: центр и радиус
  const BODY = {
    dragon: { parts: [[.86, .66, .2, .2], [.73, .41, .14, .12]], eyes: [[.28, .253, .05], [.413, .243, .058]] },
    bear: { parts: [[.1, .28, .15, .15], [.78, .47, .13, .15]], eyes: [[.525, .183, .036], [.615, .197, .036]] }
  };
  const VS = `#version 300 es
  in vec2 g; out vec2 uv; uniform float asp, sq, bend, head, dent, eye; uniform vec2 at, lag; uniform vec4 part[2]; uniform vec3 eyes[2]; uniform vec4 fit;
  void main() {
    uv = g; vec2 p = vec2(g.x * asp, 1. - g.y), o = p; float h = clamp(p.y, 0., 1.);
    for (int i = 0; i < 2; i++) { vec2 c = vec2(eyes[i].x * asp, 1. - eyes[i].y), d = (o - c) / eyes[i].z; p.y -= (o.y - c.y) * exp(-dot(d, d) * .8) * eye; }
    for (int i = 0; i < 2; i++) { vec2 c = vec2(part[i].x * asp, 1. - part[i].y), d = (o - c) / part[i].zw; p += vec2(1., .45) * lag[i] * exp(-dot(d, d)); }
    vec2 q = o - vec2(at.x * asp, 1. - at.y); float k = exp(-dot(q, q) / .022) * smoothstep(.02, .22, h);
    p += -q * k * dent * 2.6; p.y -= k * dent * .06;
    p.x += (p.x - .5 * asp) * -sq * (.35 + .75 * sin(3.1416 * h)); p.y *= 1. + sq;
    p.x += bend * h * h + head * h * h * h * h; p.y -= abs(bend + head) * .25 * (p.x - .5 * asp) * sign(bend + head) * h * h;
    vec2 s = vec2(p.x / asp, p.y) * fit.xy + fit.zw; gl_Position = vec4(s * 2. - 1., 0., 1.);
  }`;
  const FS = `#version 300 es
  precision highp float; in vec2 uv; out vec4 c; uniform sampler2D t; void main() { c = texture(t, uv, -.6); }`;
  const spring = (w, z) => ({ x: 0, v: 0, to: 0, step(dt) { this.v += (-w * w * (this.x - this.to) - 2 * z * w * this.v) * dt; this.x += this.v * dt; } });

  function start(el) {
    const img = el.querySelector("img"), box = el.querySelector(".ac-w"), sh = el.querySelector(".ac-shadow"); if (!img.complete || !img.naturalWidth) return null;
    const cv = document.createElement("canvas"), gl = cv.getContext("webgl2", { alpha: true, premultipliedAlpha: true, antialias: true }); if (!gl) return null;
    const dpr = Math.min(3, devicePixelRatio || 1), cs = getComputedStyle(img), w = parseFloat(cs.width) * dpr, h = parseFloat(cs.height) * dpr, m = Math.round(h * PAD);
    // поля и размер в целых точках экрана: холст ложится на картинку точка в точку, и подмена не видна
    cv.width = Math.ceil(w) + 2 * m; cv.height = Math.ceil(h) + 2 * m; cv.className = "ac-soft"; cv.style.cssText = `left:${-m / dpr}px;top:${-m / dpr}px;width:${cv.width / dpr}px;height:${cv.height / dpr}px`;
    const pr = gl.createProgram(); for (const [type, src] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]]) { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); gl.attachShader(pr, s); }
    gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return null; gl.useProgram(pr);
    const v = [], ix = []; for (let j = 0; j <= NY; j++) for (let i = 0; i <= NX; i++) { v.push(i / NX, j / NY); if (i < NX && j < NY) { const a = j * (NX + 1) + i, b = a + NX + 1; ix.push(a, b, a + 1, a + 1, b, b + 1); } }
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(v), gl.STATIC_DRAW); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(ix), gl.STATIC_DRAW);
    const g = gl.getAttribLocation(pr, "g"); gl.enableVertexAttribArray(g); gl.vertexAttribPointer(g, 2, gl.FLOAT, false, 0, 0);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img); gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.viewport(0, 0, cv.width, cv.height);
    const u = n => gl.getUniformLocation(pr, n), B = BODY[el.dataset.ac], U = Object.fromEntries(["sq", "bend", "head", "dent", "eye", "at", "lag"].map(n => [n, u(n)]));
    gl.uniform4f(u("fit"), w / cv.width, h / cv.height, m / cv.width, 1 - (m + h) / cv.height); gl.uniform1f(u("asp"), img.naturalWidth / img.naturalHeight); gl.uniform4fv(u("part"), B.parts.flat()); gl.uniform3fv(u("eyes"), B.eyes.flat());
    const s = { sq: spring(17, .2), bend: spring(12, .17), head: spring(8.5, .17), a: spring(7.5, .15), b: spring(10, .16), dent: spring(21, .24), eye: spring(16, .9) };
    const o = { s, at: [.5, .5], open: 0, end };
    const draw = () => {
      gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.uniform1f(U.sq, s.sq.x); gl.uniform1f(U.bend, s.bend.x); gl.uniform1f(U.head, s.head.x); gl.uniform1f(U.dent, s.dent.x); gl.uniform1f(U.eye, s.eye.x); gl.uniform2f(U.at, ...o.at); gl.uniform2f(U.lag, s.a.x, s.b.x);
      gl.drawElements(gl.TRIANGLES, ix.length, gl.UNSIGNED_SHORT, 0); sh.style.scale = `${1 - s.sq.x * 1.2} 1`; sh.style.translate = `${s.bend.x * 6}% 0`;
    };
    function end() { if (o.dead) return; o.dead = true; el.acSoft = null; img.style.opacity = ""; sh.style.scale = sh.style.translate = ""; cv.remove(); const x = gl.getExtension("WEBGL_lose_context"); if (x) x.loseContext(); }
    let was = performance.now();
    const tick = now => {
      if (o.dead) return; if (!el.isConnected || !img.isConnected) return end();
      let dt = Math.min(.05, Math.max(0, now - was) / 1000); was = now; s.eye.to = now < o.open ? .62 : 0;
      for (; dt > 0; dt -= .004) for (const k in s) s[k].step(Math.min(dt, .004));
      if (now > o.open && Object.values(s).every(q => Math.abs(q.x) < .0009 && Math.abs(q.v) < .012)) return end();
      draw(); requestAnimationFrame(tick);
    };
    draw(); box.append(cv); img.style.opacity = "0"; requestAnimationFrame(tick);
    return o;
  }
  function poke(el, x, y, force = 1) {
    let o = el.acSoft; if (!o) try { o = el.acSoft = start(el); } catch (e) { o = null; } if (!o) return false;
    const s = o.s, side = (x < .5 ? 1 : -1) * (.55 + Math.abs(x - .5)), f = force * (.9 + Math.random() * .2);
    if (Math.abs(s.dent.x) < .02) o.at = [x, y];   // место вмятины меняем, только когда прежняя разгладилась
    s.dent.v += 3.6 * f; s.sq.v -= 1.15 * f; s.bend.v += .62 * side * f; s.head.v += .5 * side * f; s.a.v -= .42 * side * f; s.b.v -= .4 * side * f; o.open = performance.now() + 620;
    return true;
  }
  return { poke };
})();
