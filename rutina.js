// Rutina de 4 días. «inicio» = posición de partida, «final» = posición de llegada.
// Fotos: las de free-exercise-db (github.com/yuhonas/free-exercise-db, dominio público), rehechas en local
// con Qwen-Image-Edit-2511 (licencia Apache 2.0) para que sea una mujer, conservando la postura. Uso personal.
// Para cambiar series, repeticiones o un ejercicio: edita este archivo y vuelve a publicar.

const EJ = {
  hipthrust: {
    peso: true, paso: 2.5,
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
    peso: true, paso: 2.5,
    nombre: 'Peso muerto rumano (barra o mancuernas)', foto: 'romanian_deadlift',
    como: [
      'Empieza de pie, con el peso delante de los muslos.',
      'Rodillas un poco dobladas y fijas durante todo el movimiento.',
      'Baja llevando la cadera hacia atrás, con la espalda recta y el peso pegado a las piernas.',
      'Para cuando notes estirar la parte de atrás del muslo (más o menos a media tibia) y sube empujando la cadera hacia delante.',
    ],
  },
  curlfem: {
    peso: true, paso: 2.5,
    nombre: 'Curl femoral sentada en máquina', foto: 'seated_leg_curl',
    como: [
      'Siéntate con la espalda apoyada, las rodillas justo en el borde del asiento y el rodillo de abajo detrás de los tobillos.',
      'Baja el rodillo de arriba hasta que sujete los muslos, sin apretar de más, y agárrate a las asas.',
      'Dobla las rodillas llevando los talones hacia abajo y atrás, todo lo que puedas sin despegar los muslos.',
      'Vuelve despacio hasta casi estirar las piernas, sin dejar caer el peso.',
    ],
    rodilla: 'La rodilla se dobla sin cargar el peso del cuerpo. Empieza con poco peso; si molesta, acorta el recorrido.',
  },
  patada: {
    peso: true, paso: 2.5,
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
  curl: {
    peso: true, paso: 1, porMano: true,
    nombre: 'Curl martillo con mancuernas', foto: 'dumbbell_bicep_curl',
    como: [
      'De pie, una mancuerna en cada mano, brazos estirados y palmas mirando hacia el cuerpo.',
      'Codos pegados al cuerpo y quietos durante todo el movimiento.',
      'Sube las mancuernas doblando los codos, sin balancear el cuerpo.',
      'Baja despacio hasta estirar del todo los brazos. Las palmas siguen mirándose todo el tiempo.',
    ],
  },
  triceps: {
    peso: true, paso: 1,
    nombre: 'Extensión de tríceps con mancuerna por encima de la cabeza', foto: 'standing_dumbbell_triceps_extension',
    como: [
      'De pie o sentada, sujeta una mancuerna con las dos manos por encima de la cabeza.',
      'Baja la mancuerna por detrás de la cabeza doblando solo los codos, que apuntan al techo.',
      'Estira los brazos hasta arriba sin mover los codos ni arquear la espalda.',
    ],
  },
  prensa: {
    peso: true, paso: 5,
    nombre: 'Prensa de piernas con recorrido corto', foto: 'leg_press',
    como: [
      'Espalda y cadera bien apoyadas en el respaldo; pies a la anchura de la cadera, en la mitad de la plataforma.',
      'Baja la plataforma solo hasta que las rodillas queden en ángulo recto, no más.',
      'Empuja con todo el pie hasta casi estirar las piernas, sin bloquear las rodillas.',
      'Las rodillas siguen la dirección de las puntas de los pies, sin irse hacia dentro.',
    ],
    rodilla: 'Recorrido corto a propósito: no bajes de 90°. Empieza con poco peso. Si la rodilla molesta o se hincha al día siguiente, baja el peso o el recorrido.',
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
    como: [
      'Engancha la banda a la barra, mete los pies (o una rodilla) en el lazo de abajo y cuélgate con los brazos estirados. También vale la máquina asistida.',
      'Sube tirando con la espalda hasta que la barbilla pase la barra.',
      'Baja despacio, controlando.',
    ],
  },
  deadbug: {
    nombre: 'Dead bug (versión de piernas)', foto: 'dead_bug',
    como: [
      'Boca arriba, con los brazos estirados hacia el techo y las dos piernas en alto, con las rodillas dobladas (es la foto del inicio).',
      'Pega la zona lumbar al suelo y mantenla pegada todo el tiempo.',
      'Estira una pierna despacio hasta que quede casi rozando el suelo. Los brazos no se mueven.',
      'Vuelve y cambia de pierna. Cuando te salga fácil, baja también el brazo contrario por encima de la cabeza.',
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
    peso: true, paso: 1, porMano: true,
    nombre: 'Subida a cajón bajo (20–30 cm)', foto: 'dumbbell_step_ups',
    como: [
      'De pie frente al cajón, con las manos en la cadera. Al principio, sin peso.',
      'Apoya el pie entero en el cajón.',
      'Sube empujando con el talón. La rodilla mira hacia la punta del pie, nunca hacia dentro.',
      'Baja despacio, primero la pierna de atrás.',
    ],
    rodilla: 'Cajón bajo: cuanto más alto, más trabaja la rodilla.',
    nota: 'En la foto el banco es más alto. Tú usa un cajón de 20–30 cm.',
  },
  zancada: {
    peso: true, paso: 1, porMano: true,
    nombre: 'Zancada hacia atrás (corta)', foto: 'dumbbell_rear_lunge',
    como: [
      'De pie, con las manos en la cadera. Al principio, sin peso; cuando la rodilla responda bien, con una mancuerna en cada mano.',
      'Da un paso corto hacia atrás.',
      'Baja la rodilla de atrás hacia el suelo, sin tocarlo.',
      'La rodilla de delante queda encima del tobillo y el peso va en el talón de delante.',
      'Vuelve empujando con la pierna de delante.',
    ],
    rodilla: 'Hacia atrás carga menos la rodilla que hacia delante.',
  },
  hiper: {
    peso: true, paso: 2.5,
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
  },
  bici: {
    nombre: 'Bicicleta estática', foto: 'recumbent_bike',
    como: ['Coloca el asiento a la distancia en la que, con el pedal en el punto más lejano, la rodilla quede casi estirada.', 'Espalda apoyada en el respaldo y resistencia moderada.'],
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
  },
  circcadera: {
    nombre: 'Círculos de cadera de pie', foto: 'standing_hip_circles',
    como: [
      'De pie, con las manos juntas delante (es la foto del inicio). Si te cuesta el equilibrio, apóyate en una barra o en la pared.',
      'Sube una rodilla al frente, hasta la altura de la cadera (es la foto del final).',
      'Abre la rodilla hacia fuera dibujando un círculo grande y vuelve al centro.',
      'Haz las repeticiones y cambia de pierna.',
    ],
    rodilla: 'La pierna de apoyo queda recta, pero sin echar la rodilla hacia atrás. El movimiento sale de la cadera.',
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
      ['hipthrust', '4 × 8–12'], ['rumano', '3 × 8–12'], ['curlfem', '4 × 10–15'], ['patada', '3 × 10–15 por pierna'],
      ['abduccion', '3 × 15–25'], ['plancha', '3 × 30–45 s'],
    ] }],
  },
  {
    n: 2, titulo: 'Parte de arriba y abdomen', lugar: 'Calistenia y mancuernas',
    bloques: [{ ejercicios: [
      ['flexiones', '4 × hasta 2 antes del fallo'], ['remo', '4 × 8–12'], ['fondos', '3 × 8–12'],
      ['dominada', '3 × 6–8'], ['curl', '3 × 8–12'], ['triceps', '3 × 10–15'],
      ['deadbug', '3 × 8–12 por lado'], ['lateral', '3 × 30 s por lado'],
    ] }],
  },
  {
    n: 3, titulo: 'Glúteo y pierna', lugar: 'Gimnasio',
    bloques: [{ ejercicios: [
      ['prensa', '3 × 10–15'], ['puente1', '3 × 10–15 por pierna'], ['cajon', '3 × 8–12 por pierna'],
      ['zancada', '3 × 8–12 por pierna'], ['hiper', '3 × 10–15'], ['piernas', '3 × 10–15'],
    ] }],
  },
  {
    n: 4, titulo: 'Circuito y cardio', lugar: 'Cuerpo completo',
    bloques: [
      { titulo: 'Circuito · 3 vueltas', vueltas: 3, texto: 'Un ejercicio detrás de otro. Descansa 1–2 minutos al terminar cada vuelta.', ejercicios: [
        ['puente', '× 20'], ['flexiones', '× 10'], ['remo', '× 10'], ['curl', '× 12'], ['triceps', '× 12'], ['plancha', '40 s'],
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
