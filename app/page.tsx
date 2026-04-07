'use client';

import { useState, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { ApiKeyConfig } from '@/components/ApiKeyConfig';
import { Step1ProductInput } from '@/components/steps/Step1ProductInput';
import { Step2Avatars } from '@/components/steps/Step2Avatars';
import { Step3Angles } from '@/components/steps/Step3Angles';
import { Step4to6Config } from '@/components/steps/Step4to6Config';
import { IntelligenceSummary } from '@/components/IntelligenceSummary';
import { CopyOutput } from '@/components/output/CopyOutput';
import { ProjectHistory } from '@/components/ProjectHistory';
import { useAppStore } from '@/lib/store';
import { t } from '@/lib/i18n';
import {
  ProductInput, Avatar, MarketingAngle, Tone, Intensity, AvatarStrategy,
  ExtractedProductData, ImageAnalysis, ProductIntelligenceSummary,
  GeneratedOutputs, Project, DataSource,
} from '@/types';
import { v4 as uuidv4 } from 'uuid';

type Step = 1 | 2 | 3 | 4 | 'generating' | 'output';

export default function Home() {
  const { settings, saveProject, setCurrentProject, uiLang, setUiLang } = useAppStore();
  const [step, setStep] = useState<Step>(1);
  const [showHistory, setShowHistory] = useState(false);
  const [generatingStatus, setGeneratingStatus] = useState('');
  const [generateError, setGenerateError] = useState('');
  const [regenerating, setRegenerating] = useState<string | null>(null);
  const [regenerateError, setRegenerateError] = useState('');
  const [translating, setTranslating] = useState(false);
  const [translateError, setTranslateError] = useState('');
  const [projectId] = useState(uuidv4());

  // Pending project waiting for save decision
  const [pendingProject, setPendingProject] = useState<Project | null>(null);
  const [projectSaved, setProjectSaved] = useState(false);

  const [productInput, setProductInput] = useState<ProductInput>({ name: '' });
  const [avatars, setAvatars] = useState<Avatar[]>([]);
  const [avatarStrategy, setAvatarStrategy] = useState<AvatarStrategy>('primary');
  const [primaryAvatarId, setPrimaryAvatarId] = useState<string | undefined>();
  const [angles, setAngles] = useState<MarketingAngle[]>([]);
  const [selectedAngle, setSelectedAngle] = useState<MarketingAngle | undefined>();
  const [tone, setTone] = useState<Tone>('direct');
  const [intensity, setIntensity] = useState<Intensity>('balanced');
  const [thingsToAvoid, setThingsToAvoid] = useState<string[]>([]);
  const [extractedData, setExtractedData] = useState<ExtractedProductData | undefined>();
  const [imageAnalysis, setImageAnalysis] = useState<ImageAnalysis | undefined>();
  const [intelligence, setIntelligence] = useState<ProductIntelligenceSummary | undefined>();
  const [hebrewOutputs, setHebrewOutputs] = useState<GeneratedOutputs | undefined>();
  const [englishOutputs, setEnglishOutputs] = useState<GeneratedOutputs | undefined>();

  const dir = uiLang === 'he' ? 'rtl' : 'ltr';

  const buildDataSources = useCallback((): DataSource => ({
    productName: !!productInput.name,
    urlExtracted: !!extractedData?.success,
    imageAnalyzed: !!imageAnalysis?.success,
    avatarsProvided: avatars.length > 0,
    urlError: extractedData?.success === false ? (extractedData.blockedReason || extractedData.error) : undefined,
    imageError: imageAnalysis?.success === false ? imageAnalysis.error : undefined,
  }), [productInput.name, extractedData, imageAnalysis, avatars]);

  const callGenerate = async (action: string, extra?: object) => {
    if (!settings?.validated) throw new Error('No API key configured');
    const res = await fetch('/api/generate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        provider: settings.provider,
        apiKey: settings.apiKey,
        action,
        productName: productInput.name,
        brandName: productInput.brandName || undefined,
        avatars,
        primaryAvatarId,
        selectedAngle,
        tone,
        intensity,
        thingsToAvoid,
        extracted: extractedData,
        imageAnalysis,
        ...extra,
      }),
    });
    const data = await res.json();
    if (data.error) throw new Error(data.error);
    return data;
  };

  const handleGenerate = async () => {
    if (!settings?.validated) { setGenerateError(uiLang === 'he' ? 'נא להגדיר מפתח API תחילה' : 'Please set up an API key first'); return; }
    setStep('generating'); setGenerateError(''); setPendingProject(null); setProjectSaved(false); setRegenerateError(''); setTranslateError('');
    try {
      setGeneratingStatus(t(uiLang, 'generatingStrategy'));
      const strategyData = await callGenerate('strategy');
      const dataSources = buildDataSources();
      const intel: ProductIntelligenceSummary = { ...strategyData.intelligence, selectedTone: tone, selectedIntensity: intensity, dataSources };
      setIntelligence(intel);

      setGeneratingStatus(t(uiLang, 'generatingProductPage'));
      const productPageData = await callGenerate('productPage', { intelligence: intel });

      setGeneratingStatus(t(uiLang, 'generatingAds'));
      const adsData = await callGenerate('ads', { intelligence: intel });

      setGeneratingStatus(t(uiLang, 'generatingVideo'));
      const videoData = await callGenerate('video', { intelligence: intel });

      const outputs: GeneratedOutputs = {
        productPageCopy: productPageData.productPageCopy,
        adCopies: adsData.adCopies,
        videoScripts: videoData.videoScripts,
        language: 'he',
      };
      setHebrewOutputs(outputs);

      // Build project but don't auto-save — let user decide
      const project: Project = {
        id: projectId, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(),
        productInput, avatars, avatarStrategy, primaryAvatarId,
        customAngles: angles, selectedAngle, tone, intensity, thingsToAvoid,
        extractedData, imageAnalysis, intelligence: intel, outputs,
      };
      setPendingProject(project);
      setStep('output');
    } catch (err: unknown) {
      setGenerateError((err as Error).message || (uiLang === 'he' ? 'שגיאה ביצירת הקופי' : 'Error generating copy'));
      setStep(4);
    }
  };

  const handleSaveProject = () => {
    if (pendingProject) { saveProject(pendingProject); setProjectSaved(true); setPendingProject(null); }
  };

  const handleRegenerateSection = async (section: 'productPage' | 'ads' | 'video') => {
    if (!settings?.validated || !intelligence) return;
    setRegenerating(section);
    setRegenerateError('');
    try {
      const data = await callGenerate(section, { intelligence });
      if (section === 'productPage' && hebrewOutputs) { setHebrewOutputs({ ...hebrewOutputs, productPageCopy: data.productPageCopy }); setEnglishOutputs(undefined); }
      else if (section === 'ads' && hebrewOutputs) { setHebrewOutputs({ ...hebrewOutputs, adCopies: data.adCopies }); setEnglishOutputs(undefined); }
      else if (section === 'video' && hebrewOutputs) { setHebrewOutputs({ ...hebrewOutputs, videoScripts: data.videoScripts }); setEnglishOutputs(undefined); }
    } catch (err: unknown) {
      setRegenerateError((err as Error).message || (uiLang === 'he' ? 'שגיאה ביצירה מחדש' : 'Regeneration failed'));
    } finally { setRegenerating(null); }
  };

  const handleTranslate = async () => {
    if (!settings?.validated || !hebrewOutputs) return;
    setTranslating(true);
    setTranslateError('');
    try {
      const res = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ provider: settings.provider, apiKey: settings.apiKey, action: 'translate', productName: productInput.name, avatars, tone, intensity, thingsToAvoid, translateContent: hebrewOutputs }),
      });
      const data = await res.json();
      if (data.error) throw new Error(data.error);
      setEnglishOutputs({ ...data.translated, language: 'en' });
    } catch (err: unknown) {
      setTranslateError((err as Error).message || (uiLang === 'he' ? 'שגיאה בתרגום' : 'Translation failed'));
    } finally { setTranslating(false); }
  };

  const handleOpenProject = (project: Project) => {
    setCurrentProject(project);
    setProductInput(project.productInput);
    setAvatars(project.avatars);
    setAvatarStrategy(project.avatarStrategy);
    setPrimaryAvatarId(project.primaryAvatarId);
    setAngles(project.customAngles || []);
    setSelectedAngle(project.selectedAngle);
    setTone(project.tone);
    setIntensity(project.intensity);
    setThingsToAvoid(project.thingsToAvoid);
    setExtractedData(project.extractedData);
    setImageAnalysis(project.imageAnalysis);
    setIntelligence(project.intelligence);
    setPendingProject(null); setProjectSaved(true);
    if (project.outputs) { setHebrewOutputs(project.outputs); setStep('output'); }
    else setStep(1);
    setShowHistory(false);
  };

  const handleNewProject = () => {
    setCurrentProject(null);
    setProductInput({ name: '' }); setAvatars([]); setAvatarStrategy('primary'); setPrimaryAvatarId(undefined);
    setAngles([]); setSelectedAngle(undefined); setTone('direct'); setIntensity('balanced'); setThingsToAvoid([]);
    setExtractedData(undefined); setImageAnalysis(undefined); setIntelligence(undefined);
    setHebrewOutputs(undefined); setEnglishOutputs(undefined); setGenerateError('');
    setPendingProject(null); setProjectSaved(false); setRegenerateError(''); setTranslateError('');
    setStep(1);
  };

  return (
    <div className="min-h-screen bg-gray-50" dir={dir}>
      <header className="bg-white border-b sticky top-0 z-10">
        <div className="max-w-4xl mx-auto px-4 py-3 flex items-center justify-between">
          <div>
            <h1 className="text-lg font-bold">{t(uiLang, 'appTitle')}</h1>
            <p className="text-xs text-gray-500">{t(uiLang, 'appSubtitle')}</p>
          </div>
          <div className="flex gap-2 items-center">
            {/* Language toggle */}
            <div className="flex border rounded-lg overflow-hidden text-xs">
              <button
                className={`px-3 py-1.5 font-medium transition-colors ${uiLang === 'he' ? 'bg-blue-600 text-white' : 'bg-white text-gray-600 hover:bg-gray-50'}`}
                onClick={() => setUiLang('he')}
              >
                עב
              </button>
              <button
                className={`px-3 py-1.5 font-medium transition-colors ${uiLang === 'en' ? 'bg-blue-600 text-white' : 'bg-white text-gray-600 hover:bg-gray-50'}`}
                onClick={() => setUiLang('en')}
              >
                EN
              </button>
            </div>
            <Button variant="outline" size="sm" onClick={() => setShowHistory(!showHistory)}>
              {showHistory ? t(uiLang, 'back') : t(uiLang, 'projects')}
            </Button>
            {step !== 1 && (
              <Button variant="ghost" size="sm" onClick={handleNewProject}>{t(uiLang, 'newProject')}</Button>
            )}
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-6 space-y-6">
        <ApiKeyConfig />

        {showHistory ? (
          <ProjectHistory onOpen={handleOpenProject} />
        ) : (
          <>
            {typeof step === 'number' && step <= 4 && (
              <div className="flex gap-2">
                {[1, 2, 3, 4].map((s) => (
                  <div key={s} className={`flex-1 h-1.5 rounded-full ${step >= s ? 'bg-blue-500' : 'bg-gray-200'}`} />
                ))}
              </div>
            )}

            {step === 1 && (
              <Step1ProductInput
                value={productInput} onChange={setProductInput}
                onExtracted={setExtractedData} onImageAnalyzed={setImageAnalysis}
                extractedData={extractedData} imageAnalysis={imageAnalysis}
                onNext={() => setStep(2)}
              />
            )}

            {step === 2 && (
              <Step2Avatars
                avatars={avatars} onChange={setAvatars}
                strategy={avatarStrategy} onStrategyChange={setAvatarStrategy}
                primaryAvatarId={primaryAvatarId} onPrimaryChange={setPrimaryAvatarId}
                onNext={() => setStep(3)} onBack={() => setStep(1)}
              />
            )}

            {step === 3 && (
              <Step3Angles
                productName={productInput.name} avatars={avatars}
                extracted={extractedData} imageAnalysis={imageAnalysis}
                angles={angles} onAnglesChange={setAngles}
                selectedAngle={selectedAngle} onSelect={setSelectedAngle}
                onNext={() => setStep(4)} onBack={() => setStep(2)}
              />
            )}

            {step === 4 && (
              <>
                <Step4to6Config
                  tone={tone} onToneChange={setTone}
                  intensity={intensity} onIntensityChange={setIntensity}
                  thingsToAvoid={thingsToAvoid} onThingsToAvoidChange={setThingsToAvoid}
                  onNext={handleGenerate} onBack={() => setStep(3)}
                />
                {generateError && (
                  <div className="p-4 bg-red-50 border border-red-200 rounded-lg text-sm text-red-800">{generateError}</div>
                )}
              </>
            )}

            {step === 'generating' && (
              <Card>
                <CardContent className="py-12 text-center space-y-4">
                  <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto" />
                  <p className="text-sm font-medium">{generatingStatus || t(uiLang, 'generatingCopy')}</p>
                  <p className="text-xs text-gray-400">{t(uiLang, 'generatingNote')}</p>
                </CardContent>
              </Card>
            )}

            {step === 'output' && intelligence && hebrewOutputs && (
              <div className="space-y-6">
                {/* Save prompt — shown until user decides */}
                {pendingProject && !projectSaved && (
                  <div className="p-4 bg-amber-50 border border-amber-200 rounded-lg flex items-center justify-between gap-4">
                    <div>
                      <p className="text-sm font-medium text-amber-900">{t(uiLang, 'savePromptTitle')}</p>
                      <p className="text-xs text-amber-700">{t(uiLang, 'savePromptDesc')}</p>
                    </div>
                    <div className="flex gap-2 shrink-0">
                      <Button size="sm" onClick={handleSaveProject}>{t(uiLang, 'saveProject')}</Button>
                      <Button size="sm" variant="outline" onClick={() => setPendingProject(null)}>{t(uiLang, 'dontSave')}</Button>
                    </div>
                  </div>
                )}
                {projectSaved && (
                  <div className="p-3 bg-green-50 border border-green-200 rounded-lg text-sm text-green-800">
                    {t(uiLang, 'projectSaved')}
                  </div>
                )}

                <IntelligenceSummary summary={intelligence} dataSources={intelligence.dataSources} />
                {regenerateError && (
                  <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-800">{regenerateError}</div>
                )}
                {translateError && (
                  <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-800">{translateError}</div>
                )}
                <CopyOutput
                  hebrewOutputs={hebrewOutputs} englishOutputs={englishOutputs}
                  onRegenerateSection={handleRegenerateSection}
                  onTranslate={handleTranslate}
                  translating={translating} regenerating={regenerating}
                />
                <div className="flex gap-3">
                  <Button variant="outline" onClick={() => setStep(4)}>{t(uiLang, 'backToSettings')}</Button>
                  <Button variant="outline" onClick={handleNewProject}>{t(uiLang, 'newProject')}</Button>
                </div>
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
}
