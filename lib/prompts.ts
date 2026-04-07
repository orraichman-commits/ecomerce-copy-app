import { Avatar, MarketingAngle, Tone, Intensity, ExtractedProductData, ImageAnalysis } from '@/types';

export function buildStrategyPrompt(
  productName: string,
  avatars: Avatar[],
  selectedAngle: MarketingAngle | undefined,
  tone: Tone,
  intensity: Intensity,
  thingsToAvoid: string[],
  extracted?: ExtractedProductData,
  imageAnalysis?: ImageAnalysis,
  brandName?: string
): string {
  const toneMap: Record<Tone, string> = {
    direct: 'ישיר ומכוון מכירה',
    emotional: 'רגשי ואמפתי',
    premium: 'פרמיום ויוקרתי',
    ugc: 'טבעי ואנושי',
    aggressive: 'אגרסיבי לביצועים',
  };
  const intensityMap: Record<Intensity, string> = {
    safe: 'בטוח ותואם',
    balanced: 'מאוזן',
    aggressive: 'אגרסיבי לקונברסיה',
  };

  const avoidStr = thingsToAvoid.length > 0 ? thingsToAvoid.join(', ') : 'אין הגבלות מיוחדות';
  const avatarStr = avatars.map((a) => `- ${a.name}: ${a.description}`).join('\n');
  const reviewsStr = extracted?.success && extracted.reviews && extracted.reviews.length > 0
    ? `\nביקורות אמיתיות מהדף (${extracted.reviews.length}):\n${extracted.reviews.map((r, i) => `${i + 1}. "${r}"`).join('\n')}`
    : '\nביקורות: לא נמצאו';

  const extractedStr = extracted?.success
    ? `כותרת: ${extracted.title || 'לא נמצא'}\nתיאור: ${extracted.description || 'לא נמצא'}\nנקודות מכירה: ${(extracted.sellingPoints || []).join(', ') || 'לא נמצאו'}${reviewsStr}`
    : `לא ניתן לחלץ מידע מה-URL${extracted?.error ? ': ' + extracted.error : ''}`;
  const imageStr = imageAnalysis?.success
    ? `תיאור ויזואלי: ${imageAnalysis.description}`
    : 'לא הועלתה תמונה או הניתוח נכשל';

  const lf8Drivers = [
    'הישרדות, הנאה מחיים, הארכת חיים',
    'הנאה מאוכל ומשקה',
    'חופש מפחד, כאב וסכנה',
    'קשרים מיניים ואהבה',
    'תנאי מחיה נוחים',
    'עליונות, ניצחון, עמידה בתחרות',
    'הגנה ודאגה לאהובים',
    'אישור חברתי וסטטוס',
  ];

  const brandLine = brandName
    ? `## מותג: ${brandName} (השתמש בשם המותג הזה בכל הניתוח)`
    : `## הערה: אין שם מותג — אל תזכיר ספקים, יצרנים, מקורות, AliExpress, Alibaba, Shein, Temu, Shopify, WooCommerce, או כל פלטפורמה/ספק חיצוני. כתוב רק על המוצר עצמו.`;

  return `אתה אסטרטג שיווקי מומחה לאיקומרס. בצע ניתוח אסטרטגי מעמיק.

## מוצר: ${productName}
${brandLine}

## מידע מ-URL
${extractedStr}

## ניתוח תמונה
${imageStr}

## אווטארים
${avatarStr}

## זווית שיווקית
${selectedAngle ? `${selectedAngle.title}: ${selectedAngle.description}` : 'בחר את הזווית הטובה ביותר'}

## טון: ${toneMap[tone]}
## עוצמה: ${intensityMap[intensity]}
## להימנע: ${avoidStr}

## LF8 Drivers
${lf8Drivers.map((d, i) => `${i + 1}. ${d}`).join('\n')}

צור ניתוח אסטרטגי ב-JSON בלבד:
{
  "whatItIs": "תיאור קצר של המוצר",
  "whoItIsFor": "מי הלקוח האידיאלי",
  "mainPainPoint": "נקודת הכאב העיקרית",
  "mainDesiredOutcome": "התוצאה הרצויה העיקרית",
  "mainObjection": "ההתנגדות העיקרית",
  "selectedAngle": "הזווית השיווקית שנבחרה",
  "lf8Driver": {
    "name": "שם ה-LF8 הרלוונטי ביותר",
    "description": "תיאורו",
    "connection": "כיצד המוצר מתחבר לדחף הזה"
  },
  "confidence": "high|medium|low",
  "confidenceReason": "הסבר קצר על רמת הביטחון"
}`;
}

export function buildAnglePrompt(
  productName: string,
  avatars: Avatar[],
  extracted?: ExtractedProductData,
  imageAnalysis?: ImageAnalysis
): string {
  const avatarStr = avatars.map((a) => `- ${a.name}: ${a.description}`).join('\n');
  const extractedStr = extracted?.success
    ? `כותרת: ${extracted.title || ''}\nתיאור: ${extracted.description || ''}`
    : '';
  const imageStr = imageAnalysis?.success ? `תיאור ויזואלי: ${imageAnalysis.description}` : '';

  return `אתה אסטרטג שיווקי. המוצר: ${productName}

אווטארים:
${avatarStr}

${extractedStr}
${imageStr}

הצע 4-5 זוויות שיווקיות שונות. ענה ב-JSON בלבד:
{
  "angles": [
    {"id": "1", "title": "שם הזווית", "description": "תיאור קצר"}
  ]
}`;
}

