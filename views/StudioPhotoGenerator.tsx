
import React, { useState } from 'react';
import ImageUploader from '../components/ImageUploader';
import { GeminiService } from '../services/geminiService';

const LIGHTING_RIGS = [
  { id: 'rembrandt', name: 'Rembrandt', icon: '👤', prompt: 'Rembrandt lighting, triangle of light on cheek, dramatic shadows, high contrast, classic portrait feel' },
  { id: 'butterfly', name: 'Butterfly', icon: '🦋', prompt: 'Butterfly lighting, glamour lighting, shadow under the nose, even light on face, fashion photography style' },
  { id: 'split', name: 'Split Lighting', icon: '🌗', prompt: 'Split lighting, half of the face in shadow, half in bright light, very dramatic and moody' },
  { id: 'high-key', name: 'High Key', icon: '☀️', prompt: 'High key lighting, bright and airy, minimal shadows, white background, commercial photography look' },
  { id: 'low-key', name: 'Low Key', icon: '🌑', prompt: 'Low key lighting, deep shadows, dark background, moody and mysterious, focused light source' },
  { id: 'neon', name: 'Neon Studio', icon: '🌈', prompt: 'Cyberpunk neon studio lighting, cyan and magenta rim light, cinematic fog, futuristic portrait' }
];

const BACKDROPS = [
  { id: 'clean-white', name: 'Clean White', color: '#FFFFFF', prompt: 'pure solid white cyclorama background' },
  { id: 'deep-black', name: 'Deep Black', color: '#000000', prompt: 'solid infinite black background, moody atmosphere' },
  { id: 'grey-gradient', name: 'Soft Grey', color: '#808080', prompt: 'elegant soft grey studio gradient background' },
  { id: 'royal-blue', name: 'Royal Blue', color: '#002366', prompt: 'deep royal blue studio background' },
  { id: 'velvet-red', name: 'Velvet Red', color: '#8B0000', prompt: 'dark velvet red studio background' }
];

