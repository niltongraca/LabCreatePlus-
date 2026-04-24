
import React, { useState, useEffect } from 'react';
import { GeminiService } from '../services/geminiService';
import { AspectRatio } from '../types';

const STYLES = [
  { name: 'Foto Realista', prompt: 'hyper-realistic photography, 8k, extremely detailed, professional lighting', icon: '📸' },
  { name: 'Arte Digital', prompt: 'vibrant digital art, artstation trending, crisp lines, concept art', icon: '🎨' },
  { name: 'Anime 4K', prompt: 'modern anime style, vibrant cel shading, high quality illustration', icon: '🉐' },
  { name: 'Cyberpunk', prompt: 'cyberpunk aesthetic, neon lighting, futuristic city, blade runner style', icon: '🌃' },
  { name: '3D Render', prompt: 'octane render, unreal engine 5, soft lighting, C4D masterpiece', icon: '🧊' },
  { name: 'Minimalista', prompt: 'minimalist composition, clean design, solid colors, swiss style', icon: '⚪' }
];

const LIGHTING = [
  { name: 'Natural', prompt: 'natural sunlight' },
  { name: 'Cinematográfica', prompt: 'cinematic dramatic lighting' },
  { name: 'Neon', prompt: 'vibrant neon glow' },
  { name: 'Studio', prompt: 'soft studio lighting' }
];

interface Props {
  initialPrompt?: string;
}

