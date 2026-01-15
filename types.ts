export interface AdCreative {
  id: string;
  advertiserName: string;
  advertiserAvatar?: string;
  copy: string;
  headline: string;
  ctaType: string;
  explanation: string; // Analysis of why it scales
  daysRunning: number;
  imageUrl?: string;
  // New "Algorithm" fields
  activeAdSets: number; // How many ad sets are running this exact creative (>3 means scaling)
  saturationScore: number; // 0-100
  platforms: string[]; // Facebook, Instagram, Audience Network
  format: 'IMAGE' | 'VIDEO';
  // UNIQUE FEATURE: Targeting X-Ray
  targeting: {
    interests: string[];
    ageRange: string;
    gender: 'All' | 'Men' | 'Women';
  };
  region: string; // BR, MX, CO, US, etc.
}

export interface TargetingStrategy {
  topInterests: string[];
  behaviors: string[];
  demographics: string;
  bestPlacement: string;
}

export interface MiningReport {
  ads: AdCreative[];
  nicheInsights: {
    dominantAngle: string;
    avgDaysRunning: number;
    scalingTrigger: string; // What makes this niche buy
    targetingStrategy: TargetingStrategy; // SUGESTÃO DE PÚBLICO
  };
}

export enum Tab {
  MINER = 'MINER',
  ANALYZER = 'ANALYZER',
  FAVORITES = 'FAVORITES'
}

export interface AnalysisResult {
  score: number;
  strengths: string[];
  weaknesses: string[];
  scalingAdvice: string;
}

export type Region = 'BR' | 'LATAM_ES' | 'US' | 'GLOBAL';

export type SortOption = 'activeAdSets' | 'daysRunning' | 'saturationScore';