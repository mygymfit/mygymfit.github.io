'use strict';
// My Gym — rutina de 4 días, plan de comidas y progreso.
// Todo lo que se marca se guarda solo en este teléfono (localStorage). Hay copia de seguridad en Progreso.

const CLAVE = 'mi-entreno.v1';           // misma clave que la versión anterior: no se pierde nada
const DESCANSO_S = 90;
const vista = document.getElementById('vista');
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const DIAS_SEM = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
const MESES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
const num = x => String(x).replace('.', ',');
const miles = x => String(x).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
const PORTADA = { 1: 'barbell_hip_thrust_1', 2: 'pushups_1', 3: 'single_leg_glute_bridge_1', 4: 'butt_lift_bridge_1', c: 'elliptical_trainer_0' };

const ico = (n, cls = '') => `<svg class="ico ${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${window.ICONOS[n] || ''}</svg>`;
const LOGO = `<svg viewBox="0 0 32 32" aria-hidden="true"><defs><linearGradient id="gm" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FF8A4C"/><stop offset="1" stop-color="#FF4F6E"/></linearGradient></defs>
  <circle cx="16" cy="16" r="12" fill="none" stroke="rgba(255,255,255,.12)" stroke-width="3.2"/>
  <circle cx="16" cy="16" r="12" fill="none" stroke="url(#gm)" stroke-width="3.2" stroke-linecap="round" stroke-dasharray="56.5 75.4" transform="rotate(-90 16 16)"/>
  <g fill="url(#gm)"><rect x="8.6" y="12.6" width="2.4" height="6.8" rx="1.1"/><rect x="11.2" y="11.2" width="2.4" height="9.6" rx="1.1"/><rect x="18.4" y="11.2" width="2.4" height="9.6" rx="1.1"/><rect x="21" y="12.6" width="2.4" height="6.8" rx="1.1"/><rect x="13.4" y="15.1" width="5.2" height="1.8" rx=".9"/></g></svg>`;

// ---------- datos guardados ----------
function leer() {
  let d;
  try { d = JSON.parse(localStorage.getItem(CLAVE)); } catch (e) { d = null; }
  if (!d || !d.semanas || typeof d.semanas !== 'object') d = { semanas: {} };
  d.series = d.series || {};   // { semana: { dia: { ejercicio: [true, false, ...] } } }
  d.pesos = d.pesos || {};     // { ejercicio: [{ kg, fecha }] }
  return d;
}
const guardar = d => localStorage.setItem(CLAVE, JSON.stringify(d));

// ---------- fechas ----------
const dd = n => String(n).padStart(2, '0');
const claveFecha = f => `${f.getFullYear()}-${dd(f.getMonth() + 1)}-${dd(f.getDate())}`;
const lunesDe = f => { const l = new Date(f.getFullYear(), f.getMonth(), f.getDate()); l.setDate(l.getDate() - ((l.getDay() + 6) % 7)); return l; };
const semanaActual = () => claveFecha(lunesDe(new Date()));
const deClave = k => { const [a, m, x] = k.split('-').map(Number); return new Date(a, m - 1, x); };
const corta = f => `${f.getDate()} ${MESES[f.getMonth()]}`;
const rango = k => { const l = deClave(k), g = new Date(l); g.setDate(g.getDate() + 6); return `${corta(l)} – ${corta(g)}`; };
const cuando = iso => { const f = new Date(iso); return `${DIAS_SEM[f.getDay()]} ${corta(f)}`; };
const hechos = (d, k) => Object.keys(d.semanas[k] || {}).length;
function semanas(d) {
  const con = Object.keys(d.semanas).filter(k => hechos(d, k) > 0).sort();
  if (!con.length) return [];
  const out = [], hoy = semanaActual();
  for (let f = deClave(con[0]); claveFecha(f) <= hoy; f.setDate(f.getDate() + 7)) out.push(claveFecha(f));
  return out;
}

// ---------- rutina ----------
const nSeries = (bloque, s) => { const m = /^(\d+)\s*×/.exec(s); return m ? Number(m[1]) : (bloque.vueltas || 1); };
function seriesDia(dia) {
  const out = [];
  for (const b of dia.bloques) for (const [c, s] of b.ejercicios) out.push({ clave: c, s, n: nSeries(b, s) });
  return out;
}
// ejercicios del día: un bloque «elige uno» (el cardio) cuenta como uno
const nEjercicios = dia => dia.bloques.reduce((t, b) => t + (b.elige ? 1 : b.ejercicios.length), 0);
// un bloque «elige uno» (el cardio) cuenta como una sola tarea, sea cual sea la máquina
function contar(d, dia) {
  const reg = ((d.series[semanaActual()] || {})[dia.n]) || {};
  let tot = 0, hech = 0;
  for (const b of dia.bloques) {
    if (b.elige) { tot += 1; hech += b.ejercicios.some(([c]) => (reg[c] || [])[0]) ? 1 : 0; continue; }
    for (const [c, s] of b.ejercicios) { const n = nSeries(b, s); tot += n; hech += (reg[c] || []).slice(0, n).filter(Boolean).length; }
  }
  return { tot, hech };
}
const totalSeries = dia => contar(leer(), dia).tot;
const seriesHechas = (d, dia) => contar(d, dia).hech;

