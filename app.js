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
  d.tiempos = d.tiempos || {}; // { ejercicio: [{ s, fecha }] } mejor tiempo de cada día (planchas)
  d.cuerpo = d.cuerpo || [];   // [{ kg, fecha }] peso corporal
  if (typeof d.meta !== 'number') d.meta = null;  // peso corporal objetivo (opcional)
  d.medidas = Array.isArray(d.medidas) ? d.medidas : [];  // [{ fecha, cintura, cadera, brazo, muslo }] en cm
  d.tope = d.tope && typeof d.tope === 'object' ? d.tope : {};  // { ejercicio: { fecha, si, kg } } ¿llegó al tope del rango?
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
// la última sesión terminada, mirando todas las semanas: { n, iso } o null
function ultimaSesion(d) {
  let ult = null;
  for (const k of Object.keys(d.semanas)) for (const [n, iso] of Object.entries(d.semanas[k] || {})) {
    const t = typeof iso === 'string' && iso.length >= 10 ? new Date(iso).getTime() : NaN;
    if (!isNaN(t) && RUTINA.some(x => String(x.n) === String(n)) && (!ult || t > ult.t)) ult = { n: Number(n), iso, t };
  }
  return ult;
}
// la sesión que toca: la siguiente a la última terminada (después del 4 vuelve el 1),
// saltando las que ya están hechas esta semana. null si la semana ya tiene las 4.
function sesionQueToca(d) {
  const m = d.semanas[semanaActual()] || {}, ult = ultimaSesion(d);
  const desde = ult ? RUTINA.findIndex(x => x.n === ult.n) + 1 : 0;
  for (let i = 0; i < RUTINA.length; i++) {
    const dia = RUTINA[(desde + i) % RUTINA.length];
    if (!m[dia.n]) return dia;
  }
  return null;
}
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
function contar(d, dia, sem = semanaActual()) {
  const reg = ((d.series[sem] || {})[dia.n]) || {};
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
    <li>Nada de sentadillas con peso ni zancadas hacia delante con peso: es lo que te dolía. Tampoco saltos ni correr en asfalto.</li>
    <li>La rodilla se fortalece trabajándola con cuidado, no dejándola quieta: por eso está la prensa con recorrido corto.</li></ul>`],
  nivel: ['Cómo subir de nivel', `<p>Cada ejercicio tiene un rango, por ejemplo <b>8–12</b>. Haz cada serie hasta que te queden 1 o 2 repeticiones antes de no poder más, con buena técnica.</p>
    <p>Cuando llegues al <b>número más alto en todas las series</b>, la app te propone subir el peso la próxima vez. Si no llegas, intenta una repetición más.</p>
    <p>En los ejercicios sin peso, sube repeticiones o usa una banda más fuerte.</p>`],
  pasos: ['Pasos', '<p>Con tu trabajo de pie ya caminas de sobra. No hace falta sumar pasos: gastarías más energía de la que el plan repone.</p>'],
  plan: ['Cómo armar el día', `<p>Elige 1 desayuno, 1 almuerzo, 1 comida y 1 merienda. Cualquier combinación cumple el objetivo.</p>
    <p>Cualquier día sale entre 2.400 y 2.600 kcal: un poco más de lo que gastas, para que subas de peso ganando músculo con la menor grasa posible.</p>
    <p>La proteína sale entre 114 y 125 g, repartida en las cuatro comidas: lo que recomienda una revisión de 2026 para personas delgadas que entrenan (la guía de 2023 llega a 2,2 g por kilo). Más no suma músculo y te quitaría hambre para el resto.</p>
    <p><b>Creatina:</b> 3–5 g al día, con agua o en el batido. Es de los suplementos con más evidencia en mujeres que entrenan. Si notas algo raro, déjala y consúltalo.</p>`],
  pesar: ['Cómo pesar', `<ul>
    <li><b>Carne, pollo, pescado y camarones:</b> en crudo.</li>
    <li><b>Arroz, frijoles y garbanzos:</b> ya cocidos. Debajo de cada uno tienes su peso en crudo, aproximado.</li>
    <li><b>1 huevo grande</b> ≈ 50 g sin cáscara.</li>
    <li><b>Aceite:</b> 1 cucharada = 13,5 g · 1 cucharadita = 4,5 g.</li>
    <li>Las cantidades son para ti. Para otra persona cambian.</li></ul>
    <p style="margin-top:12px"><b>Para ajustar:</b> pésate una vez por semana, en ayunas, y apúntalo en Progreso. La meta es subir entre el 0,25 y el 0,5 % de tu peso por semana: Progreso te dice cuánto es en gramos. Con dos semanas de pesos, Progreso te avisa si vas lenta o demasiado rápido y cuánto arroz o boniato añadir o quitar (unos 100 g cocidos, una sola vez hasta el próximo pesaje).</p>`],
  fuentes: ['De dónde salen las cifras', `<ul>
    <li><b>Alimentos:</b> USDA FoodData Central (SR Legacy).</li>
    <li><b>Calorías:</b> fórmula oficial de 2023 de las National Academies de EE. UU. (nivel «activa»), con tu edad, altura y peso, más un superávit pequeño para subir de peso sin sumar grasa de más (Helms, 2023).</li>
    <li><b>Proteína:</b> entre 1,6 y 2,4 g por kilo al día, más cerca del máximo si eres delgada (Naddafha, 2026), repartida cada 3–4 horas (Sims, 2023).</li>
    <li><b>Ritmo de subida:</b> 0,25–0,5 % del peso por semana (Helms, 2023; en ese estudio había pocas mujeres).</li>
    <li><b>Creatina:</b> guía de 2023 de la ISSN para mujeres (Sims, 2023).</li>
    <li><b>Grasa:</b> entre el 25 % y el 33 % de las calorías, dentro del rango clásico del 20–35 %. Un informe de 2024 de las National Academies propone revisar ese rango y aún no hay cifra nueva.</li></ul>
    <p class="pie">Es una guía general. Si tienes alguna condición médica, valídala con un profesional.</p>`],
  medir: ['Cómo medirte', `<p><b>Cuándo:</b> una vez cada 4 semanas, por la mañana, en ayunas y antes de entrenar, siempre igual. De pie, relajada, con ropa fina o sin ropa, y con la cinta recta y pegada a la piel, sin apretar.</p>
    <p><b>Cintura:</b> justo encima del hueso de la cadera, al final de soltar el aire normal, sin meter tripa. Usa siempre ese mismo sitio.</p>
    <p><b>Cadera:</b> por la parte más saliente del glúteo, con los pies juntos.</p>
    <p><b>Brazo:</b> el derecho, colgando relajado, a mitad de camino entre el hombro y el codo.</p>
    <p><b>Muslo:</b> el derecho, de pie con el peso en las dos piernas, a mitad de camino entre la ingle y la rodilla.</p>
    <p>Mide cada una dos veces y apunta la media. Lo que importa es cómo cambia: si sube la cadera y la cintura se queda igual o baja, vas ganando músculo donde quieres.</p>`],
  copia: ['Copia de seguridad', `<p><b>No tienes que hacer nada para guardar.</b> Cada serie, cada kilo, cada tiempo de plancha y cada peso que apuntas se guarda al momento en este teléfono, y sigue ahí aunque cierres la app.</p>
    <p>Lo único que no aguanta es que borres la app o cambies de teléfono. Para eso está la copia: <b>Guardar copia</b> crea un archivo con todo tu historial, que puedes guardar en Archivos o mandarte por WhatsApp. Con hacerla una vez al mes basta.</p>
    <p>En el teléfono nuevo, abre la app, toca <b>Recuperar</b> y elige ese archivo: vuelve todo como estaba.</p>`],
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
  const sig = sesionQueToca(d);
  const nSem = semanas(d).length || 1;
  const sesiones = RUTINA.map(dia => {
    const h = m[dia.n];
    const toca = sig && sig.n === dia.n;
    return `<a class="sesion${toca ? ' toca' : ''}" href="#/dia/${dia.n}"><img src="fotos/${PORTADA[dia.n]}.jpg" alt="" loading="lazy">
      <div class="cont"><div><div class="num">DÍA ${dia.n}${toca ? '<span class="toca-et">TE TOCA</span>' : ''}</div><h3>${esc(dia.titulo)}</h3></div>
      <div class="meta">${h ? ico('check') + 'Hecho el ' + esc(cuando(h).split(' ')[0]) : `${nEjercicios(dia)} ejercicios · ${esc(dia.lugar)}`}</div></div></a>`;
  }).join('');
  return `<div class="barra"><div class="marca">${LOGO}My Gym</div><div class="fecha">Semana ${nSem} · ${esc(rango(k))}</div></div>
    <h1>Tu semana</h1>
    <div class="caja hero" style="margin-top:16px">${anillo(n, 4)}
      <div><h3>${n === 4 ? 'Semana completa' : `${n} de 4 sesiones`}</h3>
      <p>${n === 4 ? 'Descansa. El lunes empieza otra.' : `${4 - n === 1 ? 'Queda 1' : 'Quedan ' + (4 - n)} para cerrarla.`}</p>${chips(m)}</div></div>
    <h2>Antes de entrenar</h2>${enlaceCalentamiento(d)}
    ${sig ? `<a class="cta" href="#/dia/${sig.n}">${ico('zap')}<div class="txt"><b>Te toca: día ${sig.n}</b><small>${esc(sig.titulo)}</small></div>${ico('arrow-right')}</a>` : ''}
    <h2>Sesiones</h2><div class="sesiones">${sesiones}</div>
    <h2>Guía</h2>
    <div class="caja">${filaInfo('rodilla', 'heart-pulse', 'Cuida tu rodilla')}${filaInfo('nivel', 'trophy', 'Cómo subir de nivel')}${filaInfo('pasos', 'footprints', 'Pasos: con tu trabajo ya cumples')}</div>`;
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
    const pk = clavePeso(dia, x.clave);
    const h = d.pesos[pk] || [], hoy = claveFecha(new Date()), paso = e.paso || 2.5;
    const actual = h.length ? h[h.length - 1] : null;
    const anterior = [...h].reverse().find(p => p.fecha !== hoy);
    const kg = actual ? actual.kg : 0;
    // subir de nivel: si la última vez llegó al tope del rango en todas las series, hoy toca subir el peso
    const t = d.tope[x.clave], hi = topeRango(x.s), hoyKg = actual && actual.fecha === hoy ? actual.kg : null;
    let consejo = '';
    if (t && t.fecha !== hoy && hi && !enCircuito) {
      const sube = Math.round((t.kg + paso) * 10) / 10;
      consejo = t.si
        ? (hoyKg !== null && hoyKg >= sube ? `<div class="sube-aviso ok">${ico('check')}Hoy subes a ${num(hoyKg)} kg. Si no llegas a ${hi.lo} repeticiones, vuelve a ${num(t.kg)} kg.</div>`
          : `<div class="sube-aviso">${ico('trophy')}<span>La última vez llegaste a ${hi.hi}. <b>Hoy prueba con ${num(sube)} kg.</b></span><button type="button" data-fijar="${x.clave}" data-kg="${sube}">Usar ${num(sube)} kg</button></div>`)
        : `<div class="sube-aviso suave">${ico('zap')}Mismo peso que la última vez: intenta una repetición más en cada serie.</div>`;
    }
    peso = `<div class="peso">${ico('weight')}<div class="txt"><b>Peso${e.porMano ? ' <span class="t3">· cada mancuerna</span>' : ''}</b><small>${anterior ? `Última vez: <span class="nw">${num(anterior.kg)} kg</span> · <span class="nw">${esc(corta(deClave(anterior.fecha)))}</span>` : 'Apunta el que uses hoy'}</small></div>
      <div class="control"><button type="button" data-peso="${pk}" data-cambio="-${paso}" aria-label="Menos peso">−</button><output>${kg ? num(kg) + ' kg' : '— kg'}</output><button type="button" data-peso="${pk}" data-cambio="${paso}" aria-label="Más peso">+</button></div></div>${consejo}`;
    // al terminar todas las series de hoy con peso apuntado: ¿llegó al tope?
    if (completo && hi && !enCircuito && hoyKg) {
      peso += t && t.fecha === hoy
        ? `<div class="tope-resp">${ico(t.si ? 'trophy' : 'check')}${t.si ? `¡Bien! La próxima vez la app te propondrá ${num(Math.round((t.kg + paso) * 10) / 10)} kg.` : 'Apuntado. La próxima vez, con el mismo peso, intenta una repetición más.'}<button type="button" class="cambiar" data-tope="borrar" data-clave="${x.clave}">Cambiar</button></div>`
        : `<div class="tope"><p>¿Llegaste a <b>${hi.hi} repeticiones</b> en todas las series, con buena técnica${e.rodilla ? ' y sin molestia en la rodilla' : ''}?</p>
          <div class="tope-botones"><button type="button" data-tope="no" data-clave="${x.clave}">No</button><button type="button" class="si" data-tope="si" data-clave="${x.clave}">Sí</button></div></div>`;
    }
  }
  return `<article class="caja ejercicio">
    <div class="top"><div class="orden${completo ? ' ok' : ''}">${completo ? ico('check') : i}</div><div><h3>${esc(e.nombre)}</h3><div class="objetivo">${esc(x.s)}</div></div></div>
    <div class="carrusel">${['Inicio', 'Final'].map((t, j) => `<figure><button type="button" data-lupa="fotos/${esc(e.foto)}_${j}.jpg" data-texto="${esc(e.nombre)} · ${t}">
      <img src="fotos/${esc(e.foto)}_${j}.jpg" alt="${esc(e.nombre)}, ${t.toLowerCase()}" loading="lazy"${e.encuadre ? ` style="object-position:${esc(e.encuadre)}"` : ''}></button><figcaption>${t}</figcaption></figure>`).join('')}</div>
    <div class="series"><span class="etq">${etiqueta}</span>${Array.from({ length: x.n }, (_, s) => `<button type="button" class="serie${reg[s] ? ' si' : ''}" data-serie="${x.clave}" data-i="${s}" data-dia="${dia.n}"${suelto ? ' data-sin-descanso="1"' : ''} aria-label="${suelto ? 'Hecho' : (enCircuito ? 'Vuelta' : 'Serie') + ' ' + (s + 1)}">${reg[s] ? ico('check') : suelto ? '' : s + 1}</button>`).join('')}</div>
    ${peso}${e.tiempo ? tarjetaCrono(d, dia, x) : ''}
    <details class="tecnica"><summary>${ico('chevron-right', 'flecha')}Cómo se hace${e.rodilla || e.nota ? `<span class="marca-aviso">${[e.rodilla && 'Rodilla', e.nota && 'Ojo foto'].filter(Boolean).join(' · ')}</span>` : ''}</summary>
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

// los kilos del circuito del día 4 se guardan aparte: suelen ser menos que en el día 2
const clavePeso = (dia, clave) => dia.bloques && dia.bloques.some(b => b.vueltas && b.ejercicios.some(([c]) => c === clave)) ? clave + '@circuito' : clave;
// rango de repeticiones de un ejercicio («3 × 8–12 por pierna» → { lo: 8, hi: 12 })
const topeRango = s => { const m = /×\s*(\d+)\s*–\s*(\d+)\b(?!\s*(?:s|min)\b)/.exec(s); return m ? { lo: Number(m[1]), hi: Number(m[2]) } : null; };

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
  const sig = sesionQueToca(d);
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
      <span class="prot"><span class="nw">${num(o.prot)} g proteína</span> · <span class="nw">${num(o.carb)} g carbohidratos</span> · <span class="nw">${num(o.grasa)} g grasa</span></span>
      <ul class="ing">${o.items.map(it => `<li><div>${esc(it.nombre)}${it.medida || it.crudo ? `<small>${esc([it.medida, it.crudo].filter(Boolean).join(' · '))}</small>` : ''}</div><b>${it.g} ${/leche/i.test(it.nombre) ? 'ml' : 'g'}</b></li>`).join('')}</ul>
    </article>`).join('');
  return `<div class="barra"><div class="marca">${LOGO}My Gym</div><button type="button" class="btn-ico" data-hoja="fuentes" aria-label="De dónde salen las cifras">${ico('info')}</button></div>
    <h1>Comidas</h1>
    <div class="caja kcal" style="margin-top:16px"><div class="t2" style="font-size:14px;font-weight:600">Objetivo diario</div>
      <div class="grande">2.400–2.600<small>kcal</small></div>
      <div class="macros">
        <div class="macro p"><i></i><b>114 g</b><span>proteína mínima</span></div>
        <div class="macro"><i></i><b>70–95 g</b><span>grasa</span></div>
        <div class="macro"><i></i><b>El resto</b><span>carbohidratos</span></div>
      </div></div>
    <div class="caja" style="margin-top:12px">${filaInfo('plan', 'utensils', `1 de cada: ${miles(C.dia.kmin)}–${miles(C.dia.kmax)} kcal al día`)}${filaInfo('pesar', 'scale', 'Cómo pesar y ajustar')}</div>
    <div class="segmentos" role="tablist">${Object.keys(nom).map(t => `<button type="button" role="tab" data-pestana="${t}" class="${t === pestana ? 'activo' : ''}">${nom[t]}</button>`).join('')}</div>
    ${platos}`;
}

// ---------- Progreso ----------
// gráfica de una sola serie: línea de 2 px, puntos tocables, primer y último valor rotulados
function grafica(puntos, unidad, fmt = v => num(v)) {
  if (puntos.length < 2) return '';
  const W = 320, H = 96, P = { l: 6, r: 6, t: 22, b: 18 };
  const t0 = deClave(puntos[0].fecha).getTime(), t1 = deClave(puntos[puntos.length - 1].fecha).getTime();
  const vs = puntos.map(p => p.v), lo = Math.min(...vs), hi = Math.max(...vs), rango = hi - lo || 1;
  const X = p => P.l + (t1 === t0 ? (W - P.l - P.r) / 2 : (deClave(p.fecha).getTime() - t0) / (t1 - t0) * (W - P.l - P.r));
  const Y = v => P.t + (1 - (v - lo) / rango) * (H - P.t - P.b);
  const xy = puntos.map(p => [X(p), Y(p.v)]);
  const linea = xy.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)},${y.toFixed(1)}`).join('');
  const area = `${linea}L${xy[xy.length - 1][0].toFixed(1)},${H - P.b}L${xy[0][0].toFixed(1)},${H - P.b}Z`;
  const rot = (i, ancla) => `<text x="${xy[i][0].toFixed(1)}" y="${(xy[i][1] - 9).toFixed(1)}" text-anchor="${ancla}" class="g-val">${esc(fmt(puntos[i].v))}</text>`;
  return `<svg class="grafica" viewBox="0 0 ${W} ${H}" role="img" aria-label="Evolución de ${esc(fmt(puntos[0].v))} a ${esc(fmt(puntos[puntos.length - 1].v))}">
    <line x1="${P.l}" x2="${W - P.r}" y1="${H - P.b}" y2="${H - P.b}" class="g-base"/>
    <path d="${area}" class="g-area"/><path d="${linea}" class="g-linea"/>
    ${xy.map(([x, y], i) => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="4" class="g-marca${i === xy.length - 1 ? ' ult' : ''}"/>`).join('')}
    ${xy.map(([x, y], i) => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="14" class="g-punto" data-g="${esc(fmt(puntos[i].v))} · ${esc(corta(deClave(puntos[i].fecha)))}"/>`).join('')}
    ${rot(0, 'start')}${rot(xy.length - 1, 'end')}
    <text x="${P.l}" y="${H - 3}" class="g-fecha">${esc(corta(deClave(puntos[0].fecha)))}</text>
    <text x="${W - P.r}" y="${H - 3}" text-anchor="end" class="g-fecha">${esc(corta(deClave(puntos[puntos.length - 1].fecha)))}</text></svg>`;
}
// ritmo de subida: mira las últimas 2–4 semanas y lo compara con 0,25–0,5 % del peso por semana
function ritmoPeso(d) {
  const c = d.cuerpo; if (c.length < 2) return '';
  const ult = c[c.length - 1], tUlt = deClave(ult.fecha).getTime();
  if (d.meta && d.meta < c[0].kg) return '';  // la meta es bajar: esta regla es para subir
  const dias = p => (tUlt - deClave(p.fecha).getTime()) / 864e5;
  const ref = c.find(p => dias(p) >= 14 && dias(p) <= 28) || [...c].reverse().find(p => dias(p) >= 14);  // la más antigua de las últimas 4 semanas
  if (!ref) return `<p class="ritmo">${ico('calendar')}Con dos semanas de pesos te diré si vas al ritmo bueno.</p>`;
  // todo redondeado a 10 g antes de comparar, para que la cifra que se ve y el mensaje nunca se contradigan
  const r10 = x => Math.round(x * 100) / 100;
  const porSem = r10((ult.kg - ref.kg) / ((tUlt - deClave(ref.fecha).getTime()) / 6048e5));
  const lo = r10(ult.kg * 0.0025), hi = r10(ult.kg * 0.005), g = x => `${Math.round(x * 100) * 10} g`, g0 = x => `${Math.round(x * 100) * 10}`;
  if (d.meta && ult.kg >= d.meta) return '';
  const ajusta = porSem < lo || porSem > hi;
  const txt = porSem < 0
    ? `<b>Estás bajando</b> (${g(porSem)} por semana). Añade unos 100 g de arroz o boniato cocido al almuerzo, una sola vez, y espera al próximo pesaje.`
    : porSem < lo
      ? `<b>Vas más lento de lo ideal</b> (+${g(porSem)} por semana). Añade unos 100 g de arroz o boniato cocido al almuerzo, una sola vez, y espera al próximo pesaje.`
      : porSem > hi
        ? `<b>Subes muy rápido</b> (+${g(porSem)} por semana): parte puede ser grasa. Quita unos 100 g de arroz o boniato cocido del almuerzo, una sola vez.`
        : `<b>Vas al ritmo bueno</b> (+${g(porSem)} por semana). Sigue igual.`;
  return `<p class="ritmo${ajusta ? ' ajusta' : ' bien'}">${ico(ajusta ? 'info' : 'check')}<span>${txt}<small>Lo ideal para ti: ${g0(lo)}–${g(hi)} por semana.</small></span></p>`;
}
// peso corporal: verde si va hacia la meta; sin meta, en gris (subir o bajar no es bueno ni malo de por sí)
const difCuerpo = (dif, meta, base) => dif === 0 ? `<span class="igual">igual</span>`
  : `<span class="${meta && (meta >= base ? dif > 0 : dif < 0) ? 'sube' : 'igual'}">${dif > 0 ? '+' : ''}${num(dif)} kg</span>`;
const signo = (dif, u) => dif > 0 ? `<span class="sube">+${num(dif)} ${u}</span>` : dif < 0 ? `<span class="baja">${num(dif)} ${u}</span>` : `<span class="igual">igual</span>`;

function vistaProgreso() {
  const d = leer(), sem = semanas(d), hoy = semanaActual();
  const cab = `<div class="barra"><div class="marca">${LOGO}My Gym</div></div><h1>Progreso</h1>`;

  // peso corporal
  const c = d.cuerpo, ult = c[c.length - 1], ini = c[0];
  const cuerpo = `<h2>Tu peso corporal</h2><div class="caja evol">
    ${ult ? `<div class="evol-cab"><div><b class="grande">${num(ult.kg)} kg</b><small>${c.length > 1 ? `Empezaste en ${num(ini.kg)} kg · ${esc(corta(deClave(ini.fecha)))}` : `Apuntado el ${esc(corta(deClave(ult.fecha)))}`}</small></div>
      <div class="evol-dif">${c.length > 1 ? difCuerpo(Math.round((ult.kg - ini.kg) * 10) / 10, d.meta, ini.kg) : ''}</div></div>
      ${grafica(c.map(p => ({ fecha: p.fecha, v: p.kg })), 'kg', v => `${num(v)} kg`)}
      ${d.meta ? (() => { const fal = Math.round((d.meta - ult.kg) * 10) / 10, base = ini.kg, tot = d.meta - base, pct = tot ? Math.max(0, Math.min(100, (ult.kg - base) / tot * 100)) : 100;
        return `<div class="meta-peso"><div class="linea"><span>Meta: ${num(d.meta)} kg</span><span>${Math.abs(fal) < 0.05 || (d.meta >= base ? fal <= 0 : fal >= 0) ? '¡Conseguida!' : `Faltan ${num(Math.abs(fal))} kg por ${fal > 0 ? 'subir' : 'bajar'}`}</span></div><div class="barra-avance"><i style="width:${pct}%"></i></div></div>`; })() : ''}`
    : `<div class="evol-vacio">${ico('scale')}<p>Apunta tu peso una vez por semana, en ayunas, y aquí verás cómo cambia.${d.meta ? ` Tu meta: ${num(d.meta)} kg.` : ''}</p></div>`}
    ${ritmoPeso(d)}
    <button type="button" class="boton2 ancho" data-cuerpo="abrir">${ico('scale')}${ult && ult.fecha === claveFecha(new Date()) ? 'Cambiar el peso de hoy' : 'Apuntar el peso de hoy'}</button></div>`;

  // medidas: cada una con su primera y su última; cadera, brazo y muslo suben = bien; cintura baja = bien
  const M = d.medidas, mUlt = M[M.length - 1], { toca, dias: diasDesde } = tocaMedir(d);
  const tiles = MEDIDAS.map(([k, nom, mejor]) => {
    const h = M.filter(x => typeof x[k] === 'number'), a0 = h[0], a1 = h[h.length - 1];
    if (!a1) return `<div class="medida vacia"><span>${esc(nom)}</span><b>—</b><small>Sin medir</small></div>`;
    const dif = Math.round((a1[k] - a0[k]) * 10) / 10, bien = mejor === 'sube' ? dif > 0 : dif < 0;
    return `<div class="medida"><span>${esc(nom)}</span><b>${num(a1[k])}<em>cm</em></b>
      <small>${h.length > 1 ? `<i class="${dif === 0 ? 'igual' : bien ? 'sube' : 'igual'}">${dif > 0 ? '+' : ''}${dif === 0 ? 'igual' : num(dif) + ' cm'}</i> desde ${esc(corta(deClave(a0.fecha)))}` : esc(corta(deClave(a1.fecha)))}</small></div>`;
  }).join('');
  const medidas = `<h2>Tus medidas</h2><div class="caja evol">
    ${mUlt ? `<div class="medidas">${tiles}</div>` : `<div class="evol-vacio">${ico('ruler')}<p>Mide cintura, cadera, brazo y muslo una vez al mes. Si sube la cadera y la cintura se queda igual o baja, vas ganando músculo donde quieres.</p></div>`}
    ${mUlt && !toca ? `<p class="medir-prox">Próxima medición en ${MEDIR_CADA - diasDesde} ${MEDIR_CADA - diasDesde === 1 ? 'día' : 'días'}.</p>
      <button type="button" class="enlace-cal" data-medidas="calendario">${ico('calendar')}Recordármelo en el Calendario</button>
      <p class="cal-nota">Si no se abre: en Recordatorios, crea «Medidas» para el ${esc(corta(proximaMedida(d)))} y en Repetir › Personalizado elige cada 4 semanas.</p>` : ''}
    <button type="button" class="boton2 ancho" data-medidas="abrir">${ico('ruler')}${mUlt && mUlt.fecha === claveFecha(new Date()) ? 'Cambiar las medidas de hoy' : 'Apuntar medidas'}</button>
    <div style="margin-top:4px">${filaInfo('medir', 'info', 'Cómo medirte')}</div></div>`;

  // fuerza (kilos) y resistencia (planchas)
  const fila = (nombre, h, u, fmt) => {
    const a0 = h[0], a1 = h[h.length - 1];
    return `<div class="evol-fila"><div class="evol-cab"><div><b>${esc(nombre)}</b><small>${h.length > 1 ? `De ${esc(fmt(a0.v))} (${esc(corta(deClave(a0.fecha)))}) a ${esc(fmt(a1.v))}` : `${esc(fmt(a1.v))} · ${esc(corta(deClave(a1.fecha)))} · con dos días verás la gráfica`}</small></div>
      <div class="evol-dif">${h.length > 1 ? signo(Math.round((a1.v - a0.v) * 10) / 10, u) : ''}</div></div>${grafica(h, u, fmt)}</div>`;
  };
  // cada ejercicio con peso; si también está en el circuito del día 4, ese va en su propia gráfica
  const fuerza = Object.keys(EJ).filter(k => EJ[k].peso).flatMap(k => [[k, EJ[k].nombre], [k + '@circuito', EJ[k].nombre.split(' (')[0] + ' · circuito']])
    .filter(([pk]) => (d.pesos[pk] || []).length)
    .map(([pk, nom]) => fila(nom, d.pesos[pk].map(p => ({ fecha: p.fecha, v: p.kg })), 'kg', v => `${num(v)} kg`)).join('');
  const resist = Object.keys(EJ).filter(k => EJ[k].tiempo && (d.tiempos[k] || []).length)
    .map(k => fila(EJ[k].nombre, d.tiempos[k].map(p => ({ fecha: p.fecha, v: p.s })), 's', v => segundos(v))).join('');

  // historial de entrenos
  const sesiones = [];
  for (const k of Object.keys(d.semanas)) for (const [n, iso] of Object.entries(d.semanas[k])) {
    const DIA = RUTINA.find(x => String(x.n) === n); if (!DIA) continue;
    const f = claveFecha(new Date(iso)), { tot, hech } = contar(d, DIA, k);
    const kilos = seriesDia(DIA).map(x => [x.clave, (d.pesos[clavePeso(DIA, x.clave)] || []).find(p => p.fecha === f)]).filter(([, p]) => p).map(([c2, p]) => `${EJ[c2].nombre.split(' (')[0]} ${num(p.kg)} kg`);
    const tiempos = seriesDia(DIA).map(x => [x.clave, (d.tiempos[x.clave] || []).find(p => p.fecha === f)]).filter(([, p]) => p).map(([c2, p]) => `${EJ[c2].nombre} ${segundos(p.s)}`);
    sesiones.push({ iso, html: `<div class="fila"><div class="ses-dia">D${DIA.n}</div><div class="ses-txt"><b>${esc(DIA.titulo)}</b><small>${esc(cuando(iso))} · ${hech} de ${tot} series</small>${kilos.length || tiempos.length ? `<small class="t3">${esc([...kilos, ...tiempos].join(' · '))}</small>` : ''}</div></div>` });
  }
  sesiones.sort((x, y) => y.iso.localeCompare(x.iso));

  const copia = `<h2>Copia de seguridad</h2><div class="caja copia"><h3>Todo esto se guarda solo, en este teléfono</h3><p>Lo que marcas se guarda al momento. La copia es un archivo extra por si cambias de móvil o borras la app.</p>
    <div class="botones"><button type="button" class="boton2" data-copia="guardar">${ico('download')}Guardar copia</button><button type="button" class="boton2" data-copia="recuperar">${ico('upload')}Recuperar</button></div></div>
    <div class="caja" style="margin-top:12px">${filaInfo('copia', 'info', 'Cómo funciona la copia')}</div>`;

  let historial = '', resumen = `<div class="caja vacio" style="margin-top:16px">${ico('chart-column')}<h3>Aún no hay entrenos</h3><p>Cuando completes tu primer día, aquí verás tu evolución.</p></div>`;
  if (sem.length) {
    const total = sem.reduce((t, k) => t + hechos(d, k), 0), completas = sem.filter(k => hechos(d, k) === 4).length;
    let racha = 0; const orden = [...sem].reverse();
    for (let j = 0; j < orden.length; j++) { if (hechos(d, orden[j]) === 4) racha++; else if (j === 0 && orden[j] === hoy) continue; else break; }
    const cerradas = sem.filter(k => k !== hoy), media = cerradas.length ? cerradas.reduce((t, k) => t + hechos(d, k), 0) / cerradas.length : null, nHoy = hechos(d, hoy);
    const filas = orden.map((k, j) => { const m = d.semanas[k] || {}, n = hechos(d, k);
      return `<div class="fila"><div><b>Semana ${sem.length - j}</b>${k === hoy ? ' <span class="t3">· en curso</span>' : ''}<br><small>${esc(rango(k))}</small></div>
        <div class="puntos">${RUTINA.map(x => `<i class="${m[x.n] ? 'si' : ''}"></i>`).join('')}<b>${n}/4</b></div></div>`; }).join('');
    resumen = `<div class="caja hero" style="margin-top:16px">${anillo(nHoy, 4)}
        <div><h3>${sem.length} ${sem.length === 1 ? 'semana' : 'semanas'}</h3><p>${media !== null ? `Media de ${num(Math.round(media * 10) / 10)} días por semana` : 'Tu primera semana'}</p>${chips(d.semanas[hoy] || {})}</div></div>
      <div class="stats">
        <div class="caja stat">${ico('dumbbell')}<b>${total}</b><span>${total === 1 ? 'entreno' : 'entrenos'}</span></div>
        <div class="caja stat">${ico('flame')}<b>${racha}</b><span>${racha === 1 ? 'semana seguida completa' : 'semanas seguidas completas'}</span></div>
        <div class="caja stat">${ico('trophy')}<b>${completas}</b><span>${completas === 1 ? 'semana completa' : 'semanas completas'}</span></div>
        <div class="caja stat">${ico('calendar')}<b>${nHoy}/4</b><span>esta semana</span></div></div>
`;
    historial = `${sesiones.length ? `<h2>Tus entrenos</h2><div class="caja historial sesiones-lista">${sesiones.slice(0, 8).map(x => x.html).join('')}${sesiones.length > 8 ? `<details class="mas"><summary>${sesiones.length - 8 === 1 ? 'Ver el anterior' : `Ver los ${sesiones.length - 8} anteriores`}</summary>${sesiones.slice(8).map(x => x.html).join('')}</details>` : ''}</div>` : ''}
      <h2>Semana a semana</h2><div class="caja historial">${filas}</div>`;
  }
  return `${cab}${resumen}${cuerpo}${medidas}
    ${fuerza ? `<h2>Fuerza · kilos por ejercicio</h2><div class="caja evol-lista">${fuerza}</div>` : `<h2>Fuerza · kilos por ejercicio</h2><div class="caja evol"><div class="evol-vacio">${ico('weight')}<p>Apunta los kilos en cada ejercicio con peso y aquí verás cuánto vas subiendo.</p></div></div>`}
    ${resist ? `<h2>Resistencia · planchas</h2><div class="caja evol-lista">${resist}</div>` : ''}
    ${historial}
    ${copia}`;
}

// ---------- medidas: se apuntan en una hoja ----------
const MEDIDAS = [['cintura', 'Cintura', 'baja', 40, 150], ['cadera', 'Cadera', 'sube', 60, 170], ['brazo', 'Brazo', 'sube', 15, 60], ['muslo', 'Muslo', 'sube', 30, 100]];
const MEDIR_CADA = 28;  // días entre mediciones
// ¿toca medirse? Sí si nunca se ha medido o si hace 28 días o más. El aviso no se quita hasta que apunte las medidas.
function tocaMedir(d) {
  const ult = d.medidas[d.medidas.length - 1];
  if (!ult) return { toca: true, dias: null };
  // días de calendario: medianoche de hoy menos el día de la última medición (no la hora actual)
  const hoy0 = new Date(); hoy0.setHours(0, 0, 0, 0);
  const dias = Math.round((hoy0 - deClave(ult.fecha)) / 864e5);
  return { toca: dias >= MEDIR_CADA, dias };
}
function avisoMedir(d) {
  const t = tocaMedir(d);
  if (!t.toca) return '';
  return `<button type="button" class="aviso-medir" data-medidas="abrir">${ico('ruler')}<span class="txt"><b>Día de apuntar las medidas</b><small>${t.dias === null ? 'Apunta las primeras: así verás cómo cambia tu cuerpo.' : `Hace ${t.dias} días de la última vez. Son 2 minutos.`}</small></span>${ico('chevron-right')}</button>`;
}
function accionMedidas(b) {
  const d = leer(), hoy = claveFecha(new Date());
  if (b.dataset.medidas === 'abrir') {
    const ult = d.medidas[d.medidas.length - 1], deHoy = ult && ult.fecha === hoy ? ult : null;
    document.getElementById('hoja').innerHTML = `<div class="asa"></div><h3>Tus medidas de hoy</h3>
      <p>En centímetros. Si una no la mides, déjala vacía. Cómo medir cada una: en «Cómo medirte».</p>
      ${MEDIDAS.map(([k, nom]) => `<label class="campo"><span>${esc(nom)}</span><input id="in-${k}" type="text" inputmode="decimal" autocomplete="off" placeholder="${ult && typeof ult[k] === 'number' ? num(ult[k]) : ''}" value="${deHoy && typeof deHoy[k] === 'number' ? num(deHoy[k]) : ''}"><em>cm</em></label>`).join('')}
      <p class="error" id="medidas-error" hidden></p>
      <button type="button" class="cta" data-medidas="guardar">${ico('check')}<div class="txt"><b>Guardar</b></div></button>
      ${d.medidas.length ? `<button type="button" class="boton2 ancho" data-medidas="quitar" style="margin-top:12px">${ico('rotate-ccw')}Quitar las últimas (${esc(corta(deClave(ult.fecha)))})</button>` : ''}`;
    document.getElementById('velo').classList.add('visible');
    document.getElementById('hoja').classList.add('visible');
    return;
  }
  if (b.dataset.medidas === 'calendario') { recordatorioCalendario(d); return; }
  if (b.dataset.medidas === 'quitar') {
    if (!confirm('¿Quitar las últimas medidas apuntadas?')) return;
    d.medidas.pop(); guardar(d); cerrarHoja(); repintar(); return;
  }
  const err = document.getElementById('medidas-error'), nueva = { fecha: hoy };
  for (const [k, nom, , min, max] of MEDIDAS) {
    const t = document.getElementById('in-' + k).value.trim().replace(',', '.');
    if (t === '') continue;
    const v = Number(t);
    if (!isFinite(v) || v < min || v > max) { err.textContent = `${nom}: escribe una medida en centímetros entre ${min} y ${max}.`; err.hidden = false; return; }
    nueva[k] = Math.round(v * 10) / 10;
  }
  if (Object.keys(nueva).length === 1) { err.textContent = 'Escribe al menos una medida.'; err.hidden = false; return; }
  const ult = d.medidas[d.medidas.length - 1];
  if (ult && ult.fecha === hoy) d.medidas[d.medidas.length - 1] = nueva; else d.medidas.push(nueva);
  guardar(d); cerrarHoja(); repintar(); avisar('Medidas guardadas');
}

// archivo de Calendario (.ics) con el día de la próxima medición y aviso a las 9 de la mañana
function proximaMedida(d) {
  const ult = d.medidas[d.medidas.length - 1];
  const f = ult ? deClave(ult.fecha) : new Date(); f.setDate(f.getDate() + MEDIR_CADA);
  return f;
}
function icsMedidas(d) {
  const f = proximaMedida(d);
  const g = new Date(f); g.setDate(g.getDate() + 1);
  const dia = x => claveFecha(x).replace(/-/g, '');
  const ahora = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '');
  return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//My Gym//ES', 'CALSCALE:GREGORIAN', 'BEGIN:VEVENT',
    `UID:medidas-${dia(f)}@mygymfit.github.io`, `DTSTAMP:${ahora}`, `DTSTART;VALUE=DATE:${dia(f)}`, `DTEND;VALUE=DATE:${dia(g)}`,
    'SUMMARY:Día de apuntar las medidas', 'DESCRIPTION:Abre My Gym y apunta tus medidas. Son 2 minutos.',
    'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:Día de apuntar las medidas', 'TRIGGER:PT9H', 'END:VALARM',
    'END:VEVENT', 'END:VCALENDAR', ''].join('\r\n');
}
async function recordatorioCalendario(d) {
  const texto = icsMedidas(d), nombre = 'medidas-my-gym.ics';
  try {
    const archivo = new File([texto], nombre, { type: 'text/calendar' });
    if (navigator.canShare && navigator.canShare({ files: [archivo] })) { await navigator.share({ files: [archivo], title: 'Día de apuntar las medidas' }); return; }
  } catch (e) { if (e && e.name === 'AbortError') return; }
  const a = document.createElement('a');
  a.href = 'data:text/calendar;charset=utf-8,' + encodeURIComponent(texto); a.download = nombre;
  document.body.appendChild(a); a.click(); a.remove();
  avisar('Abre el archivo para añadirlo al Calendario');
}

