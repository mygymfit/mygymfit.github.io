'use strict';
// Bienvenida de My Gym (2026-12-29): se dibuja el logo (aro y pesa con «Roxana» recortado), saluda según la hora
// con «Hoy es un buen día para entrenar» y después enseña qué toca hoy. Luego entra a la app.
// Sale cada vez que se abre la app. Tocar la pantalla la salta. Las pruebas automáticas la saltan con
// localStorage «mygym.sin-intro» = '1'. Usa leer(), semanaActual(), claveFecha() y RUTINA de app.js / rutina.js.
(function () {
  const intro = document.getElementById('intro');
  if (!intro) return;
  let hecho = false;
  function quitar() {
    if (hecho) return;
    hecho = true;
    intro.classList.add('fuera');
    setTimeout(() => intro.remove(), 650);
  }
  if (localStorage.getItem('mygym.sin-intro') === '1') { intro.remove(); return; }
  intro.addEventListener('click', quitar);
  setTimeout(quitar, 12500);  // por si algo se atasca (también con datos dañados), la app nunca queda tapada

  // ---- textos ----
  const h = new Date().getHours();
  const saludo = h >= 5 && h < 12 ? 'Buenos días' : h >= 12 && h < 20 ? 'Buenas tardes' : 'Buenas noches';
  const d = leer(), hoy = claveFecha(new Date());
  const ult = ultimaSesion(d);
  const hoyHecho = ult && claveFecha(new Date(ult.iso)) === hoy ? RUTINA.find(x => x.n === ult.n) : null;
  const sig = sesionQueToca(d);
  let toca;
  if (hoyHecho) toca = ['Hoy ya entrenaste', `Día ${hoyHecho.n} hecho`, 'Ahora toca descansar y comer bien.'];
  else if (sig) toca = ['Hoy toca', `Día ${sig.n}`, sig.titulo, `${nEjercicios(sig)} ejercicios · ${sig.lugar}`];
  else toca = ['Semana completa', '4 de 4', 'Hoy toca descansar. El lunes empieza otra.'];

  const palabras = (t, cls = '') => t.split(' ').map(w => `<span class="ip ${cls}">${esc(w)}</span>`).join(' ');
  intro.querySelector('.i-saludo').innerHTML =
    `<div class="i-l1">${palabras(saludo + ',')} ${palabras('Roxana', 'grad')}</div>` +
    `<div class="i-l2">${palabras('Hoy es un buen día para entrenar.')}</div>`;
  intro.querySelector('.i-toca').innerHTML =
    `<div class="i-et grad">${esc(toca[0])}</div><div class="i-dia">${esc(toca[1])}</div>` +
    `<div class="i-tit">${esc(toca[2])}</div>${toca[3] ? `<div class="i-meta">${esc(toca[3])}</div>` : ''}`;

  // ---- dibujo ----
  const C = 2 * Math.PI * 12, ARCO = C * 0.75;
  const aro = intro.querySelector('.i-aro'), fondo = intro.querySelector('.i-fondo'), nombre = intro.querySelector('.i-nombre');
  const piezas = [...intro.querySelectorAll('.i-pz')];
  if (!aro.getTotalLength) { setTimeout(quitar, 2500); return; }
  piezas.forEach(r => { r._L = r.getTotalLength(); r.setAttribute('stroke-dasharray', `${r._L} ${r._L}`); });
  const pal = [...intro.querySelectorAll('.i-saludo .ip')];
  const bloqueSaludo = intro.querySelector('.i-saludo'), bloqueToca = intro.querySelector('.i-toca');
  const trozosToca = [...bloqueToca.children];
  const suave = k => { k = Math.max(0, Math.min(1, k)); return k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; };
  const tramo = (s, a, b) => suave((s - a) / (b - a));
  const FIN = 9.5;  // el saludo se queda unos 3,5 s en pantalla
  let t0 = null;
  function cuadro(ahora) {
    if (hecho) return;
    if (t0 === null) t0 = ahora;
    const s = (ahora - t0) / 1000;
    fondo.setAttribute('opacity', tramo(s, 0, 0.6));
    aro.setAttribute('stroke-dasharray', `${(ARCO * tramo(s, 0.15, 1.45)).toFixed(2)} ${C.toFixed(2)}`);
    piezas.forEach((r, i) => {
      const a = 1.05 + i * 0.12;
      r.setAttribute('stroke-dashoffset', (r._L * (1 - tramo(s, a, a + 0.55))).toFixed(2));
      r.setAttribute('fill-opacity', tramo(s, a + 0.4, a + 0.85).toFixed(3));
      r.setAttribute('stroke-opacity', (s < a ? 0 : 1 - tramo(s, a + 0.7, a + 1)).toFixed(3));
    });
    nombre.setAttribute('fill-opacity', tramo(s, 2.25, 2.85).toFixed(3));
    pal.forEach((p, i) => { if (s >= 2.75 + i * 0.12) p.classList.add('on'); });
    if (s >= 6.2) bloqueSaludo.classList.add('sale');
    if (s >= 6.55) { bloqueToca.classList.add('entra'); trozosToca.forEach((x, i) => { if (s >= 6.55 + i * 0.16) x.classList.add('on'); }); }
    if (s >= 3.6) intro.querySelector('.i-saltar').classList.add('on');
    if (s >= FIN) { quitar(); return; }
    requestAnimationFrame(cuadro);
  }
  (document.fonts ? document.fonts.ready : Promise.resolve()).then(() => requestAnimationFrame(cuadro));
})();
