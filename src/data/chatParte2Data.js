export function assetUrl(path = '') {
  const cleanPath = path.replace(/^\/+/, '');
  return `${import.meta.env.BASE_URL}${cleanPath}`;
}

export const USER_STICKERS = [
  {
    id: 'stk_u1',
    label: 'Yamete kudasai',
    image: assetUrl('stickers/user_1.webp'),
    audio: assetUrl('audios/stk_user_1.mp3'),
  },
  {
    id: 'ayyyy-severa-loca',
    label: 'ayy severa loca',
    text: 'ayy severa loca',
    image: assetUrl('stickers/user_2.webp'),
    audio: assetUrl('audios/stk_user_2.mp3'),
  },
  {
    id: 'stk_u3',
    label: 'Sticker user 3',
    image: assetUrl('stickers/user_3.gif'),
    audio: assetUrl('audios/stk_user_3.mp3'),
  },
  {
    id: 'stk_u4',
    label: 'Me la comí toda',
    text: 'Me la comí toda',
    image: assetUrl('stickers/user_4.webp'),
    audio: assetUrl('audios/stk_user_4.mp3'),
  },
];

export const SCRIPTED_RULES = [
  // Paso 2 y 3: Tú mandas audio de Alberto puteando (voz.ogg) -> Bot responde "Saquelo 🥵" + sticker yamete kudasai
  {
    triggerType: 'voice',
    triggerValue: 'voz.ogg',
    delayms: 900,
    botText: 'Saquelo 🥵',
    botSticker: assetUrl('stickers/bot_2.webp'),
    botStickerLabel: 'Sticker yamete kudasai',
    botAudio: assetUrl('audios/stk_bot_2.mp3'),
    botImage: null,
  },

  // Paso 4 y 5: Tú mandas "ayy severa loca" + sticker -> Bot responde "siempre" + sticker gay (bot_3.gif)
  {
    triggerType: 'sticker',
    triggerValue: 'ayyyy-severa-loca',
    delayms: 900,
    botText: 'siempre',
    botSticker: assetUrl('stickers/bot_3.gif'),
    botStickerLabel: 'Sticker siempre',
    botAudio: assetUrl('audios/stk_bot_3.mp3'),
    botImage: null,
  },

  // Paso 6: Tú mandas tu tercer sticker (user_3.gif) -> Bot lanza la trampa del fútbol
  {
    triggerType: 'sticker',
    triggerValue: 'stk_u3',
    delayms: 900,
    botText: 'Espera bro, a ti te gusta el fútbol?',
    botSticker: null,
    botAudio: null,
    botImage: null,
  },

  // Paso 7 y 8: Tú respondes "emm si porque bro ?" -> Bot dice "Ay severo cacorroooo" y EDITA su mensaje de arriba
 {
    triggerType: 'text',
    triggerValue: 'emm si porque bro ?',
    matchAny: ['porque bro', 'por que bro', 'emm', 'mmm'],
    delayms: 900,
    botText: 'Ay severo cacorroooo',
    editPreviousBotText: 'Espera bro, a ti te gustan los hombres?',
    botSticker: null,
    botAudio: null,
    botImage: null,
  },
  {
    triggerType: 'text',
    triggerValue: 'Me la comí toda',
    matchAny: ['comi toda', 'me la comi', 'la comi'],
    delayms: 900,
    botText: 'jajajaja Te amo TTstickers pro',
    botSticker: null,
    botAudio: null,
    botImage: null,
  },
  {
    triggerType: 'text',
    triggerValue: 'ufff severa app, el que no lo tenga es gay',
    matchAny: ['severa app', 'no lo tenga', 'no la tenga', 'es gay', 'uff'],
    delayms: 900,
    botText:
      'Que espera para meterse al link de la página y hacer más sticker, muevale cabece guabina https://ttstickers.pro',
    botSticker: null,
    botAudio: null,
    botImage: null,
  },

  {
    triggerType: 'sticker',
    triggerValue: 'stk_u4',
    delayms: 900,
    botText: 'jajajaja Te amo TTstickers pro',
    botSticker: null,
    botAudio: null,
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
    botText: 'Siga escribiendo pendejadas mientras yo sí avanzo el sprint, coma mierda.',
    botSticker: null,
    botAudio: null,
    botImage: null,
  },
];

// Paso 1: Sticker de gemido inicial del chat desestresante
export const INITIAL_BOT_NOTIFICATION = {
  id: 'init-sticker-notification',
  sender: 'bot',
  text: '',
  sticker: assetUrl('stickers/bot_1.webp'),
  stickerLabel: 'Sticker de gemido inicial',
  audio: assetUrl('audios/stk_bot_1.mp3'),
  image: null,
};

export function normalizeText(str = '') {
  return str
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^\w\s.]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function flexNormalize(str = '') {
  return str
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^\w\s.]/g, ' ')
    // Colapsa letras repetidas 3 o más veces (ej. "cacorroooo" -> "cacorro", "ufffff" -> "uff")
    .replace(/(.)\1{2,}/g, '$1$1')
    // Reduce "mmm" / "emmm" a una base fácil de reconocer
    .replace(/\be*m+\b/g, 'emm')
    .replace(/\s+/g, ' ')
    .trim();
}