// ---------- peso corporal: se apunta en una hoja ----------
function accionCuerpo(b) {
  const d = leer(), hoy = claveFecha(new Date());
  if (b.dataset.cuerpo === 'abrir') {
    const ult = d.cuerpo[d.cuerpo.length - 1];
    document.getElementById('hoja').innerHTML = `<div class="asa"></div><h3>Tu peso de hoy</h3>
      <p>Mejor una vez por semana, por la mañana y en ayunas, para que sea comparable.</p>
      <label class="campo"><span>Peso</span><input id="in-peso" type="text" inputmode="decimal" autocomplete="off" placeholder="${ult ? num(ult.kg) : ''}" value="${ult && ult.fecha === hoy ? num(ult.kg) : ''}"><em>kg</em></label>
      <label class="campo"><span>Meta (opcional)</span><input id="in-meta" type="text" inputmode="decimal" autocomplete="off" placeholder="Sin meta" value="${d.meta ? num(d.meta) : ''}"><em>kg</em></label>
      <p class="error" id="cuerpo-error" hidden></p>
      <button type="button" class="cta" data-cuerpo="guardar">${ico('check')}<div class="txt"><b>Guardar</b></div></button>
      ${d.cuerpo.length ? `<button type="button" class="boton2 ancho" data-cuerpo="quitar" style="margin-top:12px">${ico('rotate-ccw')}Quitar el último (${num(ult.kg)} kg · ${esc(corta(deClave(ult.fecha)))})</button>` : ''}`;
    document.getElementById('velo').classList.add('visible');
    document.getElementById('hoja').classList.add('visible');
    return;
  }
  if (b.dataset.cuerpo === 'quitar') {
    if (!confirm('¿Quitar el último peso apuntado?')) return;
    d.cuerpo.pop(); guardar(d); cerrarHoja(); repintar(); return;
  }
  const leerKg = id => { const v = document.getElementById(id).value.trim().replace(',', '.'); return v === '' ? null : Number(v); };
  const kg = leerKg('in-peso'), meta = leerKg('in-meta'), err = document.getElementById('cuerpo-error');
  const malo = v => v !== null && (!isFinite(v) || v < 30 || v > 200);
  if (kg === null && meta === null && d.meta === null) { err.textContent = 'Escribe tu peso.'; err.hidden = false; return; }
  if (malo(kg) || malo(meta)) { err.textContent = 'Escribe un peso entre 30 y 200 kg.'; err.hidden = false; return; }
  if (kg !== null) {
    const r = Math.round(kg * 10) / 10, ult = d.cuerpo[d.cuerpo.length - 1];
    if (ult && ult.fecha === hoy) ult.kg = r; else d.cuerpo.push({ kg: r, fecha: hoy });
  }
  d.meta = meta === null ? null : Math.round(meta * 10) / 10;
  guardar(d); cerrarHoja(); repintar(); avisar(kg !== null ? 'Peso guardado' : meta !== null ? 'Meta guardada' : 'Meta quitada');
}

