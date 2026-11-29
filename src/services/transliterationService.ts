// Hinglish (Roman) to Devanagari (Hindi) Transliteration Service
// Supports:
// 1. Offline Engine (instant phonetic rules + curated dictionary, preserves [00:05] and [pause: 2s] tags)
// 2. Online Engine (Google Input Tools API + Gemini Server Fallback for 100% contextual accuracy)

const COMMON_DICTIONARY: Record<string, string> = {
  zameen: 'ज़मीन',
  jameen: 'ज़मीन',
  ke: 'के',
  ki: 'की',
  ka: 'का',
  ko: 'को',
  mein: 'में',
  me: 'में',
  main: 'मैं',
  mai: 'मैं',
  hoon: 'हूँ',
  hun: 'हूँ',
  hu: 'हूँ',
  hai: 'है',
  hain: 'हैं',
  tha: 'था',
  thi: 'थी',
  the: 'थे',
  ek: 'एक',
  chhota: 'छोटा',
  chhoti: 'छोटी',
  chhote: 'छोटे',
  sa: 'सा',
  si: 'सी',
  se: 'से',
  beej: 'बीज',
  chupchaap: 'चुपचाप',
  chupchap: 'चुपचाप',
  pada: 'पड़ा',
  padi: 'पड़ी',
  pade: 'पड़े',
  phir: 'फिर',
  fir: 'फिर',
  use: 'उसे',
  usne: 'उसने',
  uska: 'उसका',
  uski: 'उसकी',
  uske: 'उसके',
  unhe: 'उन्हें',
  paani: 'पानी',
  pani: 'पानी',
  aur: 'और',
  dhoop: 'धूप',
  dhup: 'धूप',
  mili: 'मिली',
  mila: 'मिला',
  mile: 'मिले',
  dheere: 'धीरे',
  dhire: 'धीरे',
  woh: 'वह',
  wo: 'वह',
  vah: 'वह',
  yeh: 'यह',
  ye: 'यह',
  nanhe: 'नन्हे',
  nanha: 'नन्हा',
  nanhi: 'नन्ही',
  paudhe: 'पौधे',
  paudha: 'पौधा',
  badal: 'बदल',
  gaya: 'गया',
  gayi: 'गई',
  gaye: 'गए',
  andar: 'अंदर',
  bahar: 'बाहर',
  upar: 'ऊपर',
  neeche: 'नीचे',
  niche: 'नीचे',
  garam: 'गर्म',
  mitti: 'मिट्टी',
  par: 'पर',
  pe: 'पे',
  jab: 'जब',
  tab: 'तब',
  ab: 'अब',
  kab: 'कब',
  baarish: 'बारिश',
  barish: 'बारिश',
  pehli: 'पहली',
  pehla: 'पहला',
  pehle: 'पहले',
  boond: 'बूँद',
  bund: 'बूँद',
  giri: 'गिरी',
  gira: 'गिरा',
  toh: 'तो',
  to: 'तो',
  poori: 'पूरी',
  puri: 'पूरी',
  poora: 'पूरा',
  pura: 'पूरा',
  meethi: 'मीठी',
  mithi: 'मीठी',
  sondhi: 'सोंधी',
  khushboo: 'खुशबू',
  khushbu: 'खुशबू',
  uth: 'उठ',
  khadi: 'खड़ी',
  khada: 'खड़ा',
  hui: 'हुई',
  hua: 'हुआ',
  hue: 'हुए',
  andheri: 'अंधेरी',
  andhera: 'अँधेरा',
  andhere: 'अँधेरे',
  raat: 'रात',
  din: 'दिन',
  subah: 'सुबह',
  shaam: 'शाम',
  jugnu: 'जुगनू',
  nikla: 'निकला',
  nikli: 'निकली',
  kaha: 'कहा',
  bola: 'बोला',
  boli: 'बोली',
  chaand: 'चाँद',
  chand: 'चाँद',
  suraj: 'सूरज',
  sooraj: 'सूरज',
  nahi: 'नहीं',
  nahin: 'नहीं',
  na: 'ना',
  is: 'इस',
  us: 'उस',
  kisi: 'किसी',
  koi: 'कोई',
  kuch: 'कुछ',
  kuchh: 'कुछ',
  musaafir: 'मुसाफ़िर',
  musafir: 'मुसाफ़िर',
  raah: 'राह',
  raasta: 'रास्ता',
  raaste: 'रास्ते',
  zaroor: 'ज़रूर',
  jarur: 'ज़रूर',
  roshan: 'रोशन',
  kar: 'कर',
  karke: 'करके',
  kiya: 'किया',
  sakta: 'सकता',
  sakti: 'सकती',
  sakte: 'सकते',
  pahadon: 'पहाड़ों',
  pahad: 'पहाड़',
  god: 'गोद',
  nikal: 'निकल',
  nadi: 'नदी',
  ne: 'ने',
  sagar: 'सागर',
  samundar: 'समुंदर',
  taraf: 'तरफ़',
  daud: 'दौड़',
  lagayi: 'लगाई',
  chattanein: 'चट्टानें',
  aayi: 'आईं',
  aaya: 'आया',
  aaye: 'आए',
  rawani: 'रवानी',
  kabhi: 'कभी',
  ruki: 'रुकी',
  ruka: 'रुका',
  kahaani: 'कहानी',
  kahani: 'कहानी',
  aawaz: 'आवाज़',
  dil: 'दिल',
  pyaar: 'प्यार',
  pyar: 'प्यार',
  duniya: 'दुनिया',
  zindagi: 'ज़िंदगी',
  jindagi: 'ज़िंदगी',
  waqt: 'वक़्त',
  wakt: 'वक़्त',
  hawa: 'हवा',
  aasman: 'आसमान',
  aasmaan: 'आसमान',
  ped: 'पेड़',
  phool: 'फूल',
  jangal: 'जंगल',
  jungle: 'जंगल',
  sher: 'शेर',
  raja: 'राजा',
  rani: 'रानी',
  gaon: 'गाँव',
  shehar: 'शहर',
  ghar: 'घर',
  log: 'लोग',
  dost: 'दोस्त',
  bhi: 'भी',
  hi: 'ही',
  jo: 'जो',
  apna: 'अपना',
  apni: 'अपनी',
  apne: 'अपने',
  bohot: 'बहुत',
  bahut: 'बहुत',
  accha: 'अच्छा',
  achha: 'अच्छा',
  sachi: 'सच्ची',
  sapna: 'सपना',
  sapne: 'सपने',
  umeed: 'उम्मीद',
  kamyabi: 'कामयाबी',
  mehnat: 'मेहनत',
  safar: 'सफ़र',
  manzil: 'मंज़िल',
};

