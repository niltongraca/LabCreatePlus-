
import React, { useState } from 'react';
import ImageUploader from '../components/ImageUploader';
import { GeminiService } from '../services/geminiService';

const CONTENT_MODES = [
  { id: 'AUTO', name: 'Inteligente', icon: '🧠', desc: 'Ajuste automático por IA' },
  { id: 'LOGO', name: 'Logo / Vetor', icon: '📐', desc: 'Bordas perfeitas e nitidez geométrica' },
  { id: 'PHOTO', name: 'Fotográfico', icon: '📸', desc: 'Texturas reais e foco profundo' }
];

const SuperResolutionStudio: React.FC = () => {
  const [image, setImage] = useState('');
  const [result, setResult] = useState('');
  const [loading, setLoading] = useState(false);
  const [contentMode, setContentMode] = useState(CONTENT_MODES[0]);
  const [targetRes, setTargetRes] = useState('8K');

  const handleUpscale = async () => {
    if (!image) return;
    setLoading(true);
    try {
      const gemini = new GeminiService();
      const res = await gemini.upscaleImage(image, contentMode.id as any);
      setResult(res);
    } catch (e) {
      alert("Erro ao processar nitidez extrema.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex h-full bg-[#050505] overflow-hidden font-inter">
      {/* SIDEBAR DE CONFIGURAÇÃO */}
      <aside className="w-80 shrink-0 border-r border-white/5 bg-[#080808] flex flex-col overflow-y-auto scrollbar-hide z-30">
        <header className="p-8 border-b border-white/5">
          <div className="flex items-center gap-2 mb-1">
            <div className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse" />
            <span className="text-[9px] font-black text-cyan-400 uppercase tracking-[0.4em]">Extreme Sharpness Lab</span>
          </div>
          <h2 className="text-2xl font-black text-white tracking-tighter">Upscale 8K Studio</h2>
        </header>

        <div className="p-8 space-y-10 pb-32">
          <section className="space-y-4">
            <ImageUploader onImageSelected={(img) => { setImage(img); setResult(''); }} currentImage={image} label="Arquivo de Origem" />
            <p className="text-[8px] text-zinc-600 italic">O motor foca em remover desfoque e pixelização preservando 100% da identidade.</p>
          </section>

          <section className="space-y-4">
            <label className="text-[9px] font-black text-zinc-500 uppercase tracking-widest">Modo de Reconstrução</label>
            <div className="space-y-2">
              {CONTENT_MODES.map(mode => (
                <button
                  key={mode.id}
                  onClick={() => setContentMode(mode)}
                  className={`w-full p-4 rounded-2xl border text-left transition-all flex items-center gap-4 ${
                    contentMode.id === mode.id 
                    ? 'bg-cyan-500/10 border-cyan-500 text-cyan-400 shadow-lg' 
                    : 'bg-zinc-900 border-white/5 text-zinc-500 hover:border-white/10'
                  }`}
                >
                  <span className="text-2xl">{mode.icon}</span>
                  <div>
                    <span className="text-[10px] font-black uppercase tracking-tight block">{mode.name}</span>
                    <span className="text-[8px] text-zinc-600 font-mono">{mode.desc}</span>
                  </div>
                </button>
              ))}
            </div>
          </section>

          <button 
            onClick={handleUpscale}
            disabled={loading || !image}
            className="w-full py-5 bg-cyan-500 text-black font-black rounded-2xl text-[10px] uppercase tracking-widest shadow-[0_10px_30px_rgba(34,211,238,0.2)] disabled:opacity-20 transition-all active:scale-95"
          >
            {loading ? 'Sintetizando Nitidez...' : `Masterizar Qualidade 8K`}
          </button>
        </div>
      </aside>

      <main className="flex-1 relative flex flex-col items-center justify-center p-12 bg-[#050505]">
        <div className="absolute inset-0 grid-bg opacity-30 pointer-events-none" />
        
        {result ? (
          <div className="relative group animate-in zoom-in-95 duration-500 flex flex-col items-center gap-8">
            <div className="relative shadow-[0_50px_150px_rgba(0,0,0,0.8)] border border-white/10 rounded-sm overflow-hidden bg-black max-w-[80vw] max-h-[70vh]">
              <img src={result} className="w-full h-full object-contain" alt="Super Res Master" />
              <div className="absolute top-4 right-4 px-3 py-1 bg-cyan-500 text-black text-[9px] font-black uppercase tracking-widest rounded-full shadow-xl">
                SHARPENED MASTER 8K
              </div>
            </div>

            <div className="flex items-center gap-4">
              <button 
                onClick={() => { const a = document.createElement('a'); a.href = result; a.download = `upscale-sharpened-master.png`; a.click(); }}
                className="px-12 py-4 bg-white text-black font-black rounded-2xl text-[10px] uppercase tracking-widest transition-all shadow-2xl flex items-center gap-3 active:scale-95"
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>
                Baixar Master HQ
              </button>
              <button 
                onClick={() => setResult('')}
                className="px-8 py-4 bg-zinc-900 hover:bg-zinc-800 text-zinc-400 font-black rounded-2xl text-[10px] uppercase tracking-widest transition-all border border-white/5"
              >
                Nova Masterização
              </button>
            </div>
          </div>
        ) : image ? (
          <div className="flex flex-col items-center gap-8 opacity-40 animate-pulse">
            <img src={image} className="max-h-[60vh] w-auto rounded-xl border border-white/5 grayscale" alt="Preview" />
            <p className="text-[10px] font-black uppercase tracking-[0.5em] text-cyan-400">Pronto para Restauração de Nitidez</p>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-6 opacity-10">
            <div className="w-48 h-48 border-2 border-dashed border-cyan-500/30 rounded-[80px] flex items-center justify-center text-7xl">✨</div>
            <p className="text-[10px] font-black uppercase tracking-[1em] text-cyan-400">Extreme Sharpness Engine</p>
          </div>
        )}

        {loading && (
          <div className="absolute inset-0 bg-black/90 backdrop-blur-3xl z-50 flex flex-col items-center justify-center">
            <div className="relative mb-8">
              <div className="w-20 h-20 border-4 border-cyan-500/10 border-t-cyan-500 rounded-full animate-spin" />
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="w-2 h-2 bg-cyan-400 rounded-full animate-ping" />
              </div>
            </div>
            <h3 className="text-white font-black text-3xl tracking-tighter">Eliminando Desfoque...</h3>
            <p className="text-cyan-400 text-[9px] font-black uppercase tracking-[0.5em] mt-2 animate-pulse">
              Reconstruindo fidelidade de 8K
            </p>
          </div>
        )}
      </main>
    </div>
  );
};

export default SuperResolutionStudio;