// tocar un punto de la gráfica enseña su valor y su fecha
document.addEventListener('click', ev => {
  const p = ev.target.closest('.g-punto');
  if (p) avisar(p.dataset.g);
});

// ---------- cronómetro (planchas): cuenta hacia arriba, sin límite ----------
// la hora de inicio se guarda, así el tiempo es exacto aunque se bloquee la pantalla
let crono = null;  // { clave, dia, t0, lado }
let cronoReloj = null, wake = null;
const mmss = s => s >= 3600 ? `${Math.floor(s / 3600)}:${dd(Math.floor(s / 60) % 60)}:${dd(s % 60)}` : `${Math.floor(s / 60)}:${dd(s % 60)}`;
const segundos = s => s < 60 ? `${s} s` : s < 3600 ? `${mmss(s)} min` : `${mmss(s)} h`;
const objetivos = s => (/(\d+)\s*(?:–\s*(\d+))?\s*s\b/.exec(s) || []).slice(1).filter(Boolean).map(Number);
// lado 1 hecho y falta el otro (solo vale el mismo día)
const ladoPendiente = clave => localStorage.getItem('mygym.crono-lado') === clave + '|' + claveFecha(new Date());
function tarjetaCrono(d, dia, x) {
  const h = d.tiempos[x.clave] || [], mejor = h.length ? h.reduce((a, b) => (b.s > a.s ? b : a)) : null;
  const activo = crono && crono.clave === x.clave && crono.dia === String(dia.n);
  const lados = /por lado/.test(x.s), obj = objetivos(x.s);
  const t = activo ? Math.floor((Date.now() - crono.t0) / 1000) : 0;
  return `<div class="crono${activo ? ' en-marcha' : ''}" data-crono-caja="${x.clave}" data-crono-dia="${dia.n}">
    <div class="cr-info"><span class="etq">${ico('timer')}${lados ? `Lado ${activo ? crono.lado : (ladoPendiente(x.clave) ? 2 : 1)} de 2` : 'Cronómetro'}</span>
      <output class="cr-t">${mmss(t)}</output>
      ${obj.length ? `<small>Objetivo ${obj.length === 2 ? `${obj[0]}–${obj[1]} s` : segundos(obj[0])}${lados ? ' por lado' : ''}</small>` : ''}${mejor ? `<small class="cr-mejor">Tu mejor: ${segundos(mejor.s)}</small>` : ''}</div>
    <div class="cr-botones">${activo
      ? `<button type="button" class="cr-quitar" data-crono="cancelar" aria-label="Cancelar sin guardar">${ico('rotate-ccw')}</button><button type="button" class="cr-btn parar" data-crono="parar">Parar</button>`
      : `<button type="button" class="cr-btn" data-crono="iniciar" data-clave="${x.clave}" data-dia="${dia.n}" data-lados="${lados ? 1 : 0}">Empezar</button>`}</div></div>`;
}
function pintaCrono() {
  if (!crono) return;
  const caja = document.querySelector(`[data-crono-caja="${crono.clave}"][data-crono-dia="${crono.dia}"]`);
  const t = Math.floor((Date.now() - crono.t0) / 1000);
  if (caja) caja.querySelector('.cr-t').textContent = mmss(t);
  if (crono.obj.includes(t) && crono.avisado !== t) { crono.avisado = t; pitido(); if (navigator.vibrate) navigator.vibrate(120); }
}
async function despierto(si) {  // que la pantalla no se apague durante la plancha (si el teléfono lo permite)
  try {
    if (si && 'wakeLock' in navigator && !wake) wake = await navigator.wakeLock.request('screen');
    if (!si && wake) { await wake.release(); wake = null; }
  } catch (e) { wake = null; }
}
function cronoAccion(b) {
  const d = leer(), k = semanaActual();
  if (b.dataset.crono === 'iniciar') {
    if (!audio) { try { audio = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { /* */ } }
    pararDescanso();
    const dia = RUTINA.find(x => String(x.n) === b.dataset.dia);
    const bloque = dia.bloques.find(bl => bl.ejercicios.some(([c]) => c === b.dataset.clave));
    const s = bloque.ejercicios.find(([c]) => c === b.dataset.clave)[1];
    const lados = b.dataset.lados === '1';
    crono = { clave: b.dataset.clave, dia: b.dataset.dia, t0: Date.now(), lado: lados && ladoPendiente(b.dataset.clave) ? 2 : 1, lados, obj: objetivos(s) };
    localStorage.setItem('mygym.crono', JSON.stringify(crono));
    clearInterval(cronoReloj); cronoReloj = setInterval(pintaCrono, 200); despierto(true);
  } else if (b.dataset.crono === 'cancelar') {
    crono = null; localStorage.removeItem('mygym.crono'); clearInterval(cronoReloj); despierto(false);
  } else if (b.dataset.crono === 'parar' && crono) {
    const t = Math.floor((Date.now() - crono.t0) / 1000), { clave, dia } = crono;
    clearInterval(cronoReloj); despierto(false); localStorage.removeItem('mygym.crono');
    if (t < 1) { crono = null; avisar('Muy corto: no se ha guardado'); repintar(); return; }
    {
      const h = d.tiempos[clave] = d.tiempos[clave] || [], hoy = claveFecha(new Date());
      const ult = h[h.length - 1];
      if (ult && ult.fecha === hoy) ult.s = Math.max(ult.s, t); else h.push({ s: t, fecha: hoy });
    }
    if (crono.lados && crono.lado === 1) {  // primer lado: falta el otro para cerrar la serie
      crono = null; guardar(d); localStorage.setItem('mygym.crono-lado', clave + '|' + claveFecha(new Date()));
      avisar(`Lado 1: ${segundos(t)}. Ahora el otro lado.`);
    } else {
      crono = null; localStorage.removeItem('mygym.crono-lado');
      d.series[k] = d.series[k] || {};
      const reg = d.series[k][dia] = d.series[k][dia] || {}, arr = reg[clave] = reg[clave] || [];
      const DIA = RUTINA.find(x => String(x.n) === dia), n = seriesDia(DIA).find(x => x.clave === clave).n;
      const i = Array.from({ length: n }, (_, j) => j).find(j => !arr[j]);
      guardar(d);
      if (i !== undefined) { arr[i] = true; guardar(d); if (!comprobarDia(d, dia)) { iniciarDescanso(); avisar(`${segundos(t)} guardado · serie ${i + 1} hecha`); } }
      else avisar(`${segundos(t)} guardado`);
      if (navigator.vibrate) navigator.vibrate(30);
    }
  }
  repintar();
}

// ---------- guardar el día solo: al marcar la última serie queda como hecho ----------
function comprobarDia(d, dia) {
  if (!/^\d+$/.test(String(dia))) return;  // el calentamiento no cuenta
  const k = semanaActual(), DIA = RUTINA.find(x => String(x.n) === String(dia));
  const { tot, hech } = contar(d, DIA);
  if (tot && hech === tot && !(d.semanas[k] || {})[DIA.n]) {
    (d.semanas[k] = d.semanas[k] || {})[DIA.n] = new Date().toISOString();
    guardar(d); pararDescanso();
    avisar(`Día ${DIA.n} completado y guardado`);
    if (navigator.vibrate) navigator.vibrate([40, 60, 40]);
    return true;
  }
  return false;
}
// una vez: los días de esta semana que ya tenían todas las series hechas se guardan como hechos
(function () {
  const d = leer();
  if (d.autoGuardado) return;
  const k = semanaActual();
  for (const DIA of RUTINA) {
    const { tot, hech } = contar(d, DIA);
    if (tot && hech === tot && !(d.semanas[k] || {})[DIA.n]) {
      const fechas = seriesDia(DIA).flatMap(x => (d.pesos[x.clave] || []).map(p => p.fecha)).filter(f => f >= k).sort();
      const f = fechas.length ? deClave(fechas[fechas.length - 1]) : new Date();
      f.setHours(12); (d.semanas[k] = d.semanas[k] || {})[DIA.n] = f.toISOString();
    }
  }
  d.autoGuardado = true; guardar(d);
})();

(function () {
  try {
    const c = JSON.parse(localStorage.getItem('mygym.crono') || 'null');
    if (c && c.t0 && Date.now() - c.t0 < 6 * 3600e3) { crono = c; cronoReloj = setInterval(pintaCrono, 200); despierto(true); }
    else localStorage.removeItem('mygym.crono');
  } catch (e) { localStorage.removeItem('mygym.crono'); }
})();

let avisoT;
function avisar(t) {
  const el = document.getElementById('aviso'); el.textContent = t; el.classList.add('visible');
  clearTimeout(avisoT); avisoT = setTimeout(() => el.classList.remove('visible'), 2600);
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
  // aviso de medidas: arriba en todas las pantallas, sin forma de cerrarlo hasta que las apunte
  const dm = leer(), aviso = avisoMedir(dm), ancla = vista.querySelector('.cabecera, .barra');
  if (aviso && ancla) ancla.insertAdjacentHTML('afterend', aviso);
  const tabProg = document.querySelector('.menu a[data-seccion="progreso"]');
  if (tabProg) tabProg.classList.toggle('punto', !!aviso);
  try { if (navigator.setAppBadge) { if (aviso) navigator.setAppBadge(1).catch(() => {}); else navigator.clearAppBadge().catch(() => {}); } } catch (e) { /* sin globo en el icono */ }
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
    // si no tocó el peso hoy, el que se ve (el de la última vez) queda apuntado como el de hoy
    const DIA = RUTINA.find(x => String(x.n) === String(dia));
    if (arr[i] && DIA && EJ[c] && EJ[c].peso) {
      const pk = clavePeso(DIA, c), h = d.pesos[pk], hoy = claveFecha(new Date());
      if (h && h.length && h[h.length - 1].fecha !== hoy) h.push({ kg: h[h.length - 1].kg, fecha: hoy });
    }
    guardar(d);
    if (arr[i]) { if (navigator.vibrate) navigator.vibrate(15); if (!comprobarDia(d, dia) && !b.dataset.sinDescanso) iniciarDescanso(); }
    repintar();
  } else if (b.dataset.peso) {
    const c = b.dataset.peso, h = d.pesos[c] = d.pesos[c] || [], hoy = claveFecha(new Date());
    const actual = h.length ? h[h.length - 1].kg : 0;
    const kg = Math.max(0, Math.round((actual + Number(b.dataset.cambio)) * 10) / 10);
    if (h.length && h[h.length - 1].fecha === hoy) h[h.length - 1].kg = kg; else h.push({ kg, fecha: hoy });
    if (kg === 0) h.pop();
    if (!h.length) delete d.pesos[c];
    guardar(d); repintar();
  } else if (b.dataset.fijar) {
    const c = b.dataset.fijar, h = d.pesos[c] = d.pesos[c] || [], hoy = claveFecha(new Date()), kg = Number(b.dataset.kg);
    if (h.length && h[h.length - 1].fecha === hoy) h[h.length - 1].kg = kg; else h.push({ kg, fecha: hoy });
    guardar(d); repintar(); avisar(`Peso puesto: ${num(kg)} kg`);
  } else if (b.dataset.tope) {
    const c = b.dataset.clave, hoy = claveFecha(new Date());
    if (b.dataset.tope === 'borrar') { const t = d.tope[c]; if (t && t.fecha === hoy) delete d.tope[c]; }
    else { const h = d.pesos[c] || [], ult = h[h.length - 1]; if (ult) d.tope[c] = { fecha: hoy, si: b.dataset.tope === 'si', kg: ult.kg }; }
    guardar(d); repintar();
  } else if (b.dataset.marcar) {
    (d.semanas[k] = d.semanas[k] || {})[b.dataset.marcar] = new Date().toISOString();
    guardar(d); pararDescanso(); if (navigator.vibrate) navigator.vibrate(30);
    location.hash = '#/entreno';
  } else if (b.dataset.desmarcar) {
    if (!confirm('¿Quitar la marca de hecho de este día?')) return;
    if (d.semanas[k]) { delete d.semanas[k][b.dataset.desmarcar]; if (!Object.keys(d.semanas[k]).length) delete d.semanas[k]; }
    guardar(d); repintar();
  } else if (b.dataset.crono) {
    cronoAccion(b);
  } else if (b.dataset.cuerpo) {
    accionCuerpo(b);
  } else if (b.dataset.medidas) {
    accionMedidas(b);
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
