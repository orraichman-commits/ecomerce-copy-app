'use client';

import { useState, useCallback, useRef, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { ProductInput, ExtractedProductData, ImageAnalysis } from '@/types';
import { useAppStore } from '@/lib/store';
import { t } from '@/lib/i18n';

interface Props {
  value: ProductInput;
  onChange: (v: ProductInput) => void;
  onExtracted: (data: ExtractedProductData | undefined) => void;
  onImageAnalyzed: (data: ImageAnalysis | undefined) => void;
  extractedData?: ExtractedProductData;
  imageAnalysis?: ImageAnalysis;
  onNext: () => void;
}

export function Step1ProductInput({ value, onChange, onExtracted, onImageAnalyzed, extractedData, imageAnalysis, onNext }: Props) {
  const { settings, uiLang } = useAppStore();
  const [extracting, setExtracting] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [extractError, setExtractError] = useState('');
  const [imageError, setImageError] = useState('');
  const [imageFileName, setImageFileName] = useState('');
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  // Keep a ref to current value so document paste handler has fresh data
  const valueRef = useRef(value);
  useEffect(() => { valueRef.current = value; }, [value]);

  const processImageFile = useCallback(async (file: File, currentValue: ProductInput) => {
    // Accept any image/* type
    if (!file.type.startsWith('image/')) {
      setImageError(uiLang === 'he' ? 'הקובץ אינו תמונה' : 'File is not an image');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setImageError(uiLang === 'he' ? 'התמונה גדולה מדי (מקסימום 5MB)' : 'Image too large (max 5MB)');
      return;
    }
    // Normalize mime type: some screenshots come as image/png regardless
    const mimeType = file.type || 'image/png';
    setImageFileName(file.name || (uiLang === 'he' ? 'תמונה מהלוח' : 'Pasted image'));
    setImageError('');

    const reader = new FileReader();
    reader.onload = async (ev) => {
      const dataUrl = ev.target?.result as string;
      const base64 = dataUrl.split(',')[1];
      onChange({ ...currentValue, imageBase64: base64, imageMimeType: mimeType });
      if (!settings?.validated) return;
      setAnalyzing(true); onImageAnalyzed(undefined);
      try {
        const res = await fetch('/api/analyze-image', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            provider: settings.provider,
            apiKey: settings.apiKey,
            imageBase64: base64,
            imageMimeType: mimeType,
            productName: currentValue.name,
          }),
        });
        const data = await res.json();
        onImageAnalyzed(data);
        if (!data.success) setImageError(data.error || (uiLang === 'he' ? 'ניתוח תמונה נכשל' : 'Image analysis failed'));
      } catch {
        setImageError(uiLang === 'he' ? 'שגיאת שרת בניתוח תמונה' : 'Server error during image analysis');
      } finally {
        setAnalyzing(false);
      }
    };
    reader.readAsDataURL(file);
  }, [onChange, onImageAnalyzed, settings, uiLang]);

  // Document-level paste listener — works anywhere on the page
  useEffect(() => {
    const handleDocumentPaste = async (e: ClipboardEvent) => {
      // Don't intercept paste inside text inputs/textareas
      const target = e.target as HTMLElement;
      if (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA') return;
      const items = Array.from(e.clipboardData?.items || []);
      const imageItem = items.find((item) => item.type.startsWith('image/'));
      if (!imageItem) return;
      const file = imageItem.getAsFile();
      if (file) await processImageFile(file, valueRef.current);
    };
    document.addEventListener('paste', handleDocumentPaste);
    return () => document.removeEventListener('paste', handleDocumentPaste);
  }, [processImageFile]);

  const handleFileInput = useCallback(async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) await processImageFile(file, value);
    if (fileInputRef.current) fileInputRef.current.value = '';
  }, [value, processImageFile]);

  const handleDrop = useCallback(async (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) await processImageFile(file, value);
  }, [value, processImageFile]);

  const handleExtractUrl = async () => {
    if (!value.url) return;
    setExtracting(true); setExtractError(''); onExtracted(undefined);
    try {
      const res = await fetch('/api/extract-url', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: value.url }),
      });
      const data = await res.json();
      onExtracted(data);
      if (!data.success) setExtractError(data.blockedReason || data.error || (uiLang === 'he' ? 'חילוץ נכשל' : 'Extraction failed'));
    } catch {
      setExtractError(uiLang === 'he' ? 'שגיאת שרת בחילוץ URL' : 'Server error');
    } finally {
      setExtracting(false);
    }
  };

  const dir = uiLang === 'he' ? 'rtl' : 'ltr';

  return (
    <Card>
      <CardHeader>
        <CardTitle>{t(uiLang, 'step1Title')}</CardTitle>
        <p className="text-sm text-gray-500">{t(uiLang, 'step1Subtitle')}</p>
      </CardHeader>
      <CardContent className="space-y-5">
        <div className="space-y-2">
          <Label>{t(uiLang, 'productName')}</Label>
          <Input
            placeholder={t(uiLang, 'productNamePlaceholder')}
            value={value.name}
            onChange={(e) => onChange({ ...value, name: e.target.value })}
            dir={dir}
          />
        </div>

        <div className="space-y-2">
          <Label>
            {t(uiLang, 'brandName')}{' '}
            <span className="text-gray-400 font-normal text-xs">({t(uiLang, 'brandNameSubtitle')})</span>
          </Label>
          <Input
            placeholder={t(uiLang, 'brandNamePlaceholder')}
            value={value.brandName || ''}
            onChange={(e) => onChange({ ...value, brandName: e.target.value })}
            dir={dir}
          />
          <p className="text-xs text-gray-400">{t(uiLang, 'brandNameHint')}</p>
        </div>

        <div className="space-y-2">
          <Label>{t(uiLang, 'productUrl')}</Label>
          <div className="flex gap-2">
            <Input
              placeholder="https://..."
              value={value.url || ''}
              onChange={(e) => onChange({ ...value, url: e.target.value })}
              dir="ltr"
            />
            <Button variant="outline" onClick={handleExtractUrl} disabled={!value.url || extracting}>
              {extracting ? t(uiLang, 'extracting') : t(uiLang, 'extractInfo')}
            </Button>
          </div>
          {extractError && <Alert variant="destructive"><AlertDescription className="text-sm">{extractError}</AlertDescription></Alert>}
          {extractedData?.success && (
            <div className="p-3 bg-green-50 border border-green-200 rounded space-y-1">
              <p className="text-sm font-medium text-green-800">{t(uiLang, 'extractSuccess')}</p>
              {extractedData.title && <p className="text-xs text-green-700">{extractedData.title}</p>}
              {extractedData.sellingPoints && extractedData.sellingPoints.length > 0 && (
                <p className="text-xs text-green-700">{extractedData.sellingPoints.length} {t(uiLang, 'sellingPointsFound')}</p>
              )}
              {extractedData.reviews && extractedData.reviews.length > 0 && (
                <p className="text-xs text-green-700">{extractedData.reviews.length} {t(uiLang, 'reviewsFound')}</p>
              )}
            </div>
          )}
        </div>

        <div className="space-y-2">
          <Label>{t(uiLang, 'productImage')}</Label>
          <div
            className={`border-2 border-dashed rounded-lg p-6 text-center transition-colors cursor-pointer ${isDragging ? 'border-blue-400 bg-blue-50' : 'border-gray-200 hover:border-gray-300'}`}
            onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
            tabIndex={0}
            onKeyDown={(e) => e.key === 'Enter' && fileInputRef.current?.click()}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleFileInput}
              className="hidden"
            />
            {imageFileName ? (
              <div className="space-y-1">
                <p className="text-sm font-medium text-green-700">✓ {imageFileName}</p>
                {analyzing && <p className="text-xs text-gray-500">{t(uiLang, 'imageAnalyzing')}</p>}
                <p className="text-xs text-gray-400">{t(uiLang, 'imageReplaceHint')}</p>
              </div>
            ) : (
              <div className="space-y-1">
                <p className="text-sm text-gray-500">{t(uiLang, 'imageUploadHint')}</p>
                <p className="text-xs text-gray-400">{t(uiLang, 'imageFormats')}</p>
              </div>
            )}
          </div>
          {imageError && <Alert variant="destructive"><AlertDescription className="text-sm">{imageError}</AlertDescription></Alert>}
          {imageAnalysis?.success && (
            <div className="p-3 bg-blue-50 border border-blue-200 rounded space-y-1">
              <p className="text-sm font-medium text-blue-800">{t(uiLang, 'imageSuccess')}</p>
              <p className="text-xs text-blue-700">{imageAnalysis.description.substring(0, 150)}...</p>
              <div className="flex flex-wrap gap-1 mt-1">
                {imageAnalysis.visualAttributes.map((attr, i) => (
                  <Badge key={i} variant="secondary" className="text-xs">{attr}</Badge>
                ))}
              </div>
            </div>
          )}
          {!settings?.validated && (
            <p className="text-xs text-amber-600">{t(uiLang, 'imageNeedsProvider')}</p>
          )}
        </div>

        <Button onClick={onNext} disabled={!value.name.trim()} className="w-full">
          {t(uiLang, 'nextStep2')}
        </Button>
      </CardContent>
    </Card>
  );
}
