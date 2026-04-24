
import React, { useState } from 'react';
import { GeminiService, BrandMetadata } from '../services/geminiService';
import { LogoParams } from '../types';
import ImageUploader from '../components/ImageUploader';

interface LogoResult {
  imageUrl: string;
  mockupUrl?: string;
  metadata?: BrandMetadata;
  analysis: string;
  params: LogoParams;
}

enum CreatorMode {
  SELECTION = 'SELECTION',
  QUICK = 'QUICK',
  GUIDED = 'GUIDED',
  IMPROVE = 'IMPROVE'
}

const LogoCreator: React.FC = () => {
  const [mode, setMode] = useState<CreatorMode>(CreatorMode.SELECTION);
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<LogoResult[]>([]);
  const [selectedIndex, setSelectedIndex] = useState(0);
  
  // States
  const [quickPrompt, setQuickPrompt] = useState('');
  const [existingLogo, setExistingLogo] = useState('');
  const [improvementBrief, setImprovementBrief] = useState('');

  const [params, setParams] = useState<LogoParams>({
    brandName: '',
    slogan: '',
    industry: 'Tecnologia',
    targetAudience: '',
    personality: [],
    style: 'Minimalista Moderno',
    colorPalette: 'Premium Gold & Black',
    symbols: '',
    config: {
      aspectRatio: '1:1',
      imageSize: '1K',
      model: 'gemini-2.5-flash-image'
    }
  });

  const personalityOptions = ["Inovador", "Tradicional", "Amigável", "Luxuoso", "Audaz", "Confiável"];
  const styleOptions = ["Minimalista Moderno", "Vintage Retrô", "Abstrato", "Geométrico"];

  const handleGenerateQuick = async () => {
    if (!quickPrompt) return;
    setLoading(true);
    try {
      const gemini = new GeminiService();
      const finalPrompt = `Professional logo design. CONCEPT: ${quickPrompt}. Masterpiece, vector style, high quality, clean background.`;
      const res = await gemini.generateImage(finalPrompt, params.config);
      await processLogoResult(res.imageUrl, res.analysis, { ...params, brandName: "AI Generated" });
    } catch (e) {
      alert("Erro na geração rápida.");
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateGuided = async () => {
    setLoading(true);
    try {
      const gemini = new GeminiService();
      const res = await gemini.generateLogo(params);
      await processLogoResult(res.imageUrl, res.analysis, params);
    } catch (e) {
      alert("Erro na geração guiada.");
    } finally {
      setLoading(false);
    }
  };

  const handleImproveExisting = async () => {
    if (!existingLogo) return;
    setLoading(true);
    try {
      const gemini = new GeminiService();
      const refinedUrl = await gemini.refineLogo(existingLogo, improvementBrief);
      await processLogoResult(refinedUrl, "Logo revitalizado com base no design original.", params);
    } catch (e) {
      alert("Erro ao melhorar logo.");
    } finally {
      setLoading(false);
    }
  };

  const processLogoResult = async (imageUrl: string, analysis: string, usedParams: LogoParams) => {
    const gemini = new GeminiService();
    const newResult: LogoResult = { imageUrl, analysis, params: { ...usedParams } };
    setResults([newResult, ...results]);
    setSelectedIndex(0);
    setMode(CreatorMode.SELECTION); // Volta para ver resultados

    const [mockup, metadata] = await Promise.all([
      gemini.generateMockup(imageUrl, usedParams.industry, usedParams.brandName),
      gemini.extractBrandMetadata(imageUrl)
    ]);
    
    setResults(prev => {
      const updated = [...prev];
      updated[0] = { ...updated[0], mockupUrl: mockup, metadata: metadata };
      return updated;
    });
  };

  const currentResult = results[selectedIndex];

  return (
    <div className="flex h-full bg-[#050505] overflow-hidden">
      {/* Sidebar Control */}
      <aside className="w-96 shrink-0 border-r border-white/5 bg-[#080808] p-8 overflow-y-auto z-30">
        {mode === CreatorMode.SELECTION && !currentResult && (
          <div className="space-y-8 animate-in fade-in duration-500">
            <header className="space-y-2">
              <h2 className="text-3xl font-black text-white tracking-tighter">Logo Mágico</h2>
              <p className="text-zinc-500 text-sm">Escolha como deseja iniciar sua identidade visual.</p>
            </header>

            <div className="grid gap-4">
              <button 
                onClick={() => setMode(CreatorMode.QUICK)}
                className="p-6 bg-zinc-900/50 border border-white/5 rounded-[32px] text-left hover:border-[#00ff8855] transition-all group"
              >
                <div className="w-10 h-10 bg-[#00ff8815] rounded-xl flex items-center justify-center text-[#00ff88] mb-4 group-hover:scale-110 transition-transform">⚡</div>
                <h3 className="text-white font-bold mb-1">Prompt Rápido</h3>
                <p className="text-zinc-500 text-[11px]">Gere um logo em segundos com apenas uma frase.</p>
              </button>

              <button 
                onClick={() => { setMode(CreatorMode.GUIDED); setStep(1); }}
                className="p-6 bg-zinc-900/50 border border-white/5 rounded-[32px] text-left hover:border-violet-500/50 transition-all group"
              >
                <div className="w-10 h-10 bg-violet-500/15 rounded-xl flex items-center justify-center text-violet-400 mb-4 group-hover:scale-110 transition-transform">📋</div>
                <h3 className="text-white font-bold mb-1">Formulário Guiado</h3>
                <p className="text-zinc-500 text-[11px]">Controle total sobre cores, estilo e personalidade.</p>
              </button>

              <button 
                onClick={() => setMode(CreatorMode.IMPROVE)}
                className="p-6 bg-zinc-900/50 border border-white/5 rounded-[32px] text-left hover:border-blue-500/50 transition-all group"
              >
                <div className="w-10 h-10 bg-blue-500/15 rounded-xl flex items-center justify-center text-blue-400 mb-4 group-hover:scale-110 transition-transform">🔄</div>
                <h3 className="text-white font-bold mb-1">Revitalizar Existente</h3>
                <p className="text-zinc-500 text-[11px]">Melhore um logo que você já possui com IA.</p>
              </button>
            </div>
          </div>
        )}

        {mode === CreatorMode.QUICK && (
          <div className="space-y-6 animate-in slide-in-from-left-4">
            <button onClick={() => setMode(CreatorMode.SELECTION)} className="text-[10px] font-black text-zinc-600 uppercase tracking-widest hover:text-white transition-colors flex items-center gap-2">
              ← Voltar
            </button>
            <h2 className="text-2xl font-black text-white">Modo Instantâneo</h2>
            <textarea 
              value={quickPrompt}
              onChange={e => setQuickPrompt(e.target.value)}
              placeholder="Ex: Um logo minimalista de um lobo geométrico para uma empresa de segurança tech..."
              className="w-full bg-zinc-900 border border-white/5 rounded-2xl p-4 text-sm text-white h-48 outline-none focus:border-[#00ff8855] resize-none"
            />
            <button 
              onClick={handleGenerateQuick}
              disabled={loading || !quickPrompt}
              className="w-full py-5 bg-[#00ff88] text-black font-black rounded-2xl text-[10px] uppercase tracking-widest shadow-xl disabled:opacity-20"
            >
              {loading ? 'Sincronizando...' : 'Gerar Logo Rápido'}
            </button>
          </div>
        )}

        {mode === CreatorMode.GUIDED && (
          <div className="space-y-8 animate-in slide-in-from-left-4">
            <header className="flex justify-between items-center">
              <button onClick={() => setMode(CreatorMode.SELECTION)} className="text-[10px] font-black text-zinc-600 uppercase tracking-widest">← Voltar</button>
              <span className="text-[10px] font-mono text-[#00ff88]">Passo {step}/3</span>
            </header>

            {step === 1 && (
              <div className="space-y-4">
                <h3 className="text-xl font-black text-white">Identidade Base</h3>
                <input 
                  type="text" placeholder="Nome da Marca" value={params.brandName}
                  onChange={e => setParams({...params, brandName: e.target.value})}
                  className="w-full bg-zinc-900 border border-white/5 rounded-xl px-4 py-4 text-white outline-none focus:border-violet-500"
                />
                <input 
                  type="text" placeholder="Slogan (Opcional)" value={params.slogan}
                  onChange={e => setParams({...params, slogan: e.target.value})}
                  className="w-full bg-zinc-900 border border-white/5 rounded-xl px-4 py-4 text-white outline-none focus:border-violet-500"
                />
                <button onClick={() => setStep(2)} className="w-full py-4 bg-white text-black font-bold rounded-xl text-xs uppercase tracking-widest">Próximo</button>
              </div>
            )}

            {step === 2 && (
              <div className="space-y-4">
                <h3 className="text-xl font-black text-white">Estética & Tom</h3>
                <select 
                  value={params.style} onChange={e => setParams({...params, style: e.target.value})}
                  className="w-full bg-zinc-900 border border-white/5 rounded-xl px-4 py-4 text-white outline-none"
                >
                  {styleOptions.map(s => <option key={s} value={s}>{s}</option>)}
                </select>
                <div className="grid grid-cols-2 gap-2">
                  {personalityOptions.map(p => (
                    <button 
                      key={p} onClick={() => setParams({...params, personality: params.personality.includes(p) ? params.personality.filter(x => x !== p) : [...params.personality, p]})}
                      className={`p-3 rounded-xl border text-[10px] font-bold uppercase ${params.personality.includes(p) ? 'bg-violet-600 border-violet-400 text-white' : 'bg-zinc-900 border-white/5 text-zinc-500'}`}
                    >
                      {p}
                    </button>
                  ))}
                </div>
                <div className="flex gap-2">
                  <button onClick={() => setStep(1)} className="flex-1 py-4 bg-zinc-900 text-white font-bold rounded-xl text-xs uppercase tracking-widest border border-white/5">Voltar</button>
                  <button onClick={() => setStep(3)} className="flex-1 py-4 bg-white text-black font-bold rounded-xl text-xs uppercase tracking-widest">Próximo</button>
                </div>
              </div>
            )}

            {step === 3 && (
              <div className="space-y-4">
                <h3 className="text-xl font-black text-white">Símbolos e Cores</h3>
                <input 
                  type="text" placeholder="Algum símbolo específico?" value={params.symbols}
                  onChange={e => setParams({...params, symbols: e.target.value})}
                  className="w-full bg-zinc-900 border border-white/5 rounded-xl px-4 py-4 text-white outline-none focus:border-violet-500"
                />
                <button 
                  onClick={handleGenerateGuided}
                  disabled={loading}
                  className="w-full py-5 bg-violet-600 text-white font-black rounded-xl text-[10px] uppercase tracking-widest shadow-xl"
                >
                  {loading ? 'Gerando Identidade...' : 'Finalizar & Gerar'}
                </button>
              </div>
            )}
          </div>
        )}

        {mode === CreatorMode.IMPROVE && (
          <div className="space-y-6 animate-in slide-in-from-left-4">
            <button onClick={() => setMode(CreatorMode.SELECTION)} className="text-[10px] font-black text-zinc-600 uppercase tracking-widest hover:text-white transition-colors flex items-center gap-2">
              ← Voltar
            </button>
            <h2 className="text-2xl font-black text-white">Revitalização</h2>
            <ImageUploader onImageSelected={setExistingLogo} currentImage={existingLogo} label="Logo Original" />
            <textarea 
              value={improvementBrief}
              onChange={e => setImprovementBrief(e.target.value)}
              placeholder="O que você quer mudar? Ex: Torne mais moderno, mude para tons de azul, simplifique as formas..."
              className="w-full bg-zinc-900 border border-white/5 rounded-2xl p-4 text-sm text-white h-32 outline-none focus:border-blue-500 resize-none"
            />
            <button 
              onClick={handleImproveExisting}
              disabled={loading || !existingLogo}
              className="w-full py-5 bg-blue-600 text-white font-black rounded-2xl text-[10px] uppercase tracking-widest shadow-xl disabled:opacity-20"
            >
              {loading ? 'Refinando...' : 'Modernizar Logo'}
            </button>
          </div>
        )}

        {currentResult && mode === CreatorMode.SELECTION && (
          <div className="space-y-8 animate-in fade-in duration-500">
             <header className="flex justify-between items-center">
                <h2 className="text-2xl font-black text-white">Ativo Gerado</h2>
                <button onClick={() => setResults([])} className="text-[10px] font-black text-[#00ff88] uppercase tracking-widest">Novo</button>
             </header>
             <div className="p-8 bg-white rounded-[40px] shadow-2xl">
                <img src={currentResult.imageUrl} className="w-full aspect-square object-contain" alt="Logo" />
             </div>
             <div className="space-y-4">
                <button onClick={() => { const a = document.createElement('a'); a.href = currentResult.imageUrl; a.download = 'logo.png'; a.click(); }} className="w-full py-4 bg-zinc-900 text-white font-black rounded-2xl text-[10px] uppercase tracking-widest border border-white/5">Download PNG</button>
                <div className="p-6 bg-white/[0.02] border border-white/5 rounded-[32px] space-y-4">
                  <h4 className="text-[10px] font-black text-zinc-600 uppercase tracking-widest">DNA da Marca</h4>
                  {currentResult.metadata ? (
                    <div className="space-y-4">
                      <div className="flex gap-2">
                        {currentResult.metadata.colors.map(c => <div key={c.hex} className="w-8 h-8 rounded-full border border-white/10" style={{backgroundColor: c.hex}} title={c.name} />)}
                      </div>
                      <p className="text-xl font-black text-white">{currentResult.metadata.typography}</p>
                    </div>
                  ) : <div className="text-[10px] text-zinc-700 italic">Extraindo metadados...</div>}
                </div>
             </div>
          </div>
        )}
      </aside>

      {/* Main Preview Area */}
      <main className="flex-1 bg-zinc-950 p-12 relative overflow-y-auto">
        <div className="absolute inset-0 grid-bg opacity-20 pointer-events-none" />
        
        {currentResult ? (
          <div className="max-w-4xl mx-auto space-y-12 pb-32">
             <div className="flex justify-between items-center">
                <h3 className="text-[10px] font-black text-zinc-600 uppercase tracking-[0.4em]">Visualização Master 8K</h3>
                <div className="flex gap-2">
                  <div className="w-2 h-2 rounded-full bg-[#00ff88]" />
                  <div className="w-2 h-2 rounded-full bg-zinc-800" />
                </div>
             </div>

             <div className="grid md:grid-cols-2 gap-8">
                <div className="glass rounded-[48px] overflow-hidden aspect-video bg-black flex items-center justify-center border-zinc-800/40 relative group">
                  {currentResult.mockupUrl ? (
                    <>
                      <img src={currentResult.mockupUrl} className="w-full h-full object-cover animate-in fade-in duration-1000" alt="Mockup" />
                      <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                         <button onClick={() => { const a = document.createElement('a'); a.href = currentResult.mockupUrl!; a.download = 'mockup.png'; a.click(); }} className="px-6 py-3 bg-white text-black font-bold rounded-2xl text-xs">Baixar Mockup</button>
                      </div>
                    </>
                  ) : <div className="text-zinc-900 animate-pulse uppercase font-black text-[9px] tracking-widest">Renderizando Contexto...</div>}
                </div>

                <div className="glass rounded-[48px] p-10 flex flex-col justify-center space-y-4">
                  <h4 className="text-[10px] font-black text-zinc-500 uppercase tracking-widest">Critica de Design</h4>
                  <p className="text-zinc-400 text-xs leading-relaxed italic">"{currentResult.analysis}"</p>
                </div>
             </div>

             <div className="grid grid-cols-3 gap-6">
                {['Social Avatar', 'Favicon', 'Borda Minimalista'].map(type => (
                  <div key={type} className="glass rounded-[32px] p-6 text-center space-y-3">
                     <div className="w-12 h-12 bg-white/5 rounded-2xl mx-auto flex items-center justify-center text-lg">💎</div>
                     <p className="text-[10px] font-black text-zinc-500 uppercase tracking-widest">{type}</p>
                  </div>
                ))}
             </div>
          </div>
        ) : (
          <div className="h-full flex flex-col items-center justify-center text-zinc-900 select-none">
            <div className="w-32 h-32 border-2 border-dashed border-zinc-900 rounded-[48px] flex items-center justify-center text-4xl mb-6">✨</div>
            <p className="text-[10px] font-black uppercase tracking-[0.8em]">Neural Design Lab</p>
            {loading && (
              <div className="mt-12 flex flex-col items-center gap-4">
                <div className="w-10 h-10 border-2 border-[#00ff8811] border-t-[#00ff88] rounded-full animate-spin" />
                <p className="text-[#00ff88] text-[9px] font-black uppercase tracking-widest animate-pulse">Decompondo Pixels...</p>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
};

export default LogoCreator;
