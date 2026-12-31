// Generado por publicar.js — no editar a mano.
const VERSION = 'mi-entreno-fa3f659b527e';
const ARCHIVOS = ["./","app.js","arranque/arranque-390x844.png","arranque/arranque-393x852.png","arranque/arranque-402x874.png","arranque/arranque-420x912.png","arranque/arranque-430x932.png","arranque/arranque-440x956.png","comidas.js","estilos.css","fotos/arm_circles_0.jpg","fotos/arm_circles_1.jpg","fotos/band_assisted_pull-up_0.jpg","fotos/band_assisted_pull-up_1.jpg","fotos/barbell_hip_thrust_0.jpg","fotos/barbell_hip_thrust_1.jpg","fotos/bench_dips_0.jpg","fotos/bench_dips_1.jpg","fotos/butt_lift_bridge_0.jpg","fotos/butt_lift_bridge_1.jpg","fotos/cat_stretch_0.jpg","fotos/cat_stretch_1.jpg","fotos/dead_bug_0.jpg","fotos/dead_bug_1.jpg","fotos/dumbbell_bicep_curl_0.jpg","fotos/dumbbell_bicep_curl_1.jpg","fotos/dumbbell_rear_lunge_0.jpg","fotos/dumbbell_rear_lunge_1.jpg","fotos/dumbbell_step_ups_0.jpg","fotos/dumbbell_step_ups_1.jpg","fotos/elliptical_trainer_0.jpg","fotos/elliptical_trainer_1.jpg","fotos/flat_bench_lying_leg_raise_0.jpg","fotos/flat_bench_lying_leg_raise_1.jpg","fotos/hyperextensions_back_extensions_0.jpg","fotos/hyperextensions_back_extensions_1.jpg","fotos/inverted_row_0.jpg","fotos/inverted_row_1.jpg","fotos/leg_press_0.jpg","fotos/leg_press_1.jpg","fotos/monster_walk_0.jpg","fotos/monster_walk_1.jpg","fotos/one-legged_cable_kickback_0.jpg","fotos/one-legged_cable_kickback_1.jpg","fotos/plank_0.jpg","fotos/plank_1.jpg","fotos/pushups_0.jpg","fotos/pushups_1.jpg","fotos/recumbent_bike_0.jpg","fotos/recumbent_bike_1.jpg","fotos/romanian_deadlift_0.jpg","fotos/romanian_deadlift_1.jpg","fotos/seated_band_abduction_0.jpg","fotos/seated_band_abduction_1.jpg","fotos/seated_leg_curl_0.jpg","fotos/seated_leg_curl_1.jpg","fotos/side_bridge_0.jpg","fotos/side_bridge_1.jpg","fotos/single_leg_glute_bridge_0.jpg","fotos/single_leg_glute_bridge_1.jpg","fotos/standing_dumbbell_triceps_extension_0.jpg","fotos/standing_dumbbell_triceps_extension_1.jpg","fotos/standing_hip_circles_0.jpg","fotos/standing_hip_circles_1.jpg","fotos/walking_treadmill_0.jpg","fotos/walking_treadmill_1.jpg","fuentes/LICENCIA-ICONOS-LUCIDE.txt","fuentes/Manrope.ttf","fuentes/OFL.txt","iconos.js","iconos/icono-180.png","iconos/icono-192.png","iconos/icono-512.png","intro.js","manifest.webmanifest","rutina.js","index.html"];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(ARCHIVOS)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const url = new URL(e.request.url);
  if (url.origin !== location.origin) return;
  // páginas: primero la red (para coger cambios), si no hay señal, la copia guardada
  if (e.request.mode === 'navigate') {
    e.respondWith(fetch(e.request).catch(() => caches.match('index.html')));
    return;
  }
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(r => r || fetch(e.request)));
});