// ---------- anillo (se anima desde el valor anterior) ----------
let anilloPrevio = Number(sessionStorage.getItem('anillo') || 0);
function anillo(n, total) {
  const r = 44, c = 2 * Math.PI * r, off = v => (c * (1 - v / total)).toFixed(1);
  return `<div class="anillo"><svg viewBox="0 0 104 104" aria-hidden="true">
    <defs><linearGradient id="grad" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FF8A4C"/><stop offset="1" stop-color="#FF4F6E"/></linearGradient></defs>
    <circle class="base" cx="52" cy="52" r="${r}" fill="none" stroke-width="10"/>
    <circle class="valor" cx="52" cy="52" r="${r}" fill="none" stroke-width="10" stroke-dasharray="${c.toFixed(1)}" stroke-dashoffset="${off(Math.min(anilloPrevio, total))}" data-final="${off(n)}"/>
    </svg><div class="centro"><b>${n}/${total}</b></div></div>`;
}
function animarAnillos(n) {
  const el = vista.querySelectorAll('.anillo .valor');
  if (!el.length) return;
  requestAnimationFrame(() => requestAnimationFrame(() => el.forEach(x => x.setAttribute('stroke-dashoffset', x.dataset.final))));
  anilloPrevio = n; sessionStorage.setItem('anillo', String(n));
}
const chips = m => `<div class="chips">${RUTINA.map(x => `<div class="chip${m[x.n] ? ' si' : ''}">D${x.n}</div>`).join('')}</div>`;

// ---------- hojas de información ----------
const HOJAS = {
  rodilla: ['Cuida tu rodilla', `<ul>
    <li>Mientras entrenas, la molestia no debe pasar de <b>3 sobre 10</b>.</li>
    <li>Al día siguiente no debe haber <b>hinchazón</b> ni más dolor. Si lo hay, baja el peso o cambia el ejercicio.</li>
    <li>Si se hincha, que la revise un fisioterapeuta o traumatólogo.</li>
    <li>Por ahora, nada de sentadillas profundas con peso, zancadas hacia delante, saltos ni correr en asfalto.</li></ul>`],
  nivel: ['Cómo subir de nivel', `<p>Cuando completes todas las series con las repeticiones más altas, sube un poco el peso.</p>
    <p>Si la rodilla responde bien durante 3–4 semanas, añade una sentadilla a un cajón alto y ve bajándolo poco a poco.</p>`],
  pasos: ['Todos los días', '<p>Camina entre 8.000 y 10.000 pasos.</p>'],
  plan: ['Cómo armar el día', `<p>Elige 1 desayuno, 1 almuerzo, 1 comida y 1 merienda. Cualquier combinación cumple el objetivo.</p>
    <p>La proteína sale por encima de 85 g porque los frijoles, la leche y el pan también aportan. Por encima de esa cifra no se gana más músculo, pero no hace falta quitar nada.</p>`],
  pesar: ['Cómo pesar', `<ul>
    <li><b>Carne, pollo, pescado y camarones:</b> en crudo.</li>
    <li><b>Arroz, frijoles y garbanzos:</b> ya cocidos. Debajo de cada uno tienes su peso en crudo, aproximado.</li>
    <li><b>1 huevo grande</b> ≈ 50 g sin cáscara.</li>
    <li><b>Aceite:</b> 1 cucharada = 13,5 g · 1 cucharadita = 4,5 g.</li>
    <li>Las cantidades son para ti. Para otra persona cambian.</li></ul>
    <p style="margin-top:12px"><b>Para ajustar:</b> pésate una vez por semana, en ayunas. Si en 4 semanas el peso baja, añade unos 50 g de arroz o boniato cocido al almuerzo.</p>`],
  fuentes: ['De dónde salen las cifras', `<ul>
    <li><b>Alimentos:</b> USDA FoodData Central (SR Legacy).</li>
    <li><b>Calorías:</b> fórmula de Mifflin-St Jeor × 1,55 (actividad moderada), con tu edad, altura y peso. El plan se queda alrededor de lo que necesitas para mantener el peso.</li>
    <li><b>Proteína:</b> 1,6 g por kilo (metaanálisis de Morton, 2018).</li>
    <li><b>Grasa:</b> entre el 20 % y el 35 % de las calorías (National Academies, 2024).</li></ul>
    <p class="pie">Es una guía general. Si tienes alguna condición médica, valídala con un profesional.</p>`],
  copia: ['Copia de seguridad', `<p>Tu historial vive solo en este teléfono. <b>Guardar copia</b> crea un archivo que puedes mandarte por WhatsApp o guardar en Archivos.</p>
    <p>Si cambias de teléfono o borras la app, abre la app nueva, toca <b>Recuperar</b> y elige ese archivo.</p>`],
};
function abrirHoja(k) {
  const [t, html] = HOJAS[k];
  document.getElementById('hoja').innerHTML = `<div class="asa"></div><h3>${esc(t)}</h3>${html}`;
  document.getElementById('velo').classList.add('visible');
  document.getElementById('hoja').classList.add('visible');
}
function cerrarHoja() {
  document.getElementById('velo').classList.remove('visible');
  document.getElementById('hoja').classList.remove('visible');
}
const filaInfo = (k, icono, texto) => `<button type="button" class="fila-info" data-hoja="${k}">${ico(icono)}<span>${esc(texto)}</span>${ico('chevron-right')}</button>`;

