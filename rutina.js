// Rutina de 4 días. «inicio» = posición de partida, «final» = posición de llegada.
// Fotos: las de free-exercise-db (github.com/yuhonas/free-exercise-db, dominio público), rehechas en local
// con Qwen-Image-Edit-2511 (licencia Apache 2.0) para que sea una mujer, conservando la postura. Uso personal.
// Para cambiar series, repeticiones o un ejercicio: edita este archivo y vuelve a publicar.

const EJ = {
  hipthrust: {
    peso: true,
    nombre: 'Hip thrust con barra o máquina', foto: 'barbell_hip_thrust',
    como: [
      'Espalda alta apoyada en el banco y la barra sobre la cadera, con almohadilla.',
      'Pies a la anchura de la cadera. Arriba, las rodillas quedan en ángulo recto.',
      'Sube apretando los glúteos hasta que el tronco quede recto, de hombros a rodillas.',
      'Barbilla recogida. No arquees la zona lumbar al subir.',
    ],
    rodilla: 'La rodilla casi no se mueve. Si molesta, acerca o aleja un poco los pies.',
  },
  rumano: {
    peso: true,
    nombre: 'Peso muerto rumano (barra o mancuernas)', foto: 'romanian_deadlift',
    como: [
      'Empieza de pie, con el peso delante de los muslos.',
      'Rodillas un poco dobladas y fijas durante todo el movimiento.',
      'Baja llevando la cadera hacia atrás, con la espalda recta y el peso pegado a las piernas.',
      'Para cuando notes estirar la parte de atrás del muslo (más o menos a media tibia) y sube empujando la cadera hacia delante.',
    ],
    nota: 'En la foto empieza desde el suelo. Tú empieza de pie y baja solo hasta donde mantengas la espalda recta.',
  },
  patada: {
    peso: true,
    nombre: 'Patada de glúteo en polea', foto: 'one-legged_cable_kickback',
    como: [
      'Tobillera enganchada a la polea baja. Agárrate a la máquina.',
      'Lleva la pierna hacia atrás y arriba sin arquear la espalda.',
      'Aprieta el glúteo 1 segundo arriba y vuelve despacio.',
    ],
  },
  abduccion: {
    nombre: 'Abducción sentada con banda', foto: 'seated_band_abduction',
    como: [
      'Siéntate en el borde de un banco, espalda recta y pies apoyados en el suelo.',
      'Banda elástica alrededor de los muslos, justo por encima de las rodillas (nunca sobre la rodilla).',
      'Abre las rodillas hacia fuera contra la banda y aguanta 1 segundo.',
      'Vuelve despacio, sin dejar que la banda te cierre de golpe. Si te resulta fácil, usa una banda más dura.',
    ],
    rodilla: 'Fortalece el glúteo medio, que ayuda a que la rodilla no se vaya hacia dentro.',
  },
  plancha: {
    nombre: 'Plancha frontal', tiempo: true, foto: 'plank',
    como: [
      'Antebrazos en el suelo, codos debajo de los hombros.',
      'Cuerpo recto de la cabeza a los talones.',
      'Aprieta abdomen y glúteos. No dejes caer la cadera.',
    ],
  },
  flexiones: {
    nombre: 'Flexiones', foto: 'pushups',
    como: [
      'Manos un poco más abiertas que los hombros y cuerpo recto.',
      'Baja el pecho hasta cerca del suelo y sube empujando.',
      'Si cuesta, apoya las rodillas o pon las manos en un banco.',
    ],
  },
  remo: {
    nombre: 'Remo invertido (barra baja o TRX)', foto: 'inverted_row',
    como: [
      'Colócate debajo de una barra a la altura de la cintura (en la máquina Smith) o agarra el TRX.',
      'Cuerpo recto. Tira del pecho hacia la barra juntando los omóplatos.',
      'Más fácil: barra más alta o pies más cerca.',
    ],
  },
  fondos: {
    nombre: 'Fondos en banco', foto: 'bench_dips',
    como: [
      'Manos en el borde del banco y piernas dobladas (más fácil) o estiradas.',
      'Baja doblando los codos hasta unos 90° y sube.',
      'Hombros lejos de las orejas. Si molesta el hombro, baja menos.',
    ],
  },
  dominada: {
    nombre: 'Dominada asistida (banda o máquina)', foto: 'band_assisted_pull-up',
    encuadre: 'center 10%', // foto vertical: que se vean la barra y las manos
    como: [
      'Engancha la banda a la barra y apoya en ella la rodilla o el pie, o usa la máquina asistida.',
      'Sube hasta que la barbilla pase la barra.',
      'Baja despacio, controlando.',
    ],
    nota: 'En la foto se queda con la barbilla bajo la barra. Tú sube hasta que la barbilla pase la barra; si no llegas, usa una banda más gruesa.',
  },
  deadbug: {
    nombre: 'Dead bug', foto: 'dead_bug',
    como: [
      'Boca arriba, brazos hacia el techo y rodillas dobladas en ángulo recto.',
      'Baja a la vez un brazo y la pierna contraria, sin despegar la zona lumbar del suelo.',
      'Vuelve y cambia de lado.',
    ],
  },
  lateral: {
    nombre: 'Plancha lateral', tiempo: true, foto: 'side_bridge',
    como: [
      'De lado, con el antebrazo debajo del hombro.',
      'Sube la cadera hasta que el cuerpo quede en línea recta.',
      'Más fácil: con las rodillas apoyadas.',
    ],
  },
  puente1: {
    nombre: 'Puente de glúteo a una pierna', foto: 'single_leg_glute_bridge',
    como: [
      'Boca arriba, un pie apoyado y la otra pierna estirada hacia arriba.',
      'Sube la cadera apretando el glúteo de la pierna apoyada.',
      'Baja sin llegar a apoyar del todo y repite.',
    ],
  },
  cajon: {
    peso: true,
    nombre: 'Subida a cajón bajo (20–30 cm)', foto: 'dumbbell_step_ups',
    como: [
      'Apoya el pie entero en el cajón.',
      'Sube empujando con el talón. La rodilla mira hacia la punta del pie, nunca hacia dentro.',
      'Baja despacio. Al principio, sin peso.',
    ],
    rodilla: 'Cajón bajo: cuanto más alto, más trabaja la rodilla.',
    nota: 'En la foto el banco es alto y lleva mancuernas. Tú usa un cajón de 20–30 cm y sin peso al principio.',
  },
  zancada: {
    peso: true,
    nombre: 'Zancada hacia atrás (corta, sin peso)', foto: 'dumbbell_rear_lunge',
    como: [
      'Da un paso corto hacia atrás.',
      'Baja la rodilla de atrás hacia el suelo, sin tocarlo.',
      'La rodilla de delante queda encima del tobillo y el peso va en el talón de delante.',
      'Vuelve empujando con la pierna de delante.',
    ],
    rodilla: 'Hacia atrás carga menos la rodilla que hacia delante.',
    nota: 'En la foto lleva mancuernas. Tú hazla sin peso hasta que la rodilla responda bien.',
  },
  hiper: {
    peso: true,
    nombre: 'Hiperextensión con foco en glúteo', foto: 'hyperextensions_back_extensions',
    como: [
      'Cadera en el borde del acolchado y los pies sujetos.',
      'Baja el tronco con la espalda recta.',
      'Sube apretando los glúteos hasta quedar en línea recta. No pases de ahí ni arquees la espalda.',
    ],
  },
  banda: {
    nombre: 'Caminata lateral con banda elástica', foto: 'monster_walk',
    como: [
      'Banda por encima de las rodillas o en los tobillos.',
      'Rodillas un poco dobladas. Da pasos laterales sin juntar del todo los pies.',
      'Empuja las rodillas hacia fuera durante todo el ejercicio.',
    ],
  },
  piernas: {
    nombre: 'Elevación de piernas tumbada', foto: 'flat_bench_lying_leg_raise',
    como: [
      'Boca arriba en un banco, agarrada a sus lados, junto a la cadera.',
      'Sube las piernas (estiradas o dobladas) hasta la vertical.',
      'Baja despacio, sin que la zona lumbar se arquee.',
      'Cuando sea fácil, pásate a la versión colgada de una barra.',
    ],
  },
  puente: {
    nombre: 'Puente de glúteo en el suelo', foto: 'butt_lift_bridge',
    como: [
      'Boca arriba, rodillas dobladas y pies apoyados.',
      'Sube la cadera apretando los glúteos y aguanta 1 segundo arriba.',
      'Baja despacio.',
    ],
  },
  cinta: {
    nombre: 'Cinta inclinada, caminando', foto: 'walking_treadmill',
    como: ['Inclinación moderada y un ritmo al que puedas hablar.', 'Sin agarrarte a la barra.'],
    nota: 'En la foto apoya la mano en la barra. Tú camina sin agarrarte: si necesitas sujetarte, baja la inclinación o la velocidad.',
  },
  bici: {
    nombre: 'Bicicleta estática', foto: 'recumbent_bike',
    como: ['Sillín a una altura en la que, con el pedal abajo, la rodilla quede casi estirada.', 'Resistencia moderada.'],
    nota: 'En la foto la rodilla va muy doblada. Aleja el asiento hasta que, con el pedal abajo, la pierna quede casi estirada.',
  },
  eliptica: {
    nombre: 'Elíptica', foto: 'elliptical_trainer',
    como: ['Ritmo constante y resistencia moderada.', 'Espalda recta.'],
  },
  gatovaca: {
    nombre: 'Gato-vaca', foto: 'cat_stretch',
    como: [
      'A cuatro patas: manos debajo de los hombros y rodillas debajo de la cadera.',
      'Baja el pecho y deja que la espalda se arquee suave, mirando un poco al frente (vaca).',
      'Después sube la espalda redondeándola y deja caer la cabeza (gato).',
      'Alterna despacio, respirando.',
    ],
    rodilla: 'Las rodillas van apoyadas: si molesta, pon una toalla doblada o una esterilla debajo.',
    nota: 'En las fotos el movimiento es pequeño y mira al suelo. Tú hazlo más amplio, sin forzar.',
  },
  circcadera: {
    nombre: 'Círculos de cadera de pie', foto: 'standing_hip_circles',
    como: [
      'De pie, agarrada a una barra o a la pared, sobre una pierna.',
      'Sube la otra rodilla hasta la altura de la cadera.',
      'Abre la rodilla hacia fuera dibujando un círculo grande y vuelve al centro.',
      'Haz las repeticiones y cambia de pierna.',
    ],
    rodilla: 'La rodilla de apoyo queda un poco doblada, nunca bloqueada. El movimiento sale de la cadera.',
    nota: 'En la foto no se agarra a nada, la pierna de apoyo está estirada y solo se ve la rodilla arriba. Tú agárrate, dobla un poco la rodilla de apoyo y, con la otra arriba, ábrela hacia fuera dibujando el círculo.',
  },
  circbrazos: {
    nombre: 'Círculos de brazos', foto: 'arm_circles',
    como: [
      'De pie, brazos estirados a los lados a la altura de los hombros.',
      'Dibuja círculos pequeños hacia delante y ve haciéndolos más grandes.',
      'Después, lo mismo hacia atrás.',
    ],
  },
};

