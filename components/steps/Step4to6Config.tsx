'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Tone, Intensity } from '@/types';
import { useAppStore } from '@/lib/store';
import { t, TranslationKey } from '@/lib/i18n';

interface Props {
  tone: Tone;
  onToneChange: (t: Tone) => void;
  intensity: Intensity;
  onIntensityChange: (i: Intensity) => void;
  thingsToAvoid: string[];
  onThingsToAvoidChange: (items: string[]) => void;
  onNext: () => void;
  onBack: () => void;
}

export function Step4to6Config({ tone, onToneChange, intensity, onIntensityChange, thingsToAvoid, onThingsToAvoidChange, onNext, onBack }: Props) {
  const { uiLang } = useAppStore();

  const TONES: { value: Tone; labelKey: TranslationKey; descKey: TranslationKey }[] = [
    { value: 'direct', labelKey: 'toneDirect', descKey: 'toneDirectDesc' },
    { value: 'emotional', labelKey: 'toneEmotional', descKey: 'toneEmotionalDesc' },
    { value: 'premium', labelKey: 'tonePremium', descKey: 'tonePremiumDesc' },
    { value: 'ugc', labelKey: 'toneUgc', descKey: 'toneUgcDesc' },
    { value: 'aggressive', labelKey: 'toneAggressive', descKey: 'toneAggressiveDesc' },
  ];

  const INTENSITIES: { value: Intensity; labelKey: TranslationKey; descKey: TranslationKey }[] = [
    { value: 'safe', labelKey: 'intensitySafe', descKey: 'intensitySafeDesc' },
    { value: 'balanced', labelKey: 'intensityBalanced', descKey: 'intensityBalancedDesc' },
    { value: 'aggressive', labelKey: 'intensityAggressive', descKey: 'intensityAggressiveDesc' },
  ];

  const COMMON_AVOIDS: { key: TranslationKey; value: string }[] = [
    { key: 'avoidMedical', value: 'medical' },
    { key: 'avoidHype', value: 'hype' },
    { key: 'avoidEmojis', value: 'emojis' },
    { key: 'avoidCheap', value: 'cheap' },
    { key: 'avoidCliches', value: 'cliches' },
    { key: 'avoidExaggerations', value: 'exaggerations' },
  ];

  const toggleAvoid = (val: string) => {
    if (thingsToAvoid.includes(val)) onThingsToAvoidChange(thingsToAvoid.filter((i) => i !== val));
    else onThingsToAvoidChange([...thingsToAvoid, val]);
  };

  const commonValues = COMMON_AVOIDS.map((a) => a.value);
  const customAvoids = thingsToAvoid.filter((i) => !commonValues.includes(i));

  const handleCustomAvoid = (text: string) => {
    const customItems = text.split('\n').map((s) => s.trim()).filter(Boolean);
    const predefined = thingsToAvoid.filter((i) => commonValues.includes(i));
    onThingsToAvoidChange([...predefined, ...customItems]);
  };

  return (
    <Card>
      <CardHeader><CardTitle>{t(uiLang, 'step456Title')}</CardTitle></CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-3">
          <Label className="text-base font-semibold">{t(uiLang, 'step4Label')}</Label>
          <div className="grid grid-cols-1 gap-2">
            {TONES.map((item) => (
              <div
                key={item.value}
                className={`p-3 border rounded-lg cursor-pointer ${tone === item.value ? 'border-blue-400 bg-blue-50' : 'border-gray-200 hover:border-gray-300'}`}
                onClick={() => onToneChange(item.value)}
              >
                <p className="text-sm font-medium">{t(uiLang, item.labelKey)}</p>
                <p className="text-xs text-gray-500">{t(uiLang, item.descKey)}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-3">
          <Label className="text-base font-semibold">{t(uiLang, 'step5Label')}</Label>
          <div className="grid grid-cols-3 gap-2">
            {INTENSITIES.map((item) => (
              <div
                key={item.value}
                className={`p-3 border rounded-lg cursor-pointer text-center ${intensity === item.value ? 'border-blue-400 bg-blue-50' : 'border-gray-200 hover:border-gray-300'}`}
                onClick={() => onIntensityChange(item.value)}
              >
                <p className="text-sm font-medium">{t(uiLang, item.labelKey)}</p>
                <p className="text-xs text-gray-500 mt-1">{t(uiLang, item.descKey)}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-3">
          <Label className="text-base font-semibold">{t(uiLang, 'step6Label')}</Label>
          <div className="flex flex-wrap gap-2">
            {COMMON_AVOIDS.map((item) => (
              <button
                key={item.value}
                onClick={() => toggleAvoid(item.value)}
                className={`px-3 py-1.5 rounded-full text-xs border ${thingsToAvoid.includes(item.value) ? 'bg-red-100 border-red-300 text-red-700' : 'bg-gray-50 border-gray-200 text-gray-600 hover:border-gray-300'}`}
              >
                {thingsToAvoid.includes(item.value) ? '✗ ' : '+ '}{t(uiLang, item.key)}
              </button>
            ))}
          </div>
          <Textarea
            placeholder={t(uiLang, 'step6Placeholder')}
            value={customAvoids.join('\n')}
            onChange={(e) => handleCustomAvoid(e.target.value)}
            dir={uiLang === 'he' ? 'rtl' : 'ltr'}
            rows={2}
          />
        </div>

        <div className="flex gap-3">
          <Button variant="outline" onClick={onBack}>{t(uiLang, 'back')}</Button>
          <Button onClick={onNext} className="flex-1">{t(uiLang, 'generateCopy')}</Button>
        </div>
      </CardContent>
    </Card>
  );
}
