// Kundali Milan result. For now this returns a fixed SAMPLE (demo: true) built around the names entered,
// so the page can be designed and tried. When the matching API is ready, replace getMilanResult's body
// with the API call and return the same shape; the page needs no other change.
//
// Shape: { demo, total, max, verdict: { level, en, hi }, summary: { en, hi },
//          kootas: [{ id, en, hi, max, score, about_en, about_hi, note_en, note_hi }],
//          people: { boy: {...profile}, girl: {...profile} },
//          doshas: [{ id, en, hi, present, note_en, note_hi }], advice: [{ en, hi }] }

export const KOOTAS = [
  { id: 'varna', en: 'Varna', hi: 'वर्ण', max: 1, about_en: 'Work nature and ego', about_hi: 'स्वभाव व कार्यशैली' },
  { id: 'vashya', en: 'Vashya', hi: 'वश्य', max: 2, about_en: 'Mutual attraction', about_hi: 'परस्पर आकर्षण' },
  { id: 'tara', en: 'Tara', hi: 'तारा', max: 3, about_en: 'Birth-star harmony and fortune', about_hi: 'नक्षत्र अनुकूलता व भाग्य' },
  { id: 'yoni', en: 'Yoni', hi: 'योनि', max: 4, about_en: 'Physical and intimate bond', about_hi: 'शारीरिक अनुकूलता' },
  { id: 'maitri', en: 'Graha Maitri', hi: 'ग्रह मैत्री', max: 5, about_en: 'Mental friendship', about_hi: 'मानसिक मित्रता' },
  { id: 'gana', en: 'Gana', hi: 'गण', max: 6, about_en: 'Temperament', about_hi: 'स्वभाव (देव, मनुष्य, राक्षस)' },
  { id: 'bhakoot', en: 'Bhakoot', hi: 'भकूट', max: 7, about_en: 'Love, family and finances', about_hi: 'प्रेम, परिवार व धन' },
  { id: 'nadi', en: 'Nadi', hi: 'नाड़ी', max: 8, about_en: 'Health and children', about_hi: 'स्वास्थ्य व संतान' },
];

const SAMPLE_SCORES = {
  varna: [1, 'Both share a compatible varna.', 'दोनों का वर्ण अनुकूल है।'],
  vashya: [2, 'Strong natural attraction.', 'स्वाभाविक आकर्षण प्रबल है।'],
  tara: [1.5, 'Birth stars are moderately supportive.', 'नक्षत्र मध्यम रूप से अनुकूल हैं।'],
  yoni: [3, 'Good physical compatibility.', 'शारीरिक अनुकूलता अच्छी है।'],
  maitri: [5, 'Moon-sign lords are friends: easy understanding.', 'राशि स्वामी मित्र हैं: आपसी समझ सहज रहेगी।'],
  gana: [6, 'Temperaments match well.', 'स्वभाव पूर्णतः मेल खाते हैं।'],
  bhakoot: [7, 'Favourable for family life and money.', 'पारिवारिक जीवन व धन के लिए शुभ।'],
  nadi: [0, 'Same Nadi: Nadi dosha is present.', 'समान नाड़ी: नाड़ी दोष बनता है।'],
};

const SAMPLE_PROFILE = {
  boy: { rashi_en: 'Taurus', rashi_hi: 'वृषभ', nakshatra_en: 'Rohini', nakshatra_hi: 'रोहिणी', varna_en: 'Vaishya', varna_hi: 'वैश्य', gana_en: 'Manushya', gana_hi: 'मनुष्य', nadi_en: 'Antya', nadi_hi: 'अन्त्य', yoni_en: 'Sarpa', yoni_hi: 'सर्प', manglik: false },
  girl: { rashi_en: 'Virgo', rashi_hi: 'कन्या', nakshatra_en: 'Hasta', nakshatra_hi: 'हस्त', varna_en: 'Vaishya', varna_hi: 'वैश्य', gana_en: 'Deva', gana_hi: 'देव', nadi_en: 'Antya', nadi_hi: 'अन्त्य', yoni_en: 'Mahisha', yoni_hi: 'महिष', manglik: false },
};

export function verdictFor(total) {
  if (total >= 28) return { level: 'excellent', en: 'Excellent match', hi: 'उत्तम मिलान' };
  if (total >= 24) return { level: 'good', en: 'Good match', hi: 'शुभ मिलान' };
  if (total >= 18) return { level: 'average', en: 'Acceptable match', hi: 'मध्यम मिलान' };
  return { level: 'low', en: 'Not recommended', hi: 'मिलान कमजोर' };
}

export async function getMilanResult(boy, girl) {
  await new Promise((r) => setTimeout(r, 900)); // feels like a calculation; remove with the real API
  const kootas = KOOTAS.map((k) => {
    const [score, en, hi] = SAMPLE_SCORES[k.id];
    return { ...k, score, note_en: en, note_hi: hi };
  });
  const total = kootas.reduce((s, k) => s + k.score, 0);
  return {
    demo: true,
    total,
    max: 36,
    verdict: verdictFor(total),
    summary: {
      en: `${boy.name} and ${girl.name} match ${total} of 36 gunas. Temperament, family life and mutual understanding look strong; Nadi dosha needs a simple remedy before marriage.`,
      hi: `${boy.name} और ${girl.name} के 36 में से ${total} गुण मिलते हैं। स्वभाव, पारिवारिक जीवन और आपसी समझ अच्छी है; विवाह से पहले नाड़ी दोष का सरल उपाय कर लें।`,
    },
    kootas,
    people: { boy: { ...boy, ...SAMPLE_PROFILE.boy }, girl: { ...girl, ...SAMPLE_PROFILE.girl } },
    doshas: [
      { id: 'manglik', en: 'Manglik dosha', hi: 'मांगलिक दोष', present: false, note_en: 'Neither partner is Manglik.', note_hi: 'दोनों में से कोई मांगलिक नहीं है।' },
      { id: 'nadi', en: 'Nadi dosha', hi: 'नाड़ी दोष', present: true, note_en: 'Both have Antya Nadi. Mahamrityunjaya jaap or Nadi dosha puja is advised.', note_hi: 'दोनों की अन्त्य नाड़ी है। महामृत्युंजय जाप या नाड़ी दोष पूजा करवाएँ।' },
      { id: 'bhakoot', en: 'Bhakoot dosha', hi: 'भकूट दोष', present: false, note_en: 'Moon signs sit in a favourable position.', note_hi: 'चंद्र राशियाँ शुभ स्थिति में हैं।' },
    ],
    advice: [
      { en: 'A strong match for marriage once the Nadi dosha remedy is done.', hi: 'नाड़ी दोष के उपाय के बाद विवाह के लिए अच्छा मिलान है।' },
      { en: 'Graha Maitri and Gana are full: day-to-day understanding will come easily.', hi: 'ग्रह मैत्री व गण पूर्ण हैं: रोज़मर्रा की समझ सहज रहेगी।' },
      { en: 'Choose the wedding muhurat with an astrologer.', hi: 'विवाह मुहूर्त किसी ज्योतिषी से निकलवाएँ।' },
    ],
  };
}