// ---------- Entreno ----------
function vistaEntreno() {
  const d = leer(), k = semanaActual(), m = d.semanas[k] || {}, n = Object.keys(m).length;
  const sig = RUTINA.find(x => !m[x.n]);
  const nSem = semanas(d).length || 1;
  const sesiones = RUTINA.map(dia => {
    const h = m[dia.n];
    return `<a class="sesion" href="#/dia/${dia.n}"><img src="fotos/${PORTADA[dia.n]}.jpg" alt="" loading="lazy">
      <div class="cont"><div><div class="num">DÍA ${dia.n}</div><h3>${esc(dia.titulo)}</h3></div>
      <div class="meta">${h ? ico('check') + 'Hecho el ' + esc(cuando(h).split(' ')[0]) : `${nEjercicios(dia)} ejercicios · ${esc(dia.lugar)}`}</div></div></a>`;
  }).join('');
  return `<div class="barra"><div class="marca">${LOGO}My Gym</div><div class="fecha">Semana ${nSem} · ${esc(rango(k))}</div></div>
    <h1>Tu semana</h1>
    <div class="caja hero" style="margin-top:16px">${anillo(n, 4)}
      <div><h3>${n === 4 ? 'Semana completa' : `${n} de 4 sesiones`}</h3>
      <p>${n === 4 ? 'Descansa. El lunes empieza otra.' : `${4 - n === 1 ? 'Queda 1' : 'Quedan ' + (4 - n)} para cerrarla.`}</p>${chips(m)}</div></div>
    <h2>Antes de entrenar</h2>${enlaceCalentamiento(d)}
    ${sig ? `<a class="cta" href="#/dia/${sig.n}">${ico('zap')}<div class="txt"><b>Empezar día ${sig.n}</b><small>${esc(sig.titulo)}</small></div>${ico('arrow-right')}</a>` : ''}
    <h2>Sesiones</h2><div class="sesiones">${sesiones}</div>
    <h2>Guía</h2>
    <div class="caja">${filaInfo('rodilla', 'heart-pulse', 'Cuida tu rodilla')}${filaInfo('nivel', 'trophy', 'Cómo subir de nivel')}${filaInfo('pasos', 'footprints', '8.000–10.000 pasos al día')}</div>`;
}

