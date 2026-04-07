'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ProductIntelligenceSummary as Summary, DataSource } from '@/types';
import { useAppStore } from '@/lib/store';
import { t } from '@/lib/i18n';

const CONFIDENCE_COLORS = {
  high: 'bg-green-100 text-green-800 border-green-300',
  medium: 'bg-amber-100 text-amber-800 border-amber-300',
  low: 'bg-red-100 text-red-800 border-red-300',
};

interface Props {
  summary: Summary;
  dataSources: DataSource;
}

export function IntelligenceSummary({ summary, dataSources }: Props) {
  const { uiLang } = useAppStore();
  const dir = uiLang === 'he' ? 'rtl' : 'ltr';

  const confidenceLabel =
    summary.confidence === 'high' ? t(uiLang, 'confidenceHigh') :
    summary.confidence === 'medium' ? t(uiLang, 'confidenceMedium') :
    t(uiLang, 'confidenceLow');

  const rows = [
    { label: t(uiLang, 'whatItIs'), value: summary.whatItIs },
    { label: t(uiLang, 'whoItIsFor'), value: summary.whoItIsFor },
    { label: t(uiLang, 'mainPainPoint'), value: summary.mainPainPoint },
    { label: t(uiLang, 'desiredOutcome'), value: summary.mainDesiredOutcome },
    { label: t(uiLang, 'mainObjection'), value: summary.mainObjection },
    { label: t(uiLang, 'selectedAngleLabel'), value: summary.selectedAngle },
    { label: t(uiLang, 'toneLabel'), value: summary.selectedTone },
    { label: t(uiLang, 'intensityLabel'), value: summary.selectedIntensity },
  ];

  return (
    <Card className="border-2 border-blue-200">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg">{t(uiLang, 'intelligenceTitle')}</CardTitle>
          <div className={`px-3 py-1 rounded-full border text-sm font-medium ${CONFIDENCE_COLORS[summary.confidence]}`}>
            {t(uiLang, 'confidenceLabel')}: {confidenceLabel}
          </div>
        </div>
        <p className="text-sm text-gray-500">{summary.confidenceReason}</p>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          {rows.slice(0, 4).map(({ label, value }) => (
            <div key={label} className="space-y-1">
              <p className="text-xs text-gray-400 uppercase tracking-wide">{label}</p>
              <p className="text-sm font-medium" dir={dir}>{value}</p>
            </div>
          ))}
          {rows.slice(4).map(({ label, value }) => (
            <div key={label} className="space-y-1">
              <p className="text-xs text-gray-400 uppercase tracking-wide">{label}</p>
              <p className="text-sm font-medium" dir={dir}>{value}</p>
            </div>
          ))}
        </div>

        <div className="p-3 bg-purple-50 border border-purple-200 rounded-lg">
          <p className="text-xs text-purple-600 mb-1">{t(uiLang, 'lf8DriverLabel')}</p>
          <p className="text-sm font-bold text-purple-800">{summary.lf8Driver.name}</p>
          <p className="text-xs text-purple-700 mt-1">{summary.lf8Driver.connection}</p>
        </div>

        <div className="p-3 bg-gray-50 border rounded-lg">
          <p className="text-xs font-medium text-gray-600 mb-2">{t(uiLang, 'dataSourcesLabel')}</p>
          <div className="flex flex-wrap gap-2">
            {[
              { key: uiLang === 'he' ? 'שם מוצר' : 'Product Name', ok: dataSources.productName },
              { key: 'URL', ok: dataSources.urlExtracted, err: dataSources.urlError },
              { key: uiLang === 'he' ? 'תמונה' : 'Image', ok: dataSources.imageAnalyzed, err: dataSources.imageError },
              { key: uiLang === 'he' ? 'אווטארים' : 'Avatars', ok: dataSources.avatarsProvided },
            ].map(({ key, ok, err }) => (
              <span key={key} className={`px-2 py-1 rounded text-xs ${ok ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-500'}`}>
                {key} {ok ? '✓' : err ? `✗` : '—'}
              </span>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