export function buildCopyPrompt(
  productName: string,
  avatars: Avatar[],
  primaryAvatarId: string | undefined,
  selectedAngle: MarketingAngle | undefined,
  tone: Tone,
  intensity: Intensity,
  thingsToAvoid: string[],
  intelligence: object,
  section: 'productPage' | 'ads' | 'video',
  extracted?: ExtractedProductData,
  imageAnalysis?: ImageAnalysis,
  brandName?: string
): string {
  const toneInstructions: Record<Tone, string> = {
    direct: 'ישיר, ברור, כל משפט מקדם מכירה',
    emotional: 'אמפתי עמוק, הבנה לפני פתרון',
    premium: 'מלוטש, יוקרתי, אקסקלוסיבי',
    ugc: 'טבעי, כמו המלצה של חבר אמיתי',
    aggressive: 'אגרסיבי, דחיפות, FOMO',
  };
  const intensityInstructions: Record<Intensity, string> = {
    safe: 'הימנע מטענות חזקות, שמור על אמינות',
    balanced: 'שכנוע ברור, אמינות נשמרת',
    aggressive: 'לחץ חזק על FOMO ודחיפות',
  };

  const primaryAvatar = avatars.find((a) => a.id === primaryAvatarId) || avatars[0];
  const avoidStr = thingsToAvoid.length > 0 ? `חובה להימנע: ${thingsToAvoid.join(', ')}` : '';

  const brandInstruction = brandName
    ? `מותג: ${brandName} — השתמש בשם המותג הזה בקופי במקום שמות גנריים.`
    : `אין מותג — אסור להזכיר AliExpress, Alibaba, Temu, Shein, ספקים סיניים, מקורות הייצור, או כל פלטפורמת איקומרס חיצונית. כתוב על המוצר בלבד כאילו הוא מותג עצמאי.`;

  const copyReviews = extracted?.success && extracted.reviews && extracted.reviews.length > 0
    ? `\nביקורות אמיתיות מלקוחות (${extracted.reviews.length}) — השתמש בשפה ובתחושות שלהן:\n${extracted.reviews.map((r, i) => `${i + 1}. "${r}"`).join('\n')}`
    : '';

  const context = `מוצר: ${productName}
${brandInstruction}
זווית: ${selectedAngle?.title || ''} - ${selectedAngle?.description || ''}
אווטאר ראשי: ${primaryAvatar?.name} - ${primaryAvatar?.description}
ניתוח: ${JSON.stringify(intelligence)}
${extracted?.success ? `מידע מהמוצר: ${extracted.description || ''}${copyReviews}` : ''}
${imageAnalysis?.success ? `מאפיינים ויזואליים: ${imageAnalysis.description}` : ''}
טון: ${toneInstructions[tone]}
עוצמה: ${intensityInstructions[intensity]}
${avoidStr}

חשוב מאוד:
- אל תכתוב קופי גנרי. שפה ספציפית, חיה, מוחשית.
- אם יש ביקורות אמיתיות — השתמש בשפה, בביטויים, ובתחושות שעלו מהן. ביקורות הן זהב שיווקי.
- אל תצטט ביקורות ישירות (אלא אם מדובר בסגנון UGC), אבל תטמיע את הרגשות והתוצאות שהן מתארות.
- הכל בעברית.`;

  if (section === 'productPage') {
    return `${context}

צור קופי לדף מוצר. ענה ב-JSON בלבד:
{
  "headline": "כותרת ראשית",
  "subheadline": "כותרת משנה",
  "shortDescription": "תיאור קצר 2-3 משפטים",
  "bulletPoints": ["נקודה 1", "נקודה 2", "נקודה 3", "נקודה 4", "נקודה 5"],
  "salesSection": "קטע מכירה ארוך - 3-4 פסקאות",
  "cta": "טקסט קריאה לפעולה"
}`;
  }

  if (section === 'ads') {
    return `${context}

צור 2 מודעות שונות. ענה ב-JSON בלבד:
{
  "ads": [
    {
      "headline": "כותרת",
      "primaryText": "טקסט ראשי",
      "cta": "קריאה לפעולה",
      "angle": "שם הזווית",
      "shorterVersion": "גרסה קצרה",
      "performanceHeadline": "כותרת ביצועים",
      "broadAudienceVersion": "גרסה לקהל רחב"
    }
  ]
}`;
  }

  return `${context}

צור 2 סקריפטים לוידאו קצר. ענה ב-JSON בלבד:
{
  "scripts": [
    {
      "hook": "הוק",
      "problem": "הבעיה",
      "solution": "הפתרון",
      "cta": "קריאה לפעולה",
      "shortHook": "הוק קצר לטיקטוק",
      "voiceoverStructure": "מבנה VO עם תזמון"
    }
  ]
}`;
}

export function buildTranslationPrompt(hebrewContent: object): string {
  return `You are a professional marketing translator for ecommerce. Translate this Hebrew ecommerce copy to English.

Rules:
- Preserve meaning, persuasion, tone, and intent
- Adapt for English-speaking audiences, do NOT translate literally
- Keep exact same JSON structure

Hebrew content:
${JSON.stringify(hebrewContent, null, 2)}

Return ONLY the translated JSON with the exact same structure, all values in English.`;
}