function tarjetaEjercicio(d, dia, x, i) {
  const e = EJ[x.clave];
  const reg = (((d.series[semanaActual()] || {})[dia.n]) || {})[x.clave] || [];
  const completo = reg.slice(0, x.n).filter(Boolean).length === x.n;
  const enCircuito = dia.bloques.some(b => b.vueltas && b.ejercicios.some(([c]) => c === x.clave));
  const suelto = x.elige || dia.calent;   // cardio a elegir y calentamiento: un solo «Lo hice», sin descanso
  const etiqueta = suelto ? 'Lo hice' : enCircuito ? 'Vueltas' : 'Series';
  let peso = '';
  if (e.peso) {
    const h = d.pesos[x.clave] || [], hoy = claveFecha(new Date());
    const actual = h.length ? h[h.length - 1] : null;
    const anterior = [...h].reverse().find(p => p.fecha !== hoy);
    const kg = actual ? actual.kg : 0;
    peso = `<div class="peso">${ico('weight')}<div class="txt"><b>Peso</b><small>${anterior ? `La última vez: ${num(anterior.kg)} kg · ${esc(corta(deClave(anterior.fecha)))}` : 'Apunta el que uses hoy'}</small></div>
      <div class="control"><button type="button" data-peso="${x.clave}" data-cambio="-2.5" aria-label="Menos peso">−</button><output>${kg ? num(kg) + ' kg' : '— kg'}</output><button type="button" data-peso="${x.clave}" data-cambio="2.5" aria-label="Más peso">+</button></div></div>`;
  }
  return `<article class="caja ejercicio">
    <div class="top"><div class="orden${completo ? ' ok' : ''}">${completo ? ico('check') : i}</div><div><h3>${esc(e.nombre)}</h3><div class="objetivo">${esc(x.s)}</div></div></div>
    <div class="carrusel">${['Inicio', 'Final'].map((t, j) => `<figure><button type="button" data-lupa="fotos/${esc(e.foto)}_${j}.jpg" data-texto="${esc(e.nombre)} · ${t}">
      <img src="fotos/${esc(e.foto)}_${j}.jpg" alt="${esc(e.nombre)}, ${t.toLowerCase()}" loading="lazy"${e.encuadre ? ` style="object-position:${esc(e.encuadre)}"` : ''}></button><figcaption>${t}</figcaption></figure>`).join('')}</div>
    <div class="series"><span class="etq">${etiqueta}</span>${Array.from({ length: x.n }, (_, s) => `<button type="button" class="serie${reg[s] ? ' si' : ''}" data-serie="${x.clave}" data-i="${s}" data-dia="${dia.n}"${suelto ? ' data-sin-descanso="1"' : ''} aria-label="${suelto ? 'Hecho' : (enCircuito ? 'Vuelta' : 'Serie') + ' ' + (s + 1)}">${reg[s] ? ico('check') : suelto ? '' : s + 1}</button>`).join('')}</div>
    ${peso}
    <details class="tecnica"><summary>${ico('chevron-right', 'flecha')}Cómo se hace${e.rodilla || e.nota ? `<span class="marca-aviso">${e.rodilla ? 'Rodilla' : 'Ojo foto'}</span>` : ''}</summary>
      <ol class="pasos">${e.como.map(p => `<li>${esc(p)}</li>`).join('')}</ol>
      ${e.rodilla ? `<div class="nota rodilla">${ico('heart-pulse')}<div>${esc(e.rodilla)}</div></div>` : ''}
      ${e.nota ? `<div class="nota foto">${ico('camera')}<div>${esc(e.nota)}</div></div>` : ''}
    </details></article>`;
}

function vistaDia(n) {
  const dia = RUTINA.find(x => x.n === n);
  if (!dia) return vistaEntreno();
  const d = leer(), h = (d.semanas[semanaActual()] || {})[n];
  const tot = totalSeries(dia), hech = seriesHechas(d, dia);
  let i = 0;
  const bloques = dia.bloques.map(b => `${b.titulo ? `<div class="bloque-titulo"><h2>${esc(b.titulo)}</h2>${b.texto ? `<p>${esc(b.texto)}</p>` : ''}</div>` : ''}
    ${b.ejercicios.map(([c, s]) => tarjetaEjercicio(d, dia, { clave: c, s, n: nSeries(b, s), elige: !!b.elige }, ++i)).join('')}`).join('');
  return `<div class="cabecera"><img src="fotos/${PORTADA[n]}.jpg" alt="">
      <a class="btn-ico" href="#/entreno" aria-label="Volver">${ico('chevron-left')}</a>
      <div class="titulo"><div class="t3">DÍA ${n} · ${esc(dia.lugar.toUpperCase())}</div><h1>${esc(dia.titulo)}</h1></div></div>
    ${enlaceCalentamiento(d)}
    <div class="avance"><div class="linea"><span>${hech} de ${tot} series</span><span>${Math.round(100 * hech / tot)} %</span></div><div class="barra-avance"><i style="width:${100 * hech / tot}%"></i></div></div>
    ${bloques}
    <div class="fijo">${h
      ? `<button class="cta ok" type="button" data-desmarcar="${n}">${ico('check')}<div class="txt"><b>Hecho</b><small>${esc(cuando(h))}</small></div></button>`
      : `<button class="cta" type="button" data-marcar="${n}">${ico('check')}<div class="txt"><b>Terminar día ${n}</b><small>${hech} de ${tot} series hechas</small></div></button>`}</div>`;
}