const CONSONANTS: Array<[string, string]> = [
  ['ksh', 'क्ष'],
  ['gy', 'ज्ञ'],
  ['shri', 'श्री'],
  ['chh', 'छ'],
  ['khh', 'ख'],
  ['ghh', 'घ'],
  ['thh', 'ठ'],
  ['dhh', 'ढ'],
  ['bh', 'भ'],
  ['ch', 'च'],
  ['dh', 'ध'],
  ['gh', 'घ'],
  ['jh', 'झ'],
  ['kh', 'ख'],
  ['ph', 'फ'],
  ['sh', 'श'],
  ['th', 'थ'],
  ['tr', 'त्र'],
  ['ng', 'ंग'],
  ['nk', 'ंक'],
  ['nt', 'ंत'],
  ['nd', 'ंद'],
  ['mp', 'ंप'],
  ['mb', 'ंब'],
  ['kk', 'क्क'],
  ['chc', 'च्च'],
  ['tt', 'त्त'],
  ['pp', 'प्प'],
  ['ll', 'ल्ल'],
  ['nn', 'न्न'],
  ['mm', 'म्म'],
  ['ss', 'स्स'],
  ['b', 'ब'],
  ['c', 'क'],
  ['d', 'द'],
  ['f', 'फ़'],
  ['g', 'ग'],
  ['h', 'ह'],
  ['j', 'ज'],
  ['k', 'क'],
  ['l', 'ल'],
  ['m', 'म'],
  ['n', 'न'],
  ['p', 'प'],
  ['q', 'क़'],
  ['r', 'र'],
  ['s', 'स'],
  ['t', 'त'],
  ['v', 'व'],
  ['w', 'व'],
  ['x', 'क्स'],
  ['y', 'य'],
  ['z', 'ज़'],
];

const STANDALONE_VOWELS: Array<[string, string]> = [
  ['aai', 'आई'],
  ['aau', 'आऊ'],
  ['aa', 'आ'],
  ['ai', 'ऐ'],
  ['au', 'औ'],
  ['ee', 'ई'],
  ['ii', 'ई'],
  ['oo', 'ऊ'],
  ['uu', 'ऊ'],
  ['ou', 'औ'],
  ['ei', 'ए'],
  ['a', 'अ'],
  ['e', 'ए'],
  ['i', 'इ'],
  ['o', 'ओ'],
  ['u', 'उ'],
];