const CALENTAMIENTO = {
  n: 'c', titulo: 'Calentamiento', lugar: '8–10 minutos',
  bloques: [
    { titulo: 'Activar el cuerpo · 5 minutos', elige: true, texto: 'Elige una. Ritmo suave: tienes que poder hablar sin ahogarte.', ejercicios: [
      ['bici', '5 min'], ['eliptica', '5 min'],
    ] },
    { titulo: 'Movilidad y activación · 1 vuelta', texto: 'Uno detrás de otro, sin descanso. Todo suave: si algo duele, no lo fuerces.', ejercicios: [
      ['gatovaca', '× 8 lentos'], ['circcadera', '× 8 por pierna'], ['circbrazos', '× 10 adelante y 10 atrás'],
      ['puente', '× 12'], ['banda', '× 10 pasos por lado'], ['deadbug', '× 6 por lado'],
    ] },
  ],
};

const RUTINA = [
  {
    n: 1, titulo: 'Glúteo con pesas', lugar: 'Gimnasio',
    bloques: [{ ejercicios: [
      ['hipthrust', '4 × 8–12'], ['rumano', '3 × 10'], ['patada', '3 × 12 por pierna'],
      ['abduccion', '3 × 15'], ['plancha', '3 × 30–45 s'],
    ] }],
  },
  {
    n: 2, titulo: 'Parte de arriba y abdomen', lugar: 'Calistenia',
    bloques: [{ ejercicios: [
      ['flexiones', '4 × hasta 2 antes del fallo'], ['remo', '4 × 8–12'], ['fondos', '3 × 10–12'],
      ['dominada', '3 × 6–8'], ['deadbug', '3 × 10 por lado'], ['lateral', '3 × 30 s por lado'],
    ] }],
  },
  {
    n: 3, titulo: 'Glúteo y pierna', lugar: 'Gimnasio',
    bloques: [{ ejercicios: [
      ['puente1', '3 × 10 por pierna'], ['cajon', '3 × 10 por pierna'], ['zancada', '3 × 8 por pierna'],
      ['hiper', '3 × 12'], ['banda', '3 × 15 pasos por lado'], ['piernas', '3 × 10'],
    ] }],
  },
  {
    n: 4, titulo: 'Circuito y cardio', lugar: 'Cuerpo completo',
    bloques: [
      { titulo: 'Circuito · 3 vueltas', vueltas: 3, texto: 'Un ejercicio detrás de otro. Descansa 1–2 minutos al terminar cada vuelta.', ejercicios: [
        ['puente', '× 20'], ['flexiones', '× 10'], ['remo', '× 10'], ['plancha', '40 s'],
      ] },
      { titulo: 'Cardio · 25–30 minutos', elige: true, texto: 'Elige uno. La natación también vale.', ejercicios: [
        ['cinta', '25–30 min'], ['bici', '25–30 min'], ['eliptica', '25–30 min'],
      ] },
    ],
  },
];

window.EJ = EJ;
window.RUTINA = RUTINA;
window.CALENTAMIENTO = CALENTAMIENTO;