// ---------- Calentamiento (antes de cada día; no cuenta para los 4 de la semana) ----------
// lo marcado vale solo para hoy: se guarda con la fecha, así mañana empieza en blanco
const calentamientoHoy = () => ({ ...CALENTAMIENTO, n: 'c' + claveFecha(new Date()), calent: true });
function enlaceCalentamiento(d) {
  const c = calentamientoHoy(), { tot, hech } = contar(d, c);
  return `<a class="caja calent" href="#/calentamiento"><span class="ic">${ico('flame')}</span>
    <div class="txt"><b>Calentamiento</b><small>${hech ? (hech === tot ? 'Hecho hoy' : `${hech} de ${tot} hoy`) : `${nEjercicios(c)} ejercicios · ${esc(c.lugar)}`}</small></div>${hech === tot ? ico('check', 'ok') : ico('chevron-right')}</a>`;
}
function vistaCalentamiento() {
  const d = leer(), c = calentamientoHoy(), { tot, hech } = contar(d, c);
  const sig = RUTINA.find(x => !(d.semanas[semanaActual()] || {})[x.n]);
  let i = 0;
  const bloques = c.bloques.map(b => `<div class="bloque-titulo"><h2>${esc(b.titulo)}</h2>${b.texto ? `<p>${esc(b.texto)}</p>` : ''}</div>
    ${b.ejercicios.map(([k, s]) => tarjetaEjercicio(d, c, { clave: k, s, n: 1, elige: !!b.elige }, ++i)).join('')}`).join('');
  return `<div class="cabecera"><img src="fotos/${PORTADA.c}.jpg" alt="">
      <a class="btn-ico" href="#/entreno" aria-label="Volver">${ico('chevron-left')}</a>
      <div class="titulo"><div class="t3">ANTES DE CADA DÍA · ${esc(c.lugar.toUpperCase())}</div><h1>Calentamiento</h1></div></div>
    <div class="avance"><div class="linea"><span>${hech} de ${tot} hechos hoy</span><span>${Math.round(100 * hech / tot)} %</span></div><div class="barra-avance"><i style="width:${100 * hech / tot}%"></i></div></div>
    <div class="caja aviso-cal">${ico('heart-pulse')}<p>Prepara el cuerpo y las rodillas antes de entrenar. Todo a ritmo suave, sin dolor.</p></div>
    ${bloques}
    ${sig ? `<div class="fijo"><a class="cta" href="#/dia/${sig.n}">${ico('zap')}<div class="txt"><b>Ahora: día ${sig.n}</b><small>${esc(sig.titulo)}</small></div>${ico('arrow-right')}</a></div>` : ''}`;
}

// ---------- Comidas ----------
let pestana = 'desayuno';
function vistaComidas() {
  const C = window.COMIDAS, nom = { desayuno: 'Desayuno', almuerzo: 'Almuerzo', comida: 'Comida', merienda: 'Merienda' };
  const platos = C.opciones[pestana].map(o => `<article class="caja plato">
      <div class="cab"><h3>${esc(o.nombre)}</h3><span class="kc">${miles(o.kcal)} kcal</span></div>
      <span class="prot">${num(o.prot)} g proteína · ${num(o.carb)} g carbos · ${num(o.grasa)} g grasa</span>
      <ul class="ing">${o.items.map(it => `<li><div>${esc(it.nombre)}${it.medida || it.crudo ? `<small>${esc([it.medida, it.crudo].filter(Boolean).join(' · '))}</small>` : ''}</div><b>${it.g} ${/leche/i.test(it.nombre) ? 'ml' : 'g'}</b></li>`).join('')}</ul>
    </article>`).join('');
  return `<div class="barra"><div class="marca">${LOGO}My Gym</div><button type="button" class="btn-ico" data-hoja="fuentes" aria-label="De dónde salen las cifras">${ico('info')}</button></div>
    <h1>Comidas</h1>
    <div class="caja kcal" style="margin-top:16px"><div class="t2" style="font-size:14px;font-weight:600">Objetivo diario</div>
      <div class="grande">2.000<small>kcal</small></div>
      <div class="macros">
        <div class="macro p"><i></i><b>85 g</b><span>proteína mínima</span></div>
        <div class="macro"><i></i><b>48–69 g</b><span>grasa</span></div>
        <div class="macro"><i></i><b>El resto</b><span>carbohidratos</span></div>
      </div></div>
    <div class="caja" style="margin-top:12px">${filaInfo('plan', 'utensils', `1 de cada: ${miles(C.dia.kmin)}–${miles(C.dia.kmax)} kcal al día`)}${filaInfo('pesar', 'scale', 'Cómo pesar y ajustar')}</div>
    <div class="segmentos" role="tablist">${Object.keys(nom).map(t => `<button type="button" role="tab" data-pestana="${t}" class="${t === pestana ? 'activo' : ''}">${nom[t]}</button>`).join('')}</div>
    ${platos}`;
}

