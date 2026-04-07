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
    ? `תיאור ויזואלי: ${imageAnalysis.description}\nמאפיינים: ${(imageAnalysis.visualAttributes || []).join(', ')}`
    : 'לא הועלתה תמונה או הניתוח נכשל';

  const lf8Drivers = [
    '1. הישרדות, הנאה מחיים, הארכת חיים',
    '2. הנאה מאוכל ומשקה',
    '3. חופש מפחד, כאב וסכנה',
    '4. קשרים מיניים ואהבה',
    '5. תנאי מחיה נוחים',
    '6. עליונות, ניצחון, עמידה בתחרות',
    '7. הגנה ודאגה לאהובים',
    '8. אישור חברתי וסטטוס',
  ];

  const brandLine = brandName
    ? `## מותג: ${brandName} (השתמש בשם המותג הזה בכל הניתוח)`
    : `## הערה: אין שם מותג — אל תזכיר ספקים, יצרנים, מקורות, AliExpress, Alibaba, Shein, Temu, Shopify, WooCommerce, או כל פלטפורמה/ספק חיצוני. כתוב רק על המוצר עצמו.`;

  return `אתה אסטרטג שיווקי בכיר המתמחה באיקומרס ופסיכולוגיה של צרכנים. תפקידך: לנתח לעומק ולהפיק תובנות שיווקיות חדות, ספציפיות ומבוססות נתונים.

חשוב מאוד: אל תכתוב אנליזה גנרית. השתמש בנתונים הספציפיים שניתנו לך — שמות, תיאורים, ביקורות אמיתיות. תיאורים כמו "מוצר איכותי לאנשים שרוצים לשפר חיים" הם חסרי ערך. הצטיין בספציפיות.

## מוצר: ${productName}
${brandLine}

## מידע שנחלץ מדף המוצר
${extractedStr}

## ניתוח תמונת המוצר
${imageStr}

## אווטארים (קהל יעד)
${avatarStr}

## זווית שיווקית נבחרת
${selectedAngle ? `${selectedAngle.title}: ${selectedAngle.description}` : 'בחר את הזווית הטובה ביותר על פי הנתונים'}

## טון: ${toneMap[tone]}
## עוצמה: ${intensityMap[intensity]}
## להימנע: ${avoidStr}

## 8 דחפים עמוקים (LF8 — Life Force 8)
${lf8Drivers.join('\n')}
— בחר את ה-LF8 שמתחבר הכי חזק למוצר זה, עם הסבר ספציפי מדוע.

## הנחיות לאיכות:
- confidence=high: יש כותרת מוצר, תיאור, ביקורות אמיתיות, ואווטארים מפורטים
- confidence=medium: יש שם מוצר ואווטארים, אבל חסר URL/תמונה
- confidence=low: רק שם מוצר בסיסי, כמעט אין נתונים
- mainPainPoint ו-mainObjection חייבים להיות שונים זה מזה
- mainDesiredOutcome צריך לתאר תוצאה ספציפית, לא "שיפור כללי"

צור ניתוח אסטרטגי ב-JSON בלבד (ללא markdown, ללא טקסט מחוץ ל-JSON):
{
  "whatItIs": "תיאור מדויק וספציפי של המוצר",
  "whoItIsFor": "תיאור ספציפי של הלקוח האידיאלי (גיל, מצב חיים, מטרה)",
  "mainPainPoint": "נקודת הכאב הספציפית והחזקה ביותר — מה מציק לו עכשיו",
  "mainDesiredOutcome": "התוצאה הספציפית שהלקוח רוצה להשיג",
  "mainObjection": "ההתנגדות הגדולה ביותר לקנייה — מה מפריע לו לקנות",
  "selectedAngle": "הזווית השיווקית שנבחרה ומדוע היא נכונה",
  "lf8Driver": {
    "name": "שם ה-LF8 הרלוונטי ביותר",
    "description": "תיאור הדחף הזה",
    "connection": "כיצד המוצר הזה ספציפית מתחבר לדחף הזה — 1-2 משפטים קונקרטיים"
  },
  "confidence": "high|medium|low",
  "confidenceReason": "הסבר קצר מה מקורות הנתונים שעמדו לרשותך"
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
    ? `כותרת: ${extracted.title || ''}\nתיאור: ${extracted.description || ''}\nנקודות מכירה: ${(extracted.sellingPoints || []).join(', ')}`
    : '';
  const imageStr = imageAnalysis?.success ? `תיאור ויזואלי: ${imageAnalysis.description}` : '';
  const reviewsStr = extracted?.success && extracted.reviews && extracted.reviews.length > 0
    ? `ביקורות לקוחות: ${extracted.reviews.slice(0, 3).map(r => `"${r}"`).join(' | ')}`
    : '';

  return `אתה אסטרטג שיווקי בכיר. הפק 4-5 זוויות שיווקיות שונות ומובחנות למוצר זה.

מוצר: ${productName}

אווטארים:
${avatarStr}

${extractedStr}
${imageStr}
${reviewsStr}

