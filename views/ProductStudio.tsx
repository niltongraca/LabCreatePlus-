
import React, { useState } from 'react';
import ImageUploader from '../components/ImageUploader';
import { GeminiService } from '../services/geminiService';

const PRODUCT_SCENES = [
  { id: 'luxury', name: 'Luxo Minimalista', prompt: 'on a clean marble surface, soft natural lighting from a window, expensive aesthetic, blurred background', icon: '💎' },
  { id: 'nature', name: 'Orgânico/Natureza', prompt: 'on a rustic wooden table, surrounded by soft green leaves, forest dappled sunlight, bokeh effect', icon: '🌿' },
  { id: 'tech', name: 'Tecnologia/Dark', prompt: 'on a dark brushed metal surface, cyan and violet accent lighting, futuristic laboratory vibe, high tech', icon: '🦾' },
  { id: 'creative', name: 'Artístico/Pop', prompt: 'on a vibrant solid color background, bold shadows, pop art aesthetic, high fashion photography style', icon: '🎨' },
  { id: 'outdoor', name: 'Outdoor/Rua', prompt: 'in a modern urban setting, concrete textures, morning sun, city architecture blurred in background', icon: '🏙️' }
];

const ProductStudio: React.FC = () => {
  const [image, setImage] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState('');
  const [selectedScene, setSelectedScene] = useState(PRODUCT_SCENES[0]);
  const [customBrief, setCustomBrief] = useState('');

  const handleGenerate = async () => {
    if (!image) return;
    setLoading(true);
    try {
      const gemini = new GeminiService();
      const finalPrompt = `Place this product ${selectedScene.prompt}. ${customBrief}. Maintain original product integrity, match lighting and shadows perfectly. 8k high-end commercial photography.`;
      const res = await gemini.editImage(image, finalPrompt);
      setResult(res);
    } catch (e) {
      alert("Erro ao renderizar cenário.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex h-full bg-[#050505] overflow-hidden font-inter">
      <aside className="w-80 border-r border-white/5 bg-[#080808] p-8 space-y-8 overflow-y-auto scrollbar-hide z-30">
        <header>
          <h2 className="text-[10px] font-black text-[#00ff88] uppercase tracking-[0.4em] mb-1">E-Commerce Tools</h2>
          <h1 className="text-2xl font-black text-white tracking-tighter">Product Studio</h1>
          <p className="text-zinc-500 text-[10px] mono">Fotos de catálogo em segundos.</p>
        </header>

        <div className="space-y-6">
          <ImageUploader onImageSelected={setImage} currentImage={image} label="Foto do Produto (Fundo Branco é melhor)" />
          
          <div className="space-y-3">
            <label className="text-[9px] font-black text-zinc-500 uppercase tracking-widest">Escolha o Ambiente</label>
            <div className="grid grid-cols-1 gap-2">
              {PRODUCT_SCENES.map(scene => (
                <button
                  key={scene.id}
                  onClick={() => setSelectedScene(scene)}
                  className={`p-4 rounded-2xl border text-left transition-all ${selectedScene.id === scene.id ? 'bg-[#00ff8811] border-[#00ff88] text-[#00ff88]' : 'bg-zinc-900 border-white/5 text-zinc-500 hover:border-white/10'}`}
                >
                  <div className="flex items-center gap-3">
                    <span className="text-xl">{scene.icon}</span>
                    <span className="text-[10px] font-black uppercase tracking-tight">{scene.name}</span>
                  </div>
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-3">
            <label className="text-[9px] font-black text-zinc-500 uppercase tracking-widest">Ajuste Fino (Opcional)</label>
            <textarea 
              value={customBrief}
              onChange={e => setCustomBrief(e.target.value)}
              placeholder="Ex: Adicione gotas de água, mude para tons de azul..."
              className="w-full bg-zinc-900 border border-white/5 rounded-xl p-4 text-[10px] text-white outline-none focus:border-[#00ff8855] h-24 resize-none"
            />
          </div>

          <button 
            onClick={handleGenerate}
            disabled={loading || !image}
            className="w-full py-4 bg-[#00ff88] text-black font-black rounded-2xl text-[10px] uppercase tracking-widest shadow-xl disabled:opacity-20 transition-all active:scale-95"
          >
            {loading ? 'Renderizando...' : 'Gerar Foto Comercial'}
          </button>
        </div>
      </aside>

      <main className="flex-1 relative flex flex-col items-center justify-center p-12 bg-[#050505]">
        <div className="absolute inset-0 grid-bg opacity-20 pointer-events-none" />
        
        {result ? (
          <div className="relative group animate-in zoom-in-95 duration-500">
            <img src={result} className="max-h-[75vh] w-auto rounded-3xl shadow-[0_50px_100px_rgba(0,0,0,0.8)] border border-white/5" alt="Resultado" />
            <div className="absolute bottom-8 right-8 flex gap-4">
               <button onClick={() => setResult('')} className="px-6 py-3 bg-zinc-900 text-white font-bold rounded-xl text-[10px] uppercase border border-white/10">Novo</button>
               <button onClick={() => { const a = document.createElement('a'); a.href = result; a.download = 'product-shot.png'; a.click(); }} className="px-8 py-3 bg-[#00ff88] text-black font-bold rounded-xl text-[10px] uppercase shadow-lg">Baixar Master</button>
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-6 opacity-10">
            <div className="w-40 h-40 border-2 border-dashed border-[#00ff8855] rounded-[64px] flex items-center justify-center text-6xl">🛍️</div>
            <p className="text-[10px] font-black uppercase tracking-[0.8em] text-[#00ff88]">Catálogo Inteligente</p>
          </div>
        )}

        {loading && (
          <div className="absolute inset-0 bg-black/80 backdrop-blur-xl z-50 flex flex-col items-center justify-center">
            <div className="w-16 h-16 border-4 border-[#00ff8811] border-t-[#00ff88] rounded-full animate-spin mb-6" />
            <h3 className="text-white font-black text-2xl tracking-tighter">Compondo Cenário...</h3>
            <p className="text-[#00ff88] text-[9px] font-black uppercase tracking-[0.5em] mt-2 animate-pulse">Sincronizando iluminação e sombras</p>
          </div>
        )}
      </main>
    </div>
  );
};

export default ProductStudio;