// ---------- Progreso ----------
function vistaProgreso() {
  const d = leer(), sem = semanas(d), hoy = semanaActual();
  const copia = `<h2>Copia de seguridad</h2><div class="caja copia"><h3>Tu historial está en este teléfono</h3><p>Guárdalo de vez en cuando para no perderlo si cambias de móvil.</p>
    <div class="botones"><button type="button" class="boton2" data-copia="guardar">${ico('download')}Guardar copia</button><button type="button" class="boton2" data-copia="recuperar">${ico('upload')}Recuperar</button></div></div>
    <div class="caja" style="margin-top:12px">${filaInfo('copia', 'info', 'Cómo funciona la copia')}</div>`;
  if (!sem.length) {
    return `<div class="barra"><div class="marca">${LOGO}My Gym</div></div><h1>Progreso</h1>
      <div class="caja vacio" style="margin-top:16px">${ico('chart-column')}<h3>Aún no hay entrenos</h3><p>Termina tu primer día y aquí verás tus semanas.</p></div>${copia}`;
  }
  const total = sem.reduce((a, k) => a + hechos(d, k), 0);
  const completas = sem.filter(k => hechos(d, k) === 4).length;
  let racha = 0;
  const orden = [...sem].reverse();
  for (let j = 0; j < orden.length; j++) {
    if (hechos(d, orden[j]) === 4) racha++;
    else if (j === 0 && orden[j] === hoy) continue;
    else break;
  }
  const cerradas = sem.filter(k => k !== hoy);
  const media = cerradas.length ? cerradas.reduce((a, k) => a + hechos(d, k), 0) / cerradas.length : null;
  const nHoy = hechos(d, hoy);
  const filas = orden.map((k, j) => {
    const m = d.semanas[k] || {}, n = hechos(d, k);
    return `<div class="fila"><div><b>Semana ${sem.length - j}</b>${k === hoy ? ' <span class="t3">· en curso</span>' : ''}<br><small>${esc(rango(k))}</small></div>
      <div class="puntos">${RUTINA.map(x => `<i class="${m[x.n] ? 'si' : ''}"></i>`).join('')}<b>${n}/4</b></div></div>`;
  }).join('');
  const pesos = Object.keys(EJ).filter(c => EJ[c].peso && (d.pesos[c] || []).length).map(c => {
    const h = d.pesos[c], ult = h[h.length - 1], dif = Math.round((ult.kg - h[0].kg) * 10) / 10;
    return `<div class="fila"><div><b style="font-size:15px">${esc(EJ[c].nombre)}</b><br><small class="t3">${esc(corta(deClave(ult.fecha)))}</small></div>
      <div style="text-align:right"><b>${num(ult.kg)} kg</b>${dif > 0 ? `<br><span class="sube">+${num(dif)} kg desde el inicio</span>` : ''}</div></div>`;
  }).join('');
  return `<div class="barra"><div class="marca">${LOGO}My Gym</div></div><h1>Progreso</h1>
    <div class="caja hero" style="margin-top:16px">${anillo(nHoy, 4)}
      <div><h3>${sem.length} ${sem.length === 1 ? 'semana' : 'semanas'}</h3><p>${media !== null ? `Media de ${num(Math.round(media * 10) / 10)} días por semana` : 'Tu primera semana'}</p>${chips(d.semanas[hoy] || {})}</div></div>
    <div class="stats">
      <div class="caja stat">${ico('dumbbell')}<b>${total}</b><span>${total === 1 ? 'entreno' : 'entrenos'}</span></div>
      <div class="caja stat">${ico('flame')}<b>${racha}</b><span>${racha === 1 ? 'semana seguida completa' : 'semanas seguidas completas'}</span></div>
      <div class="caja stat">${ico('trophy')}<b>${completas}</b><span>${completas === 1 ? 'semana completa' : 'semanas completas'}</span></div>
      <div class="caja stat">${ico('calendar')}<b>${nHoy}/4</b><span>esta semana</span></div>
    </div>
    <h2>Semana a semana</h2><div class="caja historial">${filas}</div>
    ${pesos ? `<h2>Tus pesos</h2><div class="caja pesos">${pesos}</div>` : ''}
    ${copia}`;
}