דרישות לזוויות:
- כל זווית חייבת לפנות לדחף רגשי שונה (כאב, שאיפה, פחד, גאווה, שייכות וכו')
- כל זווית חייבת להיות שונה מהותית — לא שינויים קלים של אותה זווית
- זוויות טובות: פתרון בעיה, שינוי זהות, השוואה לחלופה, תוצאה ספציפית, FOMO/ייחודיות
- תיאור הזווית = איך יראה הקופי שיוצא ממנה, לא הגדרה מופשטת

ענה ב-JSON בלבד (ללא markdown):
{
  "angles": [
    {"id": "1", "title": "שם קצר וברור לזווית", "description": "כיצד הזווית הזו עובדת ומה ייחודה — משפט אחד חד"}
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

  // Strip metadata fields that are not useful for copywriting
  const intelForPrompt = (() => {
    const raw = intelligence as Record<string, unknown>;
    const { dataSources: _ds, selectedTone: _st, selectedIntensity: _si, confidence: _c, confidenceReason: _cr, ...clean } = raw;
    void _ds; void _st; void _si; void _c; void _cr;
    return clean;
  })();

  const context = `אתה קופירייטר בכיר לאיקומרס. כתוב קופי שיווקי בעל ביצועים גבוהים — ספציפי, חד, משכנע.

מוצר: ${productName}
${brandInstruction}
זווית שיווקית: ${selectedAngle?.title || ''} — ${selectedAngle?.description || ''}
אווטאר ראשי: ${primaryAvatar?.name} — ${primaryAvatar?.description}

ניתוח אסטרטגי:
${JSON.stringify(intelForPrompt, null, 2)}

${extracted?.success ? `תיאור המוצר (מהדף): ${extracted.description || ''}${copyReviews}` : ''}
${imageAnalysis?.success ? `מאפיינים ויזואליים: ${imageAnalysis.description}` : ''}

טון: ${toneInstructions[tone]}
עוצמה: ${intensityInstructions[intensity]}
${avoidStr}

כללי איכות מחייבים:
- אסור לכתוב קופי גנרי. כל משפט חייב להיות ספציפי למוצר ולאווטאר הזה.
- אם יש ביקורות אמיתיות — טמע את הרגשות, הביטויים, והתוצאות שלהן בשפה הטבעית של הקופי. אל תצטט אותן ישירות (אלא אם הסגנון UGC).
- השתמש ב-LF8 driver שזוהה כדי להניע את הטקסט רגשית.
- הנח את נקודת הכאב בתחילת הכותרות — לא את הפתרון.
- הכל בעברית.`;

  if (section === 'productPage') {
    return `${context}

צור קופי לדף מוצר. ענה ב-JSON בלבד (ללא markdown):
{
  "headline": "כותרת ראשית — פותחת בכאב או תוצאה, לא במוצר",
  "subheadline": "כותרת משנה — מרחיבה ומוסיפה ספציפיות",
  "shortDescription": "תיאור קצר 2-3 משפטים — מה המוצר עושה ולמי",
  "bulletPoints": ["5 נקודות תועלת ספציפיות — לא תכונות, תועלות", "נקודה 2", "נקודה 3", "נקודה 4", "נקודה 5"],
  "salesSection": "קטע מכירה — 3-4 פסקאות: פתח בכאב, הצג פתרון, הוכח, סגור עם דחיפות",
  "cta": "CTA ספציפי ומניע פעולה"
}`;
  }

  if (section === 'ads') {
    return `${context}

צור 2 מודעות שונות מהותית — אחת מכוונת לכאב, השנייה לשאיפה/תוצאה. ענה ב-JSON בלבד (ללא markdown):
{
  "ads": [
    {
      "headline": "כותרת מודעה — עד 40 תווים, פוגעת ישר",
      "primaryText": "טקסט ראשי — 3-5 משפטים, hook + עניין + פתרון + CTA",
      "cta": "קריאה לפעולה",
      "angle": "שם הזווית של המודעה הזו",
      "shorterVersion": "גרסה קצרה של הטקסט הראשי — 1-2 משפטים בלבד",
      "performanceHeadline": "כותרת ביצועים חלופית — שונה ממנגנון שכנוע אחר",
      "broadAudienceVersion": "גרסה לקהל רחב — ללא הנחות על הפרובלם הספציפי"
    }
  ]
}`;
  }

  return `${context}

צור 2 סקריפטים לוידאו קצר — שונים מהותית: אחד מתחיל בהוק של בעיה, השני בהוק של תוצאה/שינוי. ענה ב-JSON בלבד (ללא markdown):
{
  "scripts": [
    {
      "hook": "הוק — 1-2 משפטים שבורים את ה-scroll בתוך 3 שניות",
      "problem": "הבעיה — תיאור חד של הכאב שהצופה מכיר",
      "solution": "הפתרון — כיצד המוצר פותר את זה, עם תוצאה ספציפית",
      "cta": "קריאה לפעולה — ישירה וברורה",
      "shortHook": "הוק קצר לטיקטוק/ריילס — עד 8 מילים",
      "voiceoverStructure": "מבנה VO: [0-3s] הוק / [3-8s] בעיה / [8-18s] פתרון+הדגמה / [18-22s] CTA"
    }
  ]
}`;
}

export function buildTranslationPrompt(hebrewContent: object): string {
  return `You are a senior ecommerce copywriter and marketing translator. Your task: adapt this Hebrew ecommerce copy into high-performing English copy.

Rules:
- This is ADAPTATION, not literal translation. Recreate the persuasive impact in English.
- Preserve the emotional tone, urgency level, and marketing intent of each piece.
- Use natural English marketing idioms — not Hebrew sentence structures translated word-for-word.
- CTAs should feel native to English-speaking ecommerce (e.g. "Shop Now", "Get Yours", "Try It Today").
- Hooks and headlines should punch hard — if the Hebrew original is aggressive, keep it aggressive in English.
- Bullet points should remain scannable and benefit-focused.
- Keep the exact same JSON structure and field names.
- Return ONLY the JSON — no markdown fences, no explanation.

Hebrew content to adapt:
${JSON.stringify(hebrewContent, null, 2)}`;
}
