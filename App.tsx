
import React, { useState } from 'react';
import { AppView } from './types';
import Dashboard from './views/Dashboard';
import BookCoverCreator from './views/BookCoverCreator';
import MusicCoverCreator from './views/MusicCoverCreator';
import ImageEditor from './views/ImageEditor';
import ImageAnalyzer from './views/ImageAnalyzer';
import LogoCreator from './views/LogoCreator';
import BrandingGenerator from './views/BrandingGenerator';
import VideoGenerator from './views/VideoGenerator';
import AIImageGenerator from './views/AIImageGenerator';
import UniversalTool from './views/UniversalTool';
import TextToSpeech from './views/TextToSpeech';
import SpineCalculator from './views/SpineCalculator';
import TranscriptionStudio from './views/TranscriptionStudio';
import CreativeWriter from './views/CreativeWriter';
import ImageConverter from './views/ImageConverter';
import LiteraryStudio from './views/LiteraryStudio';
import ProductStudio from './views/ProductStudio';
import SocialMediaKit from './views/SocialMediaKit';
import StudioPhotoGenerator from './views/StudioPhotoGenerator';
import SuperResolutionStudio from './views/SuperResolutionStudio';
import ApiKeySelection from './components/ApiKeySelection';
import LuminaAssistant from './components/LuminaAssistant';

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<AppView>(AppView.DASHBOARD);
  const [initialInstruction, setInitialInstruction] = useState<string | undefined>();
  const [isKeyValidated, setIsKeyValidated] = useState(false);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(true);

  const handleNavigate = (view: AppView, instruction?: string) => {
    setInitialInstruction(instruction);
    setCurrentView(view);
  };

  const menuItems = [
    { id: AppView.DASHBOARD, label: 'Central', icon: '⚡' },
    { id: AppView.AI_GENERATOR, label: 'Pikaso Gen', icon: '🎨' },
    { id: AppView.STUDIO_PHOTO_GEN, label: 'Studio', icon: '📸' },
    { id: AppView.LITERARY_STUDIO, label: 'Editorial', icon: '📚' },
    { id: AppView.LOGO_CREATOR, label: 'Logos', icon: '💎' },
    { id: AppView.SOCIAL_KIT, label: 'Social Hub', icon: '📱' },
    { id: AppView.MAGIC_EDITOR, label: 'Editor Lab', icon: '🪄' },
    { id: AppView.VIDEO_PROMO, label: 'Video AI', icon: '🎬' },
  ];

  return (
    <div className="h-screen flex bg-[#050505] text-zinc-50 overflow-hidden font-inter select-none">
      {!isKeyValidated && <ApiKeySelection onValidated={() => setIsKeyValidated(true)} />}

      <nav className={`shrink-0 border-r border-white/5 flex flex-col transition-all duration-500 ease-in-out ${isSidebarCollapsed ? 'w-20' : 'w-64'} bg-[#080808] z-50`}>
        <div className="h-20 flex items-center justify-center border-b border-white/5 relative group cursor-pointer" onClick={() => handleNavigate(AppView.DASHBOARD)}>
          <div className="w-10 h-10 bg-[#00ff88] rounded-xl flex items-center justify-center shadow-[0_0_20px_rgba(0,255,136,0.3)] group-hover:scale-110 transition-transform duration-500">
            <span className="text-black font-black text-xs">LP+</span>
          </div>
          {!isSidebarCollapsed && (
            <span className="ml-3 mono text-sm font-bold tracking-tighter neon-text opacity-80 group-hover:opacity-100 transition-opacity">LAB CREATE+</span>
          )}
        </div>

        <div className="flex-1 py-10 px-3 space-y-1.5 overflow-y-auto scrollbar-hide">
          {menuItems.map((item) => (
            <button
              key={item.id}
              onClick={() => handleNavigate(item.id)}
              className={`w-full flex items-center gap-4 px-4 py-3.5 rounded-2xl transition-all duration-300 group ${
                currentView === item.id 
                ? 'bg-[#00ff8815] text-[#00ff88] border border-[#00ff8822]' 
                : 'text-zinc-600 hover:text-white hover:bg-white/5'
              }`}
            >
              <span className="text-xl shrink-0 group-hover:scale-110 transition-transform">{item.icon}</span>
              {!isSidebarCollapsed && <span className="text-[10px] font-black uppercase tracking-[0.2em]">{item.label}</span>}
            </button>
          ))}
        </div>

        <div className="p-4 border-t border-white/5">
          <button 
            onClick={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
            className="w-full flex items-center justify-center py-3 rounded-xl text-zinc-700 hover:text-[#00ff88] transition-colors bg-white/5 hover:bg-white/10"
          >
            <svg className={`w-4 h-4 transition-transform duration-500 ${isSidebarCollapsed ? 'rotate-180' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 19l-7-7 7-7" />
            </svg>
          </button>
        </div>
      </nav>

      <main className="flex-1 flex flex-col relative overflow-hidden">
        <header className="h-20 shrink-0 flex items-center justify-between px-10 border-b border-white/5 bg-[#080808]/80 backdrop-blur-xl z-40">
          <div className="flex items-center gap-4">
             <div className="flex flex-col">
                <div className="flex items-center gap-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-[#00ff88] animate-pulse" />
                  <span className="text-[10px] mono font-bold text-[#00ff88] uppercase tracking-[0.3em]">Neural Status: Live</span>
                </div>
                <span className="text-[8px] text-zinc-700 mono mt-0.5 tracking-widest">GEMINI FLASH CORE v7.5</span>
             </div>
          </div>

          <div className="flex items-center gap-8">
             <div className="hidden lg:flex flex-col items-end">
                <span className="text-[10px] font-black text-white uppercase tracking-[0.3em]">{currentView.replace('_', ' ')}</span>
                <span className="text-[8px] text-zinc-600 mono">Processando via Neural Flash</span>
             </div>
          </div>
        </header>

        <div className="flex-1 overflow-hidden relative page-transition">
          {(() => {
            switch (currentView) {
              case AppView.DASHBOARD: return <Dashboard onNavigate={handleNavigate} />;
              case AppView.AI_GENERATOR: return <AIImageGenerator initialPrompt={initialInstruction} />;
              case AppView.BOOK_COVER: return <BookCoverCreator />;
              case AppView.MUSIC_COVER: return <MusicCoverCreator />;
              case AppView.LOGO_CREATOR: return <LogoCreator />;
              case AppView.BRANDING_GENERATOR: return <BrandingGenerator />;
              case AppView.VIDEO_PROMO: return <VideoGenerator />;
              case AppView.IMAGE_CONVERTER: return <ImageConverter />;
              case AppView.LITERARY_STUDIO: return <LiteraryStudio />;
              case AppView.MAGIC_EDITOR: return <ImageEditor initialInstruction={initialInstruction} />;
              case AppView.ANALYZER: return <ImageAnalyzer />;
              case AppView.UPSCALE: return <SuperResolutionStudio />;
              case AppView.BG_REMOVER: return <UniversalTool mode="REMOVER" />;
              case AppView.COLORIZER: return <UniversalTool mode="COLORIZER" />;
              case AppView.IMAGE_EXPAND: return <UniversalTool mode="EXPAND" />;
              case AppView.OBJECT_REMOVER: return <UniversalTool mode="OBJECT_REMOVER" />;
              case AppView.TTS: return <TextToSpeech />;
              case AppView.SPINE_CALC: return <SpineCalculator />;
              case AppView.TRANSCRIPTION: return <TranscriptionStudio />;
              case AppView.COPYWRITER: return <CreativeWriter />;
              case AppView.SOCIAL_KIT: return <SocialMediaKit />;
              case AppView.AD_BANNER: return <ProductStudio />;
              case AppView.STUDIO_PHOTO_GEN: return <StudioPhotoGenerator />;
              default: return <Dashboard onNavigate={handleNavigate} />;
            }
          })()}
        </div>

        <LuminaAssistant />
      </main>
    </div>
  );
};

export default App;