// ---------- descanso ----------
let reloj = null, audio = null;
function pitido() {
  try {
    audio = audio || new (window.AudioContext || window.webkitAudioContext)();
    [0, .22].forEach(t => {
      const o = audio.createOscillator(), g = audio.createGain();
      o.frequency.value = 880; o.connect(g); g.connect(audio.destination);
      g.gain.setValueAtTime(.0001, audio.currentTime + t);
      g.gain.exponentialRampToValueAtTime(.25, audio.currentTime + t + .02);
      g.gain.exponentialRampToValueAtTime(.0001, audio.currentTime + t + .18);
      o.start(audio.currentTime + t); o.stop(audio.currentTime + t + .2);
    });
  } catch (e) { /* sin sonido */ }
}
function iniciarDescanso() {
  if (!audio) { try { audio = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { /* */ } }
  const el = document.getElementById('descanso'), out = el.querySelector('output'), fin = Date.now() + DESCANSO_S * 1000;
  clearInterval(reloj);
  el.querySelector('span').textContent = 'Descanso';
  const pinta = () => {
    const r = Math.max(0, Math.ceil((fin - Date.now()) / 1000));
    out.textContent = `${Math.floor(r / 60)}:${dd(r % 60)}`;
    if (r === 0) {
      clearInterval(reloj); pitido(); if (navigator.vibrate) navigator.vibrate([200, 100, 200]);
      el.querySelector('span').textContent = '¡Siguiente serie!';
      setTimeout(() => el.classList.remove('visible'), 2500);
    }
  };
  pinta(); el.classList.add('visible'); reloj = setInterval(pinta, 250);
}
function pararDescanso() { clearInterval(reloj); document.getElementById('descanso').classList.remove('visible'); }

// ---------- copia de seguridad ----------
async function guardarCopia() {
  const texto = JSON.stringify({ app: 'mygym', version: 1, exportado: new Date().toISOString(), datos: leer() }, null, 1);
  const nombre = `mygym-copia-${claveFecha(new Date())}.json`;
  const archivo = new File([texto], nombre, { type: 'application/json' });
  if (navigator.canShare && navigator.canShare({ files: [archivo] })) {
    try { await navigator.share({ files: [archivo], title: 'Copia de My Gym' }); return; } catch (e) { if (e.name === 'AbortError') return; }
  }
  const a = document.createElement('a');
  a.href = URL.createObjectURL(archivo); a.download = nombre; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}
document.getElementById('archivo').addEventListener('change', async e => {
  const f = e.target.files[0]; e.target.value = '';
  if (!f) return;
  try {
    const j = JSON.parse(await f.text());
    if (!['mygym', 'forma'].includes(j.app) || !j.datos || !j.datos.semanas || typeof j.datos.semanas !== 'object') throw new Error('formato');
    if (!confirm('¿Recuperar esta copia? Sustituye lo que hay ahora en el teléfono.')) return;
    guardar(j.datos); pintar(); alert('Copia recuperada.');
  } catch (err) { alert('Ese archivo no es una copia de My Gym.'); }
});

// ---------- navegación ----------
function pintar() {
  const ruta = location.hash.replace(/^#\/?/, '') || 'entreno';
  const [sec, arg] = ruta.split('/');
  let html, activa = sec;
  if (sec === 'dia') { html = vistaDia(Number(arg)); activa = 'entreno'; }
  else if (sec === 'calentamiento') { html = vistaCalentamiento(); activa = 'entreno'; }
  else if (sec === 'comidas') html = vistaComidas();
  else if (sec === 'progreso') html = vistaProgreso();
  else { html = vistaEntreno(); activa = 'entreno'; }
  vista.innerHTML = html;
  document.querySelectorAll('.menu a').forEach(a => a.classList.toggle('activo', a.dataset.seccion === activa));
  animarAnillos(hechos(leer(), semanaActual()));
}
window.addEventListener('hashchange', () => {
  cerrarHoja(); document.getElementById('lupa').hidden = true;
  pintar(); vista.classList.remove('entra'); void vista.offsetWidth; vista.classList.add('entra'); window.scrollTo(0, 0);
});
const repintar = () => { const y = window.scrollY; pintar(); window.scrollTo(0, y); };

document.addEventListener('click', ev => {
  const b = ev.target.closest('button');
  if (!b) return;
  const d = leer(), k = semanaActual();
  if (b.dataset.serie) {
    const dia = b.dataset.dia, c = b.dataset.serie, i = Number(b.dataset.i);
    d.series[k] = d.series[k] || {};
    const reg = d.series[k][dia] = d.series[k][dia] || {};
    const arr = reg[c] = reg[c] || [];
    arr[i] = !arr[i];
    guardar(d);
    if (arr[i]) { if (!b.dataset.sinDescanso) iniciarDescanso(); if (navigator.vibrate) navigator.vibrate(15); }
    repintar();
  } else if (b.dataset.peso) {
    const c = b.dataset.peso, h = d.pesos[c] = d.pesos[c] || [], hoy = claveFecha(new Date());
    const actual = h.length ? h[h.length - 1].kg : 0;
    const kg = Math.max(0, Math.round((actual + Number(b.dataset.cambio)) * 10) / 10);
    if (h.length && h[h.length - 1].fecha === hoy) h[h.length - 1].kg = kg; else h.push({ kg, fecha: hoy });
    if (kg === 0) h.pop();
    if (!h.length) delete d.pesos[c];
    guardar(d); repintar();
  } else if (b.dataset.marcar) {
    (d.semanas[k] = d.semanas[k] || {})[b.dataset.marcar] = new Date().toISOString();
    guardar(d); pararDescanso(); if (navigator.vibrate) navigator.vibrate(30);
    location.hash = '#/entreno';
  } else if (b.dataset.desmarcar) {
    if (!confirm('¿Quitar la marca de hecho de este día?')) return;
    if (d.semanas[k]) { delete d.semanas[k][b.dataset.desmarcar]; if (!Object.keys(d.semanas[k]).length) delete d.semanas[k]; }
    guardar(d); repintar();
  } else if (b.dataset.pestana) {
    pestana = b.dataset.pestana; repintar();
  } else if (b.dataset.hoja) {
    abrirHoja(b.dataset.hoja);
  } else if (b.dataset.copia === 'guardar') {
    guardarCopia();
  } else if (b.dataset.copia === 'recuperar') {
    document.getElementById('archivo').click();
  } else if (b.id === 'saltar') {
    pararDescanso();
  } else if (b.dataset.lupa) {
    const l = document.getElementById('lupa');
    l.querySelector('img').src = b.dataset.lupa; l.querySelector('img').alt = b.dataset.texto;
    l.querySelector('p').textContent = b.dataset.texto; l.hidden = false;
  }
});
document.getElementById('velo').addEventListener('click', cerrarHoja);

// foto ampliada: se cierra tocando o deslizando hacia abajo
(function () {
  const l = document.getElementById('lupa'), img = l.querySelector('img');
  let y0 = null, dy = 0;
  const cerrar = () => { l.hidden = true; img.style.transform = ''; l.style.background = ''; };
  l.addEventListener('click', () => { if (dy < 5) cerrar(); dy = 0; });
  l.addEventListener('touchstart', e => { y0 = e.touches[0].clientY; dy = 0; img.style.transition = 'none'; }, { passive: true });
  l.addEventListener('touchmove', e => {
    if (y0 === null) return;
    dy = Math.max(0, e.touches[0].clientY - y0);
    img.style.transform = `translateY(${dy}px) scale(${1 - dy / 1500})`;
    l.style.background = `rgba(0,0,0,${Math.max(.3, .95 - dy / 400)})`;
  }, { passive: true });
  l.addEventListener('touchend', () => {
    img.style.transition = '';
    if (dy > 90) cerrar(); else { img.style.transform = ''; l.style.background = ''; }
    y0 = null; setTimeout(() => { dy = 0; }, 50);
  });
})();

document.querySelectorAll('.menu a').forEach(a => {
  a.querySelector('.ico').outerHTML = ico({ entreno: 'dumbbell', comidas: 'utensils', progreso: 'chart-column' }[a.dataset.seccion]);
});
document.querySelector('#descanso .ico').outerHTML = ico('timer');

// sin zoom: ni al tocar rápido dos veces ni pellizcando la pantalla (iPhone)
['gesturestart', 'gesturechange'].forEach(t => document.addEventListener(t, e => e.preventDefault(), { passive: false }));
document.addEventListener('touchmove', e => { if (e.touches.length > 1 || (e.scale && e.scale !== 1)) e.preventDefault(); }, { passive: false });
document.addEventListener('dblclick', e => e.preventDefault(), { passive: false });
let ultimoToque = 0;
document.addEventListener('touchend', e => {
  const ahora = Date.now();
  if (ahora - ultimoToque < 350 && !e.target.closest('button, a, summary, input, label, .velo, .lupa, .intro')) e.preventDefault();
  ultimoToque = ahora;
}, { passive: false });

pintar();

if ('serviceWorker' in navigator && location.protocol === 'https:') {
  navigator.serviceWorker.register('sw.js').catch(() => { /* sin modo offline */ });
}