const StudioPhotoGenerator: React.FC = () => {
  const [image, setImage] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState('');
  const [selectedRig, setSelectedRig] = useState(LIGHTING_RIGS[0]);
  const [selectedBackdrop, setSelectedBackdrop] = useState(BACKDROPS[0]);
  const [customBrief, setCustomBrief] = useState('');

  const handleGenerate = async () => {
    if (!image) {
      alert("Por favor, carregue uma imagem do assunto (pessoa ou objeto).");
      return;
    }
    setLoading(true);
    try {
      const gemini = new GeminiService();
      const finalPrompt = `Professional studio photography. Place the subject in a high-end studio. 
        LIGHTING SETUP: ${selectedRig.prompt}. 
        BACKDROP: ${selectedBackdrop.prompt}. 
        ADDITIONAL DETAILS: ${customBrief}. 
        Maintain exact subject features and details, professional 8k Hasselblad quality, razor sharp focus, commercial grade retouching.`;
      
      const res = await gemini.editImage(image, finalPrompt);
      setResult(res);
    } catch (e) {
      alert("Erro ao sintetizar fotografia de estúdio.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex h-full bg-[#050505] overflow-hidden font-inter">
      {/* SIDEBAR DE CONTROLE */}
      <aside className="w-80 shrink-0 border-r border-white/5 bg-[#080808] flex flex-col overflow-y-auto scrollbar-hide z-30">
        <header className="p-8 border-b border-white/5">
          <div className="flex items-center gap-2 mb-1">
            <div className="w-1.5 h-1.5 rounded-full bg-violet-500 animate-pulse" />
            <span className="text-[9px] font-black text-violet-500 uppercase tracking-[0.4em]">High-End Imaging Lab</span>
          </div>
          <h2 className="text-2xl font-black text-white tracking-tighter">Studio Photo Gen</h2>
        </header>

        <div className="p-8 space-y-10 pb-32">
          {/* UPLOAD DO ASSUNTO */}
          <section className="space-y-4">
             <ImageUploader onImageSelected={setImage} currentImage={image} label="Upload do Assunto" />
             <p className="text-[8px] text-zinc-600 italic leading-relaxed">
               Dica: Imagens com fundo simples facilitam o recorte neural.
             </p>
          </section>

          {/* LIGHTING RIGS */}
          <section className="space-y-4">
            <label className="text-[9px] font-black text-zinc-500 uppercase tracking-widest">Esquema de Luz</label>
            <div className="grid grid-cols-2 gap-2">
              {LIGHTING_RIGS.map(rig => (
                <button
                  key={rig.id}
                  onClick={() => setSelectedRig(rig)}
                  className={`p-4 rounded-2xl border transition-all text-center flex flex-col items-center gap-1.5 ${
                    selectedRig.id === rig.id 
                    ? 'bg-violet-600/10 border-violet-500 text-violet-400 shadow-lg' 
                    : 'bg-zinc-900 border-white/5 text-zinc-500 hover:border-white/10'
                  }`}
                >
                  <span className="text-xl">{rig.icon}</span>
                  <span className="text-[8px] font-bold uppercase tracking-tight">{rig.name}</span>
                </button>
              ))}
            </div>
          </section>

          {/* BACKDROPS */}
          <section className="space-y-4">
            <label className="text-[9px] font-black text-zinc-500 uppercase tracking-widest">Fundo (Background)</label>
            <div className="grid grid-cols-5 gap-2">
              {BACKDROPS.map(bd => (
                <button
                  key={bd.id}
                  onClick={() => setSelectedBackdrop(bd)}
                  title={bd.name}
                  className={`w-10 h-10 rounded-full border-2 transition-all ${
                    selectedBackdrop.id === bd.id ? 'border-[#00ff88] scale-110' : 'border-transparent'
                  }`}
                  style={{ backgroundColor: bd.color }}
                />
              ))}
            </div>
          </section>

          {/* CUSTOM BRIEF */}
          <section className="space-y-4">
            <label className="text-[9px] font-black text-zinc-500 uppercase tracking-widest">Detalhes Extras</label>
            <textarea 
              value={customBrief}
              onChange={e => setCustomBrief(e.target.value)}
              placeholder="Ex: Adicione névoa sutil, brilho nos olhos, tom de pele mais quente..."
              className="w-full bg-zinc-900 border border-white/5 rounded-xl p-4 text-[10px] text-white outline-none focus:border-violet-500 h-24 resize-none"
            />
          </section>

          <button 
            onClick={handleGenerate}
            disabled={loading || !image}
            className="w-full py-5 bg-violet-600 text-white font-black rounded-2xl text-[10px] uppercase tracking-widest shadow-xl disabled:opacity-20 transition-all active:scale-95"
          >
            {loading ? 'Renderizando HQ...' : 'Gerar Foto de Estúdio'}
          </button>
        </div>
      </aside>

      {/* ÁREA CENTRAL */}
      <main className="flex-1 relative flex flex-col items-center justify-center p-12 bg-[#050505]">
        <div className="absolute inset-0 grid-bg opacity-20 pointer-events-none" />
        
        {result ? (
          <div className="relative group animate-in zoom-in-95 duration-500 flex flex-col items-center gap-8">
            <div className="relative shadow-[0_50px_150px_rgba(0,0,0,1)] border border-white/10 rounded-sm overflow-hidden bg-black">
              <img src={result} className="max-h-[75vh] w-auto object-contain" alt="Resultado Studio" />
            </div>

            <div className="flex items-center gap-4">
              <button 
                onClick={() => { const a = document.createElement('a'); a.href = result; a.download = 'studio-master.png'; a.click(); }}
                className="px-12 py-4 bg-white text-black font-black rounded-2xl text-[10px] uppercase tracking-widest transition-all shadow-2xl flex items-center gap-3 active:scale-95"
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>
                Baixar Master 8K
              </button>
              <button 
                onClick={() => setResult('')}
                className="px-8 py-4 bg-zinc-900 hover:bg-zinc-800 text-zinc-400 font-black rounded-2xl text-[10px] uppercase tracking-widest transition-all border border-white/5"
              >
                Nova Foto
              </button>
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-6 opacity-10">
            <div className="w-48 h-48 border-2 border-dashed border-violet-500/30 rounded-[80px] flex items-center justify-center text-7xl">📸</div>
            <p className="text-[10px] font-black uppercase tracking-[1em] text-violet-500">Virtual Studio Engine</p>
          </div>
        )}

        {loading && (
          <div className="absolute inset-0 bg-black/90 backdrop-blur-3xl z-50 flex flex-col items-center justify-center">
            <div className="relative mb-8">
              <div className="w-20 h-20 border-4 border-violet-500/10 border-t-violet-500 rounded-full animate-spin" />
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="w-2 h-2 bg-violet-500 rounded-full animate-ping" />
              </div>
            </div>
            <h3 className="text-white font-black text-2xl tracking-tighter">Renderizando Estúdio...</h3>
            <p className="text-violet-500 text-[9px] font-black uppercase tracking-[0.5em] mt-2 animate-pulse">
              Ajustando iluminação {selectedRig.name}
            </p>
          </div>
        )}
      </main>
    </div>
  );
};

export default StudioPhotoGenerator;
