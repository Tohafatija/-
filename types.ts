
export type Language = 'en' | 'ar';

export enum SafetyStatus {
  SAFE = 'safe',
  CAUTION = 'caution',
  UNSAFE = 'unsafe'
}

export interface AnalysisResult {
  productName: string;
  status: SafetyStatus;
  reasons: string[];
  ingredients: string[];
  harmfulComponents: string[];
  alternatives: string[];
  ageSuitability: string;
  allergenAlerts: string[];
  timestamp?: number; // Added for history tracking
}

export interface TranslationStrings {
  appName: string;
  shortDesc: string;
  scanBtn: string;
  historyBtn: string;
  communityBtn: string;
  tipsBtn: string;
  safeLabel: string;
  cautionLabel: string;
  unsafeLabel: string;
  reasonsTitle: string;
  alternativesTitle: string;
  allergensTitle: string;
  scanInstruction: string;
  analyzing: string;
  backHome: string;
}
