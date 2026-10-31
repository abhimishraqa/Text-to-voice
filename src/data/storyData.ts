import { VoiceOption, StylePreset, StoryPreset } from '../types/tts';

export const GEMINI_VOICES: VoiceOption[] = [
  {
    id: 'Kore',
    name: 'Kore',
    tone: 'Warm, Melodic & Lyrical',
    gender: 'Female / Gentle',
    description: 'Perfect for children fables, bedtime stories, and warm nature allegories.',
    tag: 'Recommended for Stories',
  },
  {
    id: 'Puck',
    name: 'Puck',
    tone: 'Playful, Bright & Animated',
    gender: 'Youthful / Dynamic',
    description: 'Energetic and spirited, ideal for lively dialog and animated characters.',
    tag: 'Expressive',
  },
  {
    id: 'Fenrir',
    name: 'Fenrir',
    tone: 'Deep, Resonant & Grounding',
    gender: 'Authoritative / Low',
    description: 'Deep cinematic timber suited for ancient nature epics and classic dastangoi.',
    tag: 'Cinematic',
  },
  {
    id: 'Zephyr',
    name: 'Zephyr',
    tone: 'Soft, Ethereal & Meditative',
    gender: 'Calm / Gentle',
    description: 'Breezy and tranquil, creating a dreamlike and soothing atmosphere.',
    tag: 'Meditative',
  },
  {
    id: 'Charon',
    name: 'Charon',
    tone: 'Wise, Thoughtful & Measured',
    gender: 'Mature / Contemplative',
    description: 'Patient storytelling cadence with natural scholarly gravity.',
    tag: 'Folklore',
  },
];

export const STYLE_PRESETS: StylePreset[] = [
  {
    id: 'gentle_storyteller',
    name: 'Gentle Storyteller',
    hindiName: 'कहानी सुनाओ (Kahaani)',
    description: 'Soothing and intimate bedtime fable with warm acoustic pauses.',
    promptInstruction: 'Narrate gently and tenderly like a warm grandfather or grandmother telling a bedtime fable to a child. Speak with soft, affectionate inflection and gentle pauses between clauses.',
  },
  {
    id: 'poetic_dastangoi',
    name: 'Poetic Dastangoi',
    hindiName: 'दास्तानगोई (Dastangoi)',
    description: 'Traditional Urdu/Hindi oral storytelling with rhythmic nuance and reverent depth.',
    promptInstruction: 'Recite in the classical Dastangoi oral storytelling tradition. Measured cadence, respectful awe for nature, subtle theatrical cadence with poetic pronunciation of Urdu and Hindi words.',
  },
  {
    id: 'nature_documentary',
    name: 'Nature Documentary',
    hindiName: 'कुदरत का मंज़र (Nature Lore)',
    description: 'Vivid, curious, and wondrous observation of botanical transformation.',
    promptInstruction: 'Narrate with deep curiosity, wonder, and cinematic poise, observing the miracle of natural biology as a seed awakes beneath the soil.',
  },
  {
    id: 'children_nursery',
    name: 'Joyful Fairy Tale',
    hindiName: 'बाल परीकथा (Nursery)',
    description: 'Delightful, cheerful wonder as life blooms.',
    promptInstruction: 'Speak with joyful wonder and excitement for children, warmly celebrating the tiny sprout turning into a plant.',
  },
];

export const STORY_PRESETS: StoryPreset[] = [
  {
    id: 'the_seed_and_sprout',
    title: 'The Seed & The Little Sprout',
    hindiTitle: 'बीज और नन्हा पौधा (The User Story)',
    romanText: 'Zameen ke andar ek chhota sa beej chupchaap pada tha. Phir use paani aur dhoop mili… aur dheere-dheere, woh ek nanhe paudhe mein badal gaya.',
    devanagariText: 'ज़मीन के अंदर एक छोटा सा बीज चुपचाप पड़ा था। फिर उसे पानी और धूप मिली… और धीरे-धीरे, वह एक नन्हे पौधे में बदल गया।',
    englishTranslation: 'Deep inside the earth, a tiny seed lay resting in silence. Then it received water and sunlight... and gently, it blossomed into a tender young sprout.',
    recommendedVoice: 'Kore',
    recommendedStyleId: 'gentle_storyteller',
  },
  {
    id: 'first_raindrop',
    title: 'The First Raindrop',
    hindiTitle: 'बारिश की पहली बूँद',
    romanText: 'Garam mitti par jab baarish ki pehli boond giri, toh poori zameen se ek meethi sondhi khushboo uth khadi hui.',
    devanagariText: 'गर्म मिट्टी पर जब बारिश की पहली बूँद गिरी, तो पूरी ज़मीन से एक मीठी सोंधी खुशबू उठ खड़ी हुई।',
    englishTranslation: 'When the first raindrop kissed the parched earth, a sweet, earthy petrichor rose into the entire breeze.',
    recommendedVoice: 'Zephyr',
    recommendedStyleId: 'poetic_dastangoi',
  },
  {
    id: 'firefly_in_forest',
    title: 'The Glowing Firefly',
    hindiTitle: 'जंगल का जुगनू',
    romanText: 'Andheri raat mein ek nanha jugnu nikla. Usne kaha, "Main chaand toh nahi, par is andhere mein kisi musaafir ki raah zaroor roshan kar sakta hoon."',
    devanagariText: 'अंधेरी रात में एक नन्हा जुगनू निकला। उसने कहा, "मैं चाँद तो नहीं, पर इस अँधेरे में किसी मुसाफ़िर की राह ज़रूर रोशन कर सकता हूँ।"',
    englishTranslation: 'Into the dark night fluttered a tiny firefly. It whispered, "I may not be the silver moon, but I can surely illuminate the path for a wandering traveler."',
    recommendedVoice: 'Puck',
    recommendedStyleId: 'children_nursery',
  },
  {
    id: 'flowing_river',
    title: 'The Unstoppable River',
    hindiTitle: 'नदी का सफ़र',
    romanText: 'Pahadon ki god se nikal kar nadi ne sagar ki taraf daud lagayi. Raaste mein chattanein aayi, par uski rawani kabhi ruki nahi.',
    devanagariText: 'पहाड़ों की गोद से निकल कर नदी ने सागर की तरफ़ दौड़ लगाई। रास्ते में चट्टानें आईं, पर उसकी रवानी कभी रुकी नहीं।',
    englishTranslation: 'Emerging from the lap of mountains, the river raced toward the sea. Rocks blocked her path, yet her fluid grace never halted.',
    recommendedVoice: 'Fenrir',
    recommendedStyleId: 'nature_documentary',
  },
];
