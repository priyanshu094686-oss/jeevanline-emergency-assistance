import { UI_TEXT } from '../data/translations';

export const EMERGENCY_CATEGORIES = [
  {
    type: 'Road Accident',
    severity: 'High',
    keywords: [
      'accident', 'crash', 'collision', 'hit', 'bike', 'car', 'bus', 'truck',
      'road', 'highway', 'takkar', 'gir gaya', 'gir gayi', 'slip', 'chot',
      'durghatna', 'dughatna', 'sadak', 'hadsa', 'hadssa', 'vehicle', 'te',
      'एक्सीडेंट', 'दुर्घटना', 'टक्कर', 'सड़क', 'ਹਾਦਸਾ', 'ਐਕਸੀਡੈਂਟ'
    ]
  },
  {
    type: 'Medical Emergency',
    severity: 'Critical',
    keywords: [
      'medical', 'ambulance', 'hospital', 'doctor', 'chest pain', 'heart',
      'breathing', 'unconscious', 'bleeding', 'blood', 'khoon', 'behosh',
      'saans', 'dard', 'tabiyat', 'bimar', 'beemar', 'seizure', 'stroke',
      'chakkar', 'injured', 'injury', 'fracture', 'pain', 'haath', 'pair',
      'खून', 'चोट', 'दर्द', 'बेहोश', 'सांस', 'ਅੰਬੂਲੈਂਸ', 'ਸੱਟ', 'ਦਰਦ', 'ਖੂਨ'
    ]
  },
  {
    type: 'Fire',
    severity: 'Critical',
    keywords: [
      'fire', 'smoke', 'burn', 'burning', 'blast', 'explosion', 'cylinder',
      'aag', 'dhuan', 'jal', 'spark', 'short circuit', 'आग', 'धुआं', 'ਅੱਗ'
    ]
  },
  {
    type: 'Personal Safety',
    severity: 'High',
    keywords: [
      'safety', 'police', 'stalking', 'following', 'attack', 'fight', 'harass',
      'robbery', 'theft', 'threat', 'danger', 'bachao', 'khatra', 'chori',
      'gunda', 'unsafe', 'scared', 'dar', 'picha', 'peecha', 'madad',
      'बचाओ', 'खतरा', 'पुलिस', 'ਮਦਦ', 'ਬਚਾਓ', 'ਪੁਲਿਸ'
    ]
  }
];

export function classifyEmergency(text = '') {
  const cleaned = String(text).trim();
  const lower = cleaned.toLowerCase();

  if (!cleaned || cleaned.length < 4) {
    return {
      incidentType: 'Other Emergency',
      severity: 'Medium',
      confidence: 'low',
      matchedKeywords: [],
      needsClarification: true,
      mode: 'local-keyword-classifier'
    };
  }

  let bestMatch = null;
  for (const cat of EMERGENCY_CATEGORIES) {
    const matched = cat.keywords.filter((kw) => lower.includes(kw));
    if (matched.length > 0 && (!bestMatch || matched.length > bestMatch.matched.length)) {
      bestMatch = { cat, matched };
    }
  }

  // If both accident and injury keywords appear, keep Road Accident as primary but elevate severity to Critical if bleeding/unconscious
  const hasCriticalMedical = ['bleeding', 'blood', 'khoon', 'unconscious', 'behosh', 'chest pain', 'breathing', 'saans']
    .some((kw) => lower.includes(kw));

  if (!bestMatch) {
    const genericHelp = ['help', 'emergency', 'urgent', 'jaldi', 'madad', 'please', 'मदद', 'ਮਦਦ']
      .some((kw) => lower.includes(kw));
    return {
      incidentType: 'Other Emergency',
      severity: genericHelp ? 'High' : 'Medium',
      confidence: 'low',
      matchedKeywords: [],
      needsClarification: true,
      mode: 'local-keyword-classifier'
    };
  }

  return {
    incidentType: bestMatch.cat.type,
    severity: hasCriticalMedical ? 'Critical' : bestMatch.cat.severity,
    confidence: bestMatch.matched.length >= 2 ? 'high' : 'medium',
    matchedKeywords: bestMatch.matched,
    needsClarification: false,
    mode: 'local-keyword-classifier'
  };
}

export function detectMissingInfo({ description = '', location = {} }) {
  const lower = description.toLowerCase();
  const missing = [];

  const mentionsInjury = [
    'injury', 'injured', 'chot', 'khoon', 'bleeding', 'pain', 'dard',
    'safe', 'behosh', 'unconscious', 'no injury', 'theek', 'सੱਟ', 'चोट'
  ].some((w) => lower.includes(w));

  if (!mentionsInjury) {
    missing.push('Whether anyone is injured or needs medical attention');
  }

  if (!location?.available && !location?.address?.trim()) {
    missing.push('GPS coordinates or manual landmark/address');
  }

  return missing;
}

export function getAssistantReply({ text, lang, classification, location }) {
  const t = UI_TEXT[lang] || UI_TEXT['en-IN'];
  const lower = (text || '').toLowerCase().trim();

  if (['yes', 'haan', 'ha', 'hanji', 'ok', 'okay', 'sure', 'हां', 'ਹਾਂ'].includes(lower)) {
    if (!location?.available && !location?.address) {
      return {
        reply: t.askLocation,
        action: 'request-location'
      };
    }
    return {
      reply: t.locationReady,
      action: 'ready-for-report'
    };
  }

  if (classification.needsClarification) {
    return {
      reply: t.askClarify,
      action: 'clarify'
    };
  }

  const missing = detectMissingInfo({ description: text, location });
  if (missing.includes('Whether anyone is injured or needs medical attention')) {
    return {
      reply: t.askInjury,
      action: 'ask-injury'
    };
  }

  if (!location?.available && !location?.address) {
    return {
      reply: t.askLocation,
      action: 'request-location'
    };
  }

  return {
    reply: t.locationReady,
    action: 'ready-for-report'
  };
}
