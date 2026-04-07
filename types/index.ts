export type AIProvider = 'openai' | 'anthropic';
export type Tone = 'direct' | 'emotional' | 'premium' | 'ugc' | 'aggressive';
export type Intensity = 'safe' | 'balanced' | 'aggressive';
export type AvatarStrategy = 'primary' | 'variations';

export interface Avatar {
  id: string;
  name: string;
  description: string;
  isPrimary?: boolean;
}

export interface MarketingAngle {
  id: string;
  title: string;
  description: string;
  isCustom?: boolean;
}

export interface ProductInput {
  name: string;
  brandName?: string;
  url?: string;
  imageBase64?: string;
  imageMimeType?: string;
}

export interface ExtractedProductData {
  title?: string;
  description?: string;
  sellingPoints?: string[];
  reviews?: string[];
  success: boolean;
  error?: string;
  blockedReason?: string;
}

export interface ImageAnalysis {
  description: string;
  visualAttributes: string[];
  success: boolean;
  error?: string;
}

export interface LF8Driver {
  name: string;
  description: string;
  connection: string;
}

export type ConfidenceLevel = 'high' | 'medium' | 'low';

export interface DataSource {
  productName: boolean;
  urlExtracted: boolean;
  imageAnalyzed: boolean;
  avatarsProvided: boolean;
  urlError?: string;
  imageError?: string;
}

export interface ProductIntelligenceSummary {
  whatItIs: string;
  whoItIsFor: string;
  mainPainPoint: string;
  mainDesiredOutcome: string;
  mainObjection: string;
  selectedAngle: string;
  selectedTone: Tone;
  selectedIntensity: Intensity;
  lf8Driver: LF8Driver;
  dataSources: DataSource;
  confidence: ConfidenceLevel;
  confidenceReason: string;
}

export interface ProductPageCopy {
  headline: string;
  subheadline: string;
  shortDescription: string;
  bulletPoints: string[];
  salesSection: string;
  cta: string;
}

export interface AdCopy {
  headline: string;
  primaryText: string;
  cta: string;
  angle: string;
  shorterVersion: string;
  performanceHeadline: string;
  broadAudienceVersion: string;
}

export interface VideoScript {
  hook: string;
  problem: string;
  solution: string;
  cta: string;
  shortHook: string;
  voiceoverStructure: string;
}

export interface GeneratedOutputs {
  productPageCopy: ProductPageCopy;
  adCopies: AdCopy[];
  videoScripts: VideoScript[];
  language: 'he' | 'en';
}

export interface Project {
  id: string;
  createdAt: string;
  updatedAt: string;
  productInput: ProductInput;
  avatars: Avatar[];
  avatarStrategy: AvatarStrategy;
  primaryAvatarId?: string;
  customAngles?: MarketingAngle[];
  selectedAngle?: MarketingAngle;
  tone: Tone;
  intensity: Intensity;
  thingsToAvoid: string[];
  extractedData?: ExtractedProductData;
  imageAnalysis?: ImageAnalysis;
  intelligence?: ProductIntelligenceSummary;
  outputs?: GeneratedOutputs;
  translatedOutputs?: GeneratedOutputs;
}

export interface AppSettings {
  provider: AIProvider;
  apiKey: string;
  validated: boolean;
}
