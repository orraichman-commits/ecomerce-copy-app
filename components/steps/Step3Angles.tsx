'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { MarketingAngle, Avatar, ExtractedProductData, ImageAnalysis } from '@/types';
import { useAppStore } from '@/lib/store';
import { t } from '@/lib/i18n';
import { v4 as uuidv4 } from 'uuid';

interface Props {
  productName: string;
  avatars: Avatar[];
  extracted?: ExtractedProductData;
  imageAnalysis?: ImageAnalysis;
  angles: MarketingAngle[];
  onAnglesChange: (angles: MarketingAngle[]) => void;
  selectedAngle?: MarketingAngle;
  onSelect: (angle: MarketingAngle) => void;
  onNext: () => void;
  onBack: () => void;
}

export function Step3Angles({ productName, avatars, extracted, imageAnalysis, angles, onAnglesChange, selectedAngle, onSelect, onNext, onBack }: Props) {
  const { settings, uiLang } = useAppStore();
  const [hasOwnAngles, setHasOwnAngles] = useState<boolean | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [customTitle, setCustomTitle] = useState('');
  const [customDesc, setCustomDesc] = useState('');
  const dir = uiLang === 'he' ? 'rtl' : 'ltr';

  const generateAngles = async () => {
    if (!settings?.validated) { setError(uiLang === 'he' ? 'נא להגדיר מפתח API תחילה' : 'Please set up an API key first'); return; }
    setLoading(true); setError('');
    try {
      const res = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ provider: settings.provider, apiKey: settings.apiKey, action: 'angles', productName, avatars, extracted, imageAnalysis }),
      });
      const data = await res.json();
      if (data.error) throw new Error(data.error);
      onAnglesChange(data.angles.map((a: MarketingAngle) => ({ ...a, id: uuidv4() })));
    } catch (err: unknown) {
      setError((err as Error).message || (uiLang === 'he' ? 'שגיאה ביצירת זוויות' : 'Error generating angles'));
    } finally { setLoading(false); }
  };

  const addCustomAngle = () => {
    if (!customTitle.trim() || !customDesc.trim()) return;
    onAnglesChange([...angles, { id: uuidv4(), title: customTitle.trim(), description: customDesc.trim(), isCustom: true }]);
    setCustomTitle(''); setCustomDesc('');
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>{t(uiLang, 'step3Title')}</CardTitle>
        <p className="text-sm text-gray-500">{t(uiLang, 'step3Subtitle')}</p>
      </CardHeader>
      <CardContent className="space-y-5">
        {hasOwnAngles === null && (
          <div className="space-y-3">
            <p className="text-sm">{t(uiLang, 'hasOwnAngles')}</p>
            <div className="flex gap-3">
              <Button variant="outline" onClick={() => setHasOwnAngles(true)}>{t(uiLang, 'enterOwn')}</Button>
              <Button variant="outline" onClick={() => { setHasOwnAngles(false); generateAngles(); }}>{t(uiLang, 'generateAnglesBtn')}</Button>
            </div>
          </div>
        )}

        {hasOwnAngles === false && loading && <p className="text-sm text-gray-500">{t(uiLang, 'generatingAngles')}</p>}
        {error && <Alert variant="destructive"><AlertDescription>{error}</AlertDescription></Alert>}

        {hasOwnAngles === true && (
          <div className="space-y-3 border p-3 rounded-lg">
            <p className="text-sm font-medium">{t(uiLang, 'addAngleTitle')}</p>
            <Input placeholder={t(uiLang, 'angleName')} value={customTitle} onChange={(e) => setCustomTitle(e.target.value)} dir={dir} />
            <Textarea placeholder={t(uiLang, 'angleDescLabel')} value={customDesc} onChange={(e) => setCustomDesc(e.target.value)} dir={dir} rows={2} />
            <Button variant="outline" size="sm" onClick={addCustomAngle} disabled={!customTitle.trim() || !customDesc.trim()}>{t(uiLang, 'addAngleBtn')}</Button>
          </div>
        )}

        {angles.length > 0 && (
          <div className="space-y-2">
            <p className="text-sm font-medium">{t(uiLang, 'selectPrimaryAngle')}</p>
            {angles.map((angle) => (
              <div
                key={angle.id}
                className={`p-3 border rounded-lg cursor-pointer transition-colors ${selectedAngle?.id === angle.id ? 'border-blue-400 bg-blue-50' : 'border-gray-200 hover:border-gray-300'}`}
                onClick={() => onSelect(angle)}
              >
                <p className="text-sm font-medium">{angle.title}{angle.isCustom ? ` ${t(uiLang, 'customAngle')}` : ''}</p>
                <p className="text-xs text-gray-500 mt-1">{angle.description}</p>
              </div>
            ))}
          </div>
        )}

        {hasOwnAngles !== null && (
          <Button variant="ghost" size="sm" onClick={() => { setHasOwnAngles(null); onAnglesChange([]); }}>{t(uiLang, 'startOver')}</Button>
        )}

        <div className="flex gap-3">
          <Button variant="outline" onClick={onBack}>{t(uiLang, 'back')}</Button>
          <Button onClick={onNext} disabled={!selectedAngle} className="flex-1">
            {selectedAngle ? t(uiLang, 'nextStep4') : t(uiLang, 'selectAngleFirst')}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
