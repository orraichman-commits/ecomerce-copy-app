'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { GeneratedOutputs, ProductPageCopy, AdCopy, VideoScript } from '@/types';
import { useAppStore } from '@/lib/store';
import { t } from '@/lib/i18n';

function CopyBlock({ label, content, uiLang }: { label: string; content: string; uiLang: 'he' | 'en' }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => { await navigator.clipboard.writeText(content); setCopied(true); setTimeout(() => setCopied(false), 2000); };
  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium text-gray-500 uppercase tracking-wide">{label}</span>
        <Button variant="ghost" size="sm" onClick={copy} className="h-6 text-xs">
          {copied ? t(uiLang, 'copied') : t(uiLang, 'copy')}
        </Button>
      </div>
      <div className="p-3 bg-gray-50 rounded border text-sm" dir={uiLang === 'he' ? 'rtl' : 'ltr'}>{content}</div>
    </div>
  );
}

function ProductPageSection({ copy, uiLang }: { copy: ProductPageCopy; uiLang: 'he' | 'en' }) {
  const [copiedAll, setCopiedAll] = useState(false);
  const fullText = [
    `${t(uiLang, 'headlineLabel')}: ${copy.headline}`,
    `${t(uiLang, 'subheadlineLabel')}: ${copy.subheadline}`,
    `${t(uiLang, 'shortDescLabel')}: ${copy.shortDescription}`,
    '',
    ...copy.bulletPoints.map((b) => `• ${b}`),
    '',
    copy.salesSection,
    '',
    `CTA: ${copy.cta}`,
  ].join('\n');

  const handleCopyAll = async () => {
    try {
      await navigator.clipboard.writeText(fullText);
      setCopiedAll(true);
      setTimeout(() => setCopiedAll(false), 2000);
    } catch { /* clipboard access denied — silently ignore */ }
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <Button variant="outline" size="sm" onClick={handleCopyAll}>
          {copiedAll ? t(uiLang, 'copied') : t(uiLang, 'copyAll')}
        </Button>
      </div>
      <CopyBlock label={t(uiLang, 'headlineLabel')} content={copy.headline} uiLang={uiLang} />
      <CopyBlock label={t(uiLang, 'subheadlineLabel')} content={copy.subheadline} uiLang={uiLang} />
      <CopyBlock label={t(uiLang, 'shortDescLabel')} content={copy.shortDescription} uiLang={uiLang} />
      {copy.bulletPoints.map((b, i) => (
        <CopyBlock key={i} label={`${t(uiLang, 'bulletLabel')} ${i + 1}`} content={b} uiLang={uiLang} />
      ))}
      <CopyBlock label={t(uiLang, 'salesSectionLabel')} content={copy.salesSection} uiLang={uiLang} />
      <CopyBlock label={t(uiLang, 'ctaLabel')} content={copy.cta} uiLang={uiLang} />
    </div>
  );
}

function AdSection({ ad, index, uiLang }: { ad: AdCopy; index: number; uiLang: 'he' | 'en' }) {
  return (
    <div className="space-y-4 pb-4 border-b last:border-0">
      <div className="flex items-center gap-2">
        <Badge>{t(uiLang, 'adLabel')} {index + 1}</Badge>
        <span className="text-sm text-gray-500">{ad.angle}</span>
      </div>
      <CopyBlock label={t(uiLang, 'headlineLabel')} content={ad.headline} uiLang={uiLang} />
      <CopyBlock label="Primary Text" content={ad.primaryText} uiLang={uiLang} />
      <CopyBlock label={t(uiLang, 'ctaLabel')} content={ad.cta} uiLang={uiLang} />
      <div className="grid grid-cols-2 gap-3">
        <CopyBlock label={uiLang === 'he' ? 'גרסה קצרה' : 'Shorter Version'} content={ad.shorterVersion} uiLang={uiLang} />
        <CopyBlock label={uiLang === 'he' ? 'כותרת ביצועים' : 'Performance Headline'} content={ad.performanceHeadline} uiLang={uiLang} />
      </div>
      <CopyBlock label={uiLang === 'he' ? 'גרסה לקהל רחב' : 'Broad Audience Version'} content={ad.broadAudienceVersion} uiLang={uiLang} />
    </div>
  );
}

