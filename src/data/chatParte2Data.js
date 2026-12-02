export const USER_STICKERS = [
  {
    id: 'stk_u1',
    label: 'Bug carechimba',
    image: '/stickers/user_1.webp',
    audio: '/audios/stk_user_1.mp3',
  },
  {
    id: 'stk_u2',
    label: 'Gonorrea de código',
    image: '/stickers/user_2.webp',
    audio: '/audios/stk_user_2.mp3',
  },
  {
    id: 'stk_u3',
    label: 'Coma mierda',
    image: '/stickers/user_3.webp',
    audio: '/audios/stk_user_3.mp3',
  },
  {
    id: 'stk_u4',
    label: 'Malparido bug',
    image: '/stickers/user_4.webp',
    audio: '/audios/stk_user_4.mp3',
  },
];

export const SCRIPTED_RULES = [
  // Acto 1: contraataques por sticker del usuario
  {
    triggerType: 'sticker',
    triggerValue: 'stk_u1',
    delayms: 1400,
    botText: 'A llorar a la llorería, carechimba. ¿Ese era su mejor código?',
    botSticker: '/stickers/bot_1.webp',
    botAudio: '/audios/stk_bot_1.mp3',
    botImage: null,
  },
  {
    triggerType: 'sticker',
    triggerValue: 'stk_u2',
    delayms: 1400,
    botText: 'Gonorrea de código el suyo que compila de milagro un viernes a las 5.',
    botSticker: null,
    botAudio: null,
    botImage: null,
  },
  {
    triggerType: 'sticker',
    triggerValue: 'stk_u3',
    delayms: 1400,
    botText: 'Coma mierda usted primero, que lleva tres horas buscando un punto y coma.',
    botSticker: '/stickers/bot_2.webp',
    botAudio: '/audios/stk_bot_2.mp3',
    botImage: null,
  },
  {
    triggerType: 'sticker',
    triggerValue: 'stk_u4',
    delayms: 1400,
    botText: 'Ese malparido bug lo escribió usted dormido, no le eche la culpa al compilador.',
    botSticker: '/stickers/bot_1.webp',
    botAudio: '/audios/stk_bot_1.mp3',
    botImage: null,
  },

  // Acto 2 y 3: declaración a la marca -> respuesta oficial + pantallazo
  {
    triggerType: 'text',
    triggerValue: 'jajaj te amo ttstickers.pro',
    delayms: 1600,
    botText: 'y que tal su app TTStickers - WASticker animado',
    botSticker: null,
    botAudio: null,
    botImage: '/images/app-ttstickers.png',
  },

  // Acto 4: remate elogioso sobre la app
  {
    triggerType: 'text',
    triggerValue: 'ufff chulada de app, el que no la use se esta perdiendo la mitad de la risa',
    delayms: 1400,
    botText: 'De una, parcero. El que no la tenga instalada está perdiendo el tiempo y las risas.',
    botSticker: '/stickers/bot_2.webp',
    botAudio: '/audios/stk_bot_2.mp3',
    botImage: null,
  },
];

export const FALLBACK_RESPONSES = [
  {
    botText: 'Hable bien, carechimba, que el servidor ya está caliente y no tengo paciencia hoy.',
    botSticker: null,
    botAudio: null,
    botImage: null,
  },
  {
    botText: 'Eso suena a excusa de dev junior cuando se cae producción, gonorrea.',
    botSticker: '/stickers/bot_1.webp',
    botAudio: '/audios/stk_bot_1.mp3',
    botImage: null,
  },
  {
    botText: 'Siga escribiendo pendejadas mientras yo sí avanzo el sprint, coma mierda.',
    botSticker: null,
    botAudio: null,
    botImage: null,
  },
];

export function normalizeText(str = '') {
  return str
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^\w\s.]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function assetUrl(path = '') {
  const cleanPath = path.replace(/^\/+/, '');
  return `${import.meta.env.BASE_URL}${cleanPath}`;
}