const AIImageGenerator: React.FC<Props> = ({ initialPrompt }) => {
  const [prompts, setPrompts] = useState<string[]>(initialPrompt ? [initialPrompt, initialPrompt, initialPrompt, initialPrompt] : ['', '', '', '']);
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<(string | null)[]>([null, null, null, null]);
  const [selectedStyle, setSelectedStyle] = useState(STYLES[0]);
  const [selectedLighting, setSelectedLighting] = useState(LIGHTING[0]);
  const [aspectRatio, setAspectRatio] = useState<AspectRatio>('1:1');
  const [imagination, setImagination] = useState(75);
  const [gridMode, setGridMode] = useState(true);

  const updatePrompt = (index: number, value: string) => {
    const newPrompts = [...prompts];
    newPrompts[index] = value;
    setPrompts(newPrompts);
  };

  const syncPrompts = () => {
    setPrompts([prompts[0], prompts[0], prompts[0], prompts[0]]);
  };

  const handleGenerate = async () => {
    if (!prompts[0]) return;
    setLoading(true);
    try {
      const gemini = new GeminiService();
      const activePrompts = gridMode ? prompts : [prompts[0]];
      
      const generationTasks = activePrompts.map(p => {
        if (!p) return Promise.resolve(null);
        const finalPrompt = `Style: ${selectedStyle.prompt}. Lighting: ${selectedLighting.prompt}. Imagination: ${imagination}%. Prompt: ${p}. Ultra 8k resolution, professional level.`;
        return gemini.generateImage(finalPrompt, { aspectRatio, model: 'gemini-2.5-flash-image' });
      });

      const responses = await Promise.all(generationTasks);
      setResults(responses.map(r => r ? r.imageUrl : null));
    } catch (e) {
      alert("Erro na sintetização em lote.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex h-full bg-[#050505] overflow-hidden font-inter">
      {/* SIDEBAR PIKASO STYLE */}
      <aside className="w-72 border-r border-white/5 bg-[#080808] flex flex-col p-6 space-y-8 overflow-y-auto scrollbar-hide z-30">
        <header className="space-y-1">
          <h2 className="text-[10px] font-black text-[#00ff88] uppercase tracking-[0.3em]">Batch Studio</h2>
          <p className="text-zinc-600 text-[10px] mono">Neural Engine v2.5</p>
        </header>

        <section className="space-y-4">
          <label className="text-[9px] font-black text-zinc-500 uppercase tracking-widest">Layout do Canvas</label>
          <div className="flex bg-zinc-900 p-1 rounded-xl border border-white/5">
            <button onClick={() => setGridMode(false)} className={`flex-1 py-2 text-[9px] font-black rounded-lg transition-all ${!gridMode ? 'bg-[#00ff88] text-black shadow-lg shadow-[#00ff88]/20' : 'text-zinc-500 hover:text-white'}`}>ÚNICO</button>
            <button onClick={() => setGridMode(true)} className={`flex-1 py-2 text-[9px] font-black rounded-lg transition-all ${gridMode ? 'bg-[#00ff88] text-black shadow-lg shadow-[#00ff88]/20' : 'text-zinc-500 hover:text-white'}`}>GRADE 2x2</button>
          </div>
        </section>

        <section className="space-y-4">
          <label className="text-[9px] font-black text-zinc-500 uppercase tracking-widest">Estilo Visual</label>
          <div className="grid grid-cols-2 gap-2">
            {STYLES.map(style => (
              <button
                key={style.name}
                onClick={() => setSelectedStyle(style)}
                className={`p-3 rounded-2xl flex flex-col items-center gap-1.5 transition-all border ${
                  selectedStyle.name === style.name 
                  ? 'bg-[#00ff8815] border-[#00ff88] text-[#00ff88] shadow-lg shadow-[#00ff88]/10' 
                  : 'bg-zinc-900 border-white/5 text-zinc-500 hover:border-white/10 hover:text-white'
                }`}
              >
                <span className="text-xl">{style.icon}</span>
                <span className="text-[8px] font-bold uppercase truncate w-full text-center">{style.name}</span>
              </button>
            ))}
          </div>
        </section>

        <section className="space-y-4">
          <div className="flex justify-between items-center">
            <label className="text-[9px] font-black text-zinc-500 uppercase tracking-widest">Imaginação IA</label>
            <span className="text-[9px] font-black text-[#00ff88] mono">{imagination}%</span>
          </div>
          <input 
            type="range" min="0" max="100" value={imagination} 
            onChange={e => setImagination(Number(e.target.value))}
            className="w-full accent-[#00ff88] h-1 bg-zinc-800 rounded-lg" 
          />
        </section>

        <section className="space-y-4">
          <label className="text-[9px] font-black text-zinc-500 uppercase tracking-widest">Proporção</label>
          <div className="grid grid-cols-2 gap-2">
            {(['1:1', '3:4', '16:9', '9:16'] as AspectRatio[]).map(r => (
              <button
                key={r}
                onClick={() => setAspectRatio(r)}
                className={`py-2 rounded-xl text-[9px] font-black border transition-all ${
                  aspectRatio === r ? 'bg-[#00ff88] text-black border-[#00ff88]' : 'bg-zinc-900 border-white/5 text-zinc-600 hover:text-white'
                }`}
              >
                {r}
              </button>
            ))}
          </div>
        </section>
      </aside>

      {/* ÁREA CENTRAL DO CANVAS */}
      <main className="flex-1 relative flex flex-col p-8 bg-[#050505] overflow-hidden">
        <div className="absolute inset-0 grid-bg opacity-20 pointer-events-none" />
        
        <div className={`flex-1 w-full grid gap-4 transition-all duration-700 ${gridMode ? 'grid-cols-2 grid-rows-2' : 'grid-cols-1 grid-rows-1'} max-h-[calc(100vh-250px)]`}>
          {results.map((res, idx) => (
            <div 
              key={idx} 
              className={`relative group bg-[#0A0A0C] border border-white/5 rounded-2xl overflow-hidden flex items-center justify-center transition-all ${!gridMode && idx > 0 ? 'hidden' : ''}`}
            >
              {res ? (
                <>
                  <img src={res} className="w-full h-full object-cover animate-in zoom-in-95 duration-500" alt={`Resultado ${idx + 1}`} />
                  <div className="absolute bottom-4 right-4 opacity-0 group-hover:opacity-100 transition-all">
                    <button 
                      onClick={() => { const a = document.createElement('a'); a.href = res; a.download = `art-master-${idx}.png`; a.click(); }}
                      className="p-3 bg-white text-black rounded-xl hover:bg-[#00ff88] transition-all shadow-2xl"
                    >
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>
                    </button>
                  </div>
                </>
              ) : (
                <div className="text-zinc-900 opacity-20 flex flex-col items-center gap-4">
                   <div className="w-16 h-16 border-2 border-dashed border-[#00ff8833] rounded-full flex items-center justify-center text-xl font-black">
                      {idx + 1}
                   </div>
                   <p className="text-[9px] font-black uppercase tracking-[0.4em]">Neural Slot Ready</p>
                </div>
              )}
              {loading && (
                <div className="absolute inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center">
                   <div className="w-6 h-6 border-2 border-[#00ff8822] border-t-[#00ff88] rounded-full animate-spin" />
                </div>
              )}
            </div>
          ))}
        </div>

        {/* BARRA DE PROMPTS FLUTUANTE */}
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 w-full max-w-6xl px-8 z-40">
          <div className="glass p-2 rounded-[32px] border border-white/10 shadow-[0_40px_100px_rgba(0,0,0,0.8)] bg-[#0D0D0F]/90 backdrop-blur-3xl">
            <div className={`grid gap-2 transition-all ${gridMode ? 'grid-cols-4' : 'grid-cols-1'}`}>
              {prompts.map((p, idx) => (
                <div key={idx} className={`relative flex items-center ${!gridMode && idx > 0 ? 'hidden' : ''}`}>
                  <textarea 
                    rows={2}
                    value={p}
                    onChange={e => updatePrompt(idx, e.target.value)}
                    placeholder={idx === 0 ? "Prompt Principal..." : `Variação ${idx + 1}...`}
                    className="w-full bg-white/5 border border-white/5 rounded-2xl px-4 py-3 text-[11px] text-white outline-none placeholder:text-zinc-700 resize-none focus:border-[#00ff8833] transition-all"
                  />
                  {idx === 0 && gridMode && (
                    <button 
                      onClick={syncPrompts}
                      className="absolute -right-1 top-0 translate-x-1/2 -translate-y-1/2 p-2 bg-zinc-800 border border-white/10 rounded-full hover:bg-[#00ff88] hover:text-black transition-all group shadow-xl"
                      title="Sincronizar todos os slots"
                    >
                      <svg className="w-3 h-3 group-hover:rotate-180 transition-transform duration-700" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" /></svg>
                    </button>
                  )}
                </div>
              ))}
            </div>
            
            <div className="flex items-center justify-between mt-3 px-4 pb-1">
              <div className="flex items-center gap-3">
                <div className="w-1.5 h-1.5 rounded-full bg-[#00ff88] shadow-[0_0_10px_#00ff88]" />
                <span className="text-[10px] font-black text-zinc-500 uppercase tracking-widest">Batch Processing Engine Active</span>
              </div>
              <button 
                onClick={handleGenerate}
                disabled={loading || !prompts[0]}
                className="px-12 py-3 bg-[#00ff88] hover:bg-white text-black font-black rounded-2xl text-[10px] uppercase tracking-[0.2em] transition-all shadow-xl disabled:opacity-20 active:scale-95"
              >
                {loading ? 'GERANDO...' : 'SINTETIZAR GRADE'}
              </button>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default AIImageGenerator;