function VideoSection({ script, index, uiLang }: { script: VideoScript; index: number; uiLang: 'he' | 'en' }) {
  const [copiedScript, setCopiedScript] = useState(false);
  const full = `${t(uiLang, 'hookLabel')}: ${script.hook}\n\n${t(uiLang, 'problemLabel')}: ${script.problem}\n\n${t(uiLang, 'solutionLabel')}: ${script.solution}\n\nCTA: ${script.cta}`;

  const handleCopyScript = async () => {
    try {
      await navigator.clipboard.writeText(full);
      setCopiedScript(true);
      setTimeout(() => setCopiedScript(false), 2000);
    } catch { /* clipboard access denied — silently ignore */ }
  };

  return (
    <div className="space-y-4 pb-4 border-b last:border-0">
      <div className="flex items-center justify-between">
        <Badge>{t(uiLang, 'scriptLabel')} {index + 1}</Badge>
        <Button variant="ghost" size="sm" onClick={handleCopyScript}>
          {copiedScript ? t(uiLang, 'copied') : t(uiLang, 'copyScript')}
        </Button>
      </div>
      <CopyBlock label={t(uiLang, 'hookLabel')} content={script.hook} uiLang={uiLang} />
      <CopyBlock label={t(uiLang, 'problemLabel')} content={script.problem} uiLang={uiLang} />
      <CopyBlock label={t(uiLang, 'solutionLabel')} content={script.solution} uiLang={uiLang} />
      <CopyBlock label={t(uiLang, 'ctaLabel')} content={script.cta} uiLang={uiLang} />
      <CopyBlock label={t(uiLang, 'shortHookLabel')} content={script.shortHook} uiLang={uiLang} />
      <CopyBlock label={t(uiLang, 'voStructureLabel')} content={script.voiceoverStructure} uiLang={uiLang} />
    </div>
  );
}

interface Props {
  hebrewOutputs: GeneratedOutputs;
  englishOutputs?: GeneratedOutputs;
  onRegenerateSection: (section: 'productPage' | 'ads' | 'video') => void;
  onTranslate: () => void;
  translating: boolean;
  regenerating: string | null;
}

export function CopyOutput({ hebrewOutputs, englishOutputs, onRegenerateSection, onTranslate, translating, regenerating }: Props) {
  const { uiLang } = useAppStore();
  const [copyLang, setCopyLang] = useState<'he' | 'en'>('he');
  const outputs = copyLang === 'en' && englishOutputs ? englishOutputs : hebrewOutputs;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold">{t(uiLang, 'generatedCopy')}</h2>
        <div className="flex gap-2">
          <Button variant={copyLang === 'he' ? 'default' : 'outline'} size="sm" onClick={() => setCopyLang('he')}>עברית</Button>
          <Button
            variant={copyLang === 'en' ? 'default' : 'outline'}
            size="sm"
            onClick={() => { setCopyLang('en'); if (!englishOutputs) onTranslate(); }}
            disabled={translating}
          >
            {translating ? t(uiLang, 'translating') : 'English'}
          </Button>
        </div>
      </div>

      <Tabs defaultValue="productPage">
        <TabsList className="w-full">
          <TabsTrigger value="productPage" className="flex-1">{t(uiLang, 'productPageTab')}</TabsTrigger>
          <TabsTrigger value="ads" className="flex-1">{t(uiLang, 'adsTab')}</TabsTrigger>
          <TabsTrigger value="video" className="flex-1">{t(uiLang, 'videoTab')}</TabsTrigger>
        </TabsList>

        <TabsContent value="productPage">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-base">{t(uiLang, 'productPageTab')}</CardTitle>
                <Button variant="outline" size="sm" onClick={() => onRegenerateSection('productPage')} disabled={regenerating === 'productPage'}>
                  {regenerating === 'productPage' ? t(uiLang, 'generatingSection') : t(uiLang, 'regenerate')}
                </Button>
              </div>
            </CardHeader>
            <CardContent><ProductPageSection copy={outputs.productPageCopy} uiLang={copyLang} /></CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="ads">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-base">{t(uiLang, 'adsTab')}</CardTitle>
                <Button variant="outline" size="sm" onClick={() => onRegenerateSection('ads')} disabled={regenerating === 'ads'}>
                  {regenerating === 'ads' ? t(uiLang, 'generatingSection') : t(uiLang, 'regenerate')}
                </Button>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              {outputs.adCopies.map((ad, i) => <AdSection key={i} ad={ad} index={i} uiLang={copyLang} />)}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="video">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-base">{t(uiLang, 'videoTab')}</CardTitle>
                <Button variant="outline" size="sm" onClick={() => onRegenerateSection('video')} disabled={regenerating === 'video'}>
                  {regenerating === 'video' ? t(uiLang, 'generatingSection') : t(uiLang, 'regenerate')}
                </Button>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              {outputs.videoScripts.map((s, i) => <VideoSection key={i} script={s} index={i} uiLang={copyLang} />)}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
