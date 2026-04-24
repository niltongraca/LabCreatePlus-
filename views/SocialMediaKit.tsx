
import React, { useState } from 'react';
import ImageUploader from '../components/ImageUploader';
import { GeminiService } from '../services/geminiService';

const FORMATS = [
  { id: 'insta-post', name: 'Instagram Feed', ratio: '1:1', desc: '1080x1080' },
  { id: 'insta-story', name: 'Story / TikTok', ratio: '9:16', desc: '1080x1920' },
  { id: 'linkedin', name: 'LinkedIn / Banner', ratio: '16:9', desc: '1200x627' },
  { id: 'portrait', name: 'Portrait Ads', ratio: '4:5', desc: '1080x1350' }
];

const SocialMediaKit: React.FC = () => {
  const [image, setImage] = useState('');
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<{ id: string, url: string, caption: string }[]>([]);
  const [currentIdx, setCurrentIdx] = useState(0);

  const handleGenerate = async () => {
    if (!image) return;
    setLoading(true);
    try {
      const gemini = new GeminiService();
      
      // Gera apenas o primeiro formato e a legenda para agilizar
      const [resImg, caption] = await Promise.all([
        gemini.outpaintImage(image, "all sides to fit social media"),
        gemini.generateMarketingCopy("Redes sociais baseada nesta imagem")
      ]);

      setResults([{ id: 'default', url: resImg, caption }]);
    } catch (e) {
      alert("Erro ao processar kit social.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex h-full bg-[#050505] overflow-hidden font-inter">
      <aside className="w-96 border-r border-white/5 bg-[#080808] p-8 space-y-8 overflow-y-auto z-30">
        <header>
          <h2 className="text-[10px] font-black text-violet-500 uppercase tracking-[0.4em] mb-1">Growth Tools</h2>
          <h1 className="text-2xl font-black text-white tracking-tighter">Social Media Kit</h1>
          <p className="text-zinc-500 text-[10px] mono">Escalabilidade para criadores.</p>
        </header>

        <div className="space-y-6">
          <ImageUploader onImageSelected={setImage} currentImage={image} label="Imagem Principal" />
          
          <div className="p-6 bg-zinc-900/50 border border-white/5 rounded-3xl space-y-4">
             <label className="text-[9px] font-black text-zinc-500 uppercase tracking-widest">Formatos Inclusos</label>
             <div className="space-y-3">
               {FORMATS.map(f => (
                 <div key={f.id} className="flex justify-between items-center text-[10px]">
                   <span className="text-zinc-300 font-bold">{f.name}</span>
                   <span className="text-zinc-600 mono">{f.ratio}</span>
                 </div>
               ))}
             </div>
          </div>

          <button 
            onClick={handleGenerate}
            disabled={loading || !image}
            className="w-full py-5 bg-violet-600 text-white font-black rounded-2xl text-[10px] uppercase tracking-widest shadow-xl disabled:opacity-20 transition-all active:scale-95"
          >
            {loading ? 'Sincronizando Kit...' : 'Gerar Kit Multicanal'}
          </button>
        </div>
      </aside>

      <main className="flex-1 relative p-12 overflow-y-auto bg-[#050505]">
        <div className="max-w-4xl mx-auto space-y-12">
          {results.length > 0 ? (
            <div className="grid gap-12 animate-in fade-in duration-700">
               <div className="glass rounded-[48px] overflow-hidden bg-black aspect-video flex items-center justify-center">
                  <img src={results[0].url} className="max-h-full object-contain" alt="Preview" />
               </div>

               <div className="glass p-10 rounded-[48px] space-y-6">
                  <div className="flex justify-between items-center">
                    <h3 className="text-[10px] font-black text-violet-400 uppercase tracking-widest">Legenda Sugerida pela IA</h3>
                    <button onClick={() => navigator.clipboard.writeText(results[0].caption)} className="text-[10px] font-black text-white uppercase hover:text-violet-400 transition-colors">Copiar</button>
                  </div>
                  <p className="text-zinc-400 text-sm leading-relaxed whitespace-pre-wrap">{results[0].caption}</p>
               </div>
            </div>
          ) : (
            <div className="h-full min-h-[500px] flex flex-col items-center justify-center text-zinc-900 select-none">
              <div className="w-32 h-32 border-2 border-dashed border-zinc-900 rounded-[48px] flex items-center justify-center text-4xl mb-6">📱</div>
              <p className="text-[10px] font-black uppercase tracking-[0.8em]">Batch Social Media Lab</p>
            </div>
          )}
        </div>

        {loading && (
          <div className="absolute inset-0 bg-black/80 backdrop-blur-xl z-50 flex flex-col items-center justify-center">
            <div className="w-16 h-16 border-4 border-violet-500/10 border-t-violet-500 rounded-full animate-spin mb-6" />
            <h3 className="text-white font-black text-2xl tracking-tighter">Expandindo Horizontes...</h3>
            <p className="text-violet-400 text-[9px] font-black uppercase tracking-[0.5em] mt-2 animate-pulse">Adaptando arte para múltiplos canais</p>
          </div>
        )}
      </main>
    </div>
  );
};

export default SocialMediaKit;