const VOWEL_MATRAS: Array<[string, string]> = [
  ['aa', 'ा'],
  ['ai', 'ै'],
  ['au', 'ौ'],
  ['ee', 'ी'],
  ['ii', 'ी'],
  ['oo', 'ू'],
  ['uu', 'ू'],
  ['ou', 'ौ'],
  ['ei', 'े'],
  ['a', ''],
  ['e', 'े'],
  ['i', 'ि'],
  ['o', 'ो'],
  ['u', 'ु'],
];

function phoneticWordToDevanagari(rawWord: string): string {
  const lower = rawWord.toLowerCase();
  if (COMMON_DICTIONARY[lower]) {
    return COMMON_DICTIONARY[lower];
  }

  if (lower.includes('-')) {
    return lower
      .split('-')
      .map((part) => (part ? phoneticWordToDevanagari(part) : ''))
      .join('-');
  }

  let i = 0;
  let result = '';
  let lastWasConsonant = false;

  while (i < lower.length) {
    if (!/[a-z]/.test(lower[i])) {
      result += lower[i];
      lastWasConsonant = false;
      i++;
      continue;
    }

    let matchedConsonant = false;
    for (const [rom, dev] of CONSONANTS) {
      if (lower.startsWith(rom, i)) {
        if (lastWasConsonant) {
          result += '्';
        }
        result += dev;
        i += rom.length;
        lastWasConsonant = true;
        matchedConsonant = true;
        break;
      }
    }

    if (matchedConsonant) {
      continue;
    }

    let matchedVowel = false;
    if (lastWasConsonant) {
      for (const [rom, matra] of VOWEL_MATRAS) {
        if (lower.startsWith(rom, i)) {
          result += matra;
          i += rom.length;
          lastWasConsonant = false;
          matchedVowel = true;
          break;
        }
      }
    } else {
      for (const [rom, vowel] of STANDALONE_VOWELS) {
        if (lower.startsWith(rom, i)) {
          result += vowel;
          i += rom.length;
          lastWasConsonant = false;
          matchedVowel = true;
          break;
        }
      }
    }

    if (!matchedVowel) {
      result += lower[i];
      lastWasConsonant = false;
      i++;
    }
  }

  return result;
}

export function convertHinglishToDevanagariOffline(input: string): string {
  if (!input.trim()) return '';

  const tagRegex = /(\[\s*(?:\d{1,2}:\d{2}(?:\.\d+)?|pause\s*:\s*\d+(?:\.\d+)?s?)\s*\])/gi;
  const parts = input.split(tagRegex);

  return parts
    .map((part) => {
      if (tagRegex.test(part)) {
        return part;
      }

      return part
        .replace(/\b([a-zA-Z]+(?:-[a-zA-Z]+)*)\b/g, (word) => {
          return phoneticWordToDevanagari(word);
        })
        .replace(/\.\.\./g, '…')
        .replace(/([a-zA-Z\u0900-\u097F])\s*\.\s*(?=$|\s|\[)/g, '$1। ');
    })
    .join('');
}

export async function convertHinglishToDevanagariOnline(input: string): Promise<string> {
  if (!input.trim()) return '';

  try {
    const res = await fetch('/api/transliterate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text: input }),
    });
    if (res.ok) {
      const data = await res.json();
      if (data.success && data.devanagariText) {
        return data.devanagariText;
      }
    }
  } catch (err) {
    console.warn('Backend transliterate fallback:', err);
  }

  try {
    const tagRegex = /(\[\s*(?:\d{1,2}:\d{2}(?:\.\d+)?|pause\s*:\s*\d+(?:\.\d+)?s?)\s*\])/gi;
    const segments = input.split(tagRegex);

    const convertedSegments = await Promise.all(
      segments.map(async (seg) => {
        if (!seg.trim() || tagRegex.test(seg)) return seg;
        const url = `https://inputtools.google.com/request?text=${encodeURIComponent(
          seg
        )}&itc=hi-t-i0-und&num=1&cp=0&cs=1&ie=utf-8&oe=utf-8`;
        const resp = await fetch(url);
        const json = await resp.json();
        if (json?.[0] === 'SUCCESS' && json?.[1]?.[0]?.[1]?.[0]) {
          return json[1][0][1][0];
        }
        return convertHinglishToDevanagariOffline(seg);
      })
    );

    return convertedSegments.join('');
  } catch {
    return convertHinglishToDevanagariOffline(input);
  }
}
