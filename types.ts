
export enum AppView {
  DASHBOARD = 'DASHBOARD',
  AI_GENERATOR = 'AI_GENERATOR',
  BOOK_COVER = 'BOOK_COVER',
  MUSIC_COVER = 'MUSIC_COVER',
  LOGO_CREATOR = 'LOGO_CREATOR',
  BRANDING_GENERATOR = 'BRANDING_GENERATOR',
  MAGIC_EDITOR = 'MAGIC_EDITOR',
  ANALYZER = 'ANALYZER',
  BG_STUDIO = 'BG_STUDIO',
  VIDEO_PROMO = 'VIDEO_PROMO',
  BG_REMOVER = 'BG_REMOVER',
  UPSCALE = 'UPSCALE',
  TTS = 'TTS',
  ICON_GEN = 'ICON_GEN',
  IMAGE_EXPAND = 'IMAGE_EXPAND',
  SPINE_CALC = 'SPINE_CALC',
  COLORIZER = 'COLORIZER',
  OBJECT_REMOVER = 'OBJECT_REMOVER',
  TRANSCRIPTION = 'TRANSCRIPTION',
  SOCIAL_KIT = 'SOCIAL_KIT',
  COPYWRITER = 'COPYWRITER',
  AD_BANNER = 'AD_BANNER',
  IMAGE_CONVERTER = 'IMAGE_CONVERTER',
  LITERARY_STUDIO = 'LITERARY_STUDIO',
  STUDIO_PHOTO_GEN = 'STUDIO_PHOTO_GEN'
}

export type AspectRatio = '1:1' | '3:4' | '4:3' | '9:16' | '16:9';
export type ImageSize = '1K' | '2K' | '4K';
export type ImageModel = 'gemini-2.5-flash-image' | 'imagen-4.0-generate-001';

export interface ImageAdjustments {
  brightness: number;
  contrast: number;
  saturation: number;
  blur: number;
  sepia: number;
  grayscale: number;
}

export interface GenerationConfig {
  aspectRatio: AspectRatio;
  imageSize: ImageSize;
  model: ImageModel;
}

export interface BookCoverParams {
  title: string;
  author: string;
  genres: string[];
  style: string;
  visualElements: string;
  prompt: string;
  config: GenerationConfig;
}

export interface LogoParams {
  brandName: string;
  slogan: string;
  industry: string;
  targetAudience: string;
  personality: string[];
  style: string;
  colorPalette: string;
  symbols: string;
  config: GenerationConfig;
}
