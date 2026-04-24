import React, { useState } from 'react';
import { GeminiService } from '../services/geminiService';
import { AspectRatio, ImageSize } from '../types';

const GENRES = [
  { id: 'lofi', name: 'Lo-fi', icon: '☕', prompt: 'lo-fi aesthetic, muted colors, cozy anime vibe, chill hop, retro anime style' },
  { id: 'techno', name: 'Techno', icon: '⚡', prompt: 'dark techno aesthetic, neon green and black, glitch art, industrial, futuristic textures' },
  { id: 'trap', name: 'Trap/Rap', icon: '💎', prompt: 'trap music cover, cinematic lighting, dramatic shadows, aggressive urban style, 8k render' },
  { id: 'indie', name: 'Indie Pop', icon: '🌻', prompt: 'indie aesthetic, film grain, vintage photography, pastel colors, organic textures' },
  { id: 'metal', name: 'Heavy Metal', icon: '🤘', prompt: 'dark heavy metal art, gothic, high contrast, aggressive textures, demonic or epic theme' },
  { id: 'indie-rock', name: 'Alternative', icon: '🎸', prompt: 'alternative rock style, grunge, xerox texture, high contrast b&w, rough edge design' }
];

const MusicCoverCreator: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [downloadingRes, setDownloadingRes] = useState<ImageSize | null>(null);
  const [result, setResult] = useState('');
  const [title, setTitle] = useState('');
  const [artist, setArtist] = useState('');
  const [scene, setScene] = useState('');
  const [selectedGenre, setSelectedGenre] = useState(GENRES[0]);
  const [viewMode, setViewMode] = useState<'flat' | 'vinyl' | 'cd'>('flat');

  const handleGenerate = async () => {
    if (!title || !scene) return;
    setLoading(true);
    try {
      const gemini = new GeminiService();
      const prompt = `
        Professional Music Album Cover Art.
        ALBUM TITLE: "${title}".
        ARTIST: "${artist}".
        GENRE VIBE: ${selectedGenre.prompt}.
        VISUAL SCENE: ${scene}.
        REQUIREMENTS: Square composition (1:1), centered focus, high quality graphics, typography should be integrated.
      `;
      const res = await gemini.generateImage(prompt, { aspectRatio: '1:1', model: 'gemini-2.5-flash-image' });
      setResult(res.imageUrl);
    } catch (e) {
      alert("Erro ao gerar capa.");
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = async (size: ImageSize) => {
    if (!result) return;
    
    if (size === '1K') {
      const a = document.createElement('a');
      a.href = result;
      a.download = `music-cover-${size}-${title.toLowerCase().replace(/\s+/g, '-')}.png`;
      a.click();
      return;
    }

    setDownloadingRes(size);
    try {
      const gemini = new GeminiService();
      const upscaled = await gemini.upscaleImage(result);
      const a = document.createElement('a');
      a.href = upscaled;
      a.download = `music-cover-${size}-${title.toLowerCase().replace(/\s+/g, '-')}.png`;
      a.click();
    } catch (e) {
      alert("Erro ao realizar upscale.");
    } finally {
      setDownloadingRes(null);
    }
  };

  return (
    <div className="flex h-full bg-[#050505] overflow-hidden">
      {/* Sidebar de Configuração */}
      <aside className="w-80 border-r border-white/5 bg-[#080808] p-8 space-y-8 overflow-y-auto z-20">
        <header>
          <h2 className="text-[10px] font-black text-[#00ff88] uppercase tracking-[0.4em] mb-2">Lab / Music</h2>
          <h1 className="text-3xl font-black text-white tracking-tighter">Audio Cover Gen</h1>
          <p className="text-zinc-500 text-[10px] mono">Transforme ondas sonoras em ativos visuais.</p>
        </header>

        <div className="space-y-6">
          <div className="space-y-3">
            <label className="text-[10px] font-black text-zinc-600 uppercase tracking-widest">Gênero & Estética</label>
            <div className="grid grid-cols-2 gap-2">
              {GENRES.map(g => (
                <button 
                  key={g.id}
                  onClick={() => setSelectedGenre(g)}
                  className={`p-3 rounded-2xl border text-center transition-all ${selectedGenre.id === g.id ? 'bg-[#00ff8811] border-[#00ff88] text-[#00ff88]' : 'bg-zinc-900 border-white/5 text-zinc-500 hover:border-white/10'}`}
                >
                  <div className="text-xl mb-1">{g.icon}</div>
                  <div className="text-[9px] font-black uppercase tracking-tight">{g.name}</div>
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-3">
             <label className="text-[10px] font-black text-zinc-600 uppercase tracking-widest">Dados do Lançamento</label>
             <input 
              type="text" placeholder="Nome do Álbum/Single" value={title}
              onChange={e => setTitle(e.target.value)}
              className="w-full bg-zinc-900 border border-white/5 rounded-xl px-4 py-3 text-xs text-white outline-none focus:border-[#00ff8855]"
             />
             <input 
              type="text" placeholder="Nome do Artista" value={artist}
              onChange={e => setArtist(e.target.value)}
              className="w-full bg-zinc-900 border border-white/5 rounded-xl px-4 py-3 text-xs text-white outline-none focus:border-[#00ff8855]"
             />
          </div>

          <div className="space-y-3">
             <label className="text-[10px] font-black text-zinc-600 uppercase tracking-widest">Conceito Visual</label>
             <textarea 
              rows={4}
              placeholder="Ex: Uma paisagem solitária de Marte com uma tempestade de areia roxa..." 
              value={scene}
              onChange={e => setScene(e.target.value)}
              className="w-full bg-zinc-900 border border-white/5 rounded-2xl p-4 text-xs text-white outline-none focus:border-[#00ff8855] resize-none"
             />
          </div>

          <button 
            onClick={handleGenerate}
            disabled={loading || !title || !scene}
            className="w-full py-4 bg-[#00ff88] text-black font-black rounded-2xl text-[10px] uppercase tracking-widest hover:bg-[#00dd77] transition-all shadow-[0_0_20px_rgba(0,255,136,0.2)] disabled:opacity-20"
          >
            {loading ? 'Sincronizando...' : 'Gerar Arte'}
          </button>
        </div>
      </aside>

      {/* Área de Preview */}
      <main className="flex-1 relative flex flex-col items-center justify-center p-12 overflow-hidden">
        <div className="absolute top-10 flex gap-4 glass p-2 rounded-full border-white/10 z-20">
           {['flat', 'vinyl', 'cd'].map(m => (
             <button 
              key={m} 
              onClick={() => setViewMode(m as any)}
              className={`px-6 py-2 rounded-full text-[9px] font-black uppercase tracking-widest transition-all ${viewMode === m ? 'bg-[#00ff88] text-black' : 'text-zinc-500 hover:text-white'}`}
             >
               {m}
             </button>
           ))}
        </div>

        <div className="relative w-full h-full flex items-center justify-center perspective-1000">
           {result ? (
              <div className={`transition-all duration-700 preserve-3d ${viewMode === 'vinyl' ? 'rotate-y-[-25deg] rotate-x-[10deg] scale-90' : viewMode === 'cd' ? 'rotate-y-[20deg] scale-90' : ''}`}>
                 {viewMode === 'flat' && (
                    <img src={result} className="w-[500px] h-[500px] rounded-sm shadow-[0_50px_100px_rgba(0,0,0,0.8)] animate-in zoom-in-95 duration-500" alt="Cover" />
                 )}

                 {viewMode === 'vinyl' && (
                    <div className="relative flex items-center">
                       <img src={result} className="w-[500px] h-[500px] rounded-sm shadow-2xl relative z-10" alt="Cover" />
                       <div className="absolute left-[30%] w-[480px] h-[480px] bg-zinc-900 rounded-full border-[20px] border-zinc-950 shadow-2xl animate-[spin_5s_linear_infinite]" style={{ backgroundImage: `conic-gradient(from 0deg, #111 0%, #222 50%, #111 100%)` }}>
                          <div className="absolute inset-0 m-auto w-40 h-40 rounded-full border border-white/5 bg-zinc-800 flex items-center justify-center overflow-hidden">
                             <img src={result} className="w-full h-full object-cover opacity-50 blur-[2px]" />
                             <div className="absolute w-4 h-4 bg-zinc-950 rounded-full shadow-inner" />
                          </div>
                       </div>
                    </div>
                 )}

                 {viewMode === 'cd' && (
                    <div className="relative w-[500px] h-[440px] bg-zinc-100/5 backdrop-blur-md rounded-lg border border-white/10 shadow-2xl overflow-hidden flex items-center px-4">
                       <div className="absolute left-0 w-8 h-full bg-zinc-900/40 border-r border-white/5" />
                       <img src={result} className="w-full h-[90%] object-cover rounded shadow-lg" alt="CD Cover" />
                    </div>
                 )}
              </div>
           ) : (
              <div className="flex flex-col items-center gap-6 opacity-10">
                 <div className="w-40 h-40 border-2 border-dashed border-[#00ff8855] rounded-full flex items-center justify-center text-6xl">🎵</div>
                 <p className="mono text-[10px] font-black uppercase tracking-[0.5em] text-[#00ff88]">Aguardando Sintonização</p>
              </div>
           )}

           {loading && (
             <div className="absolute inset-0 bg-black/80 backdrop-blur-xl flex flex-col items-center justify-center z-50 animate-in fade-in duration-300">
                <div className="w-20 h-20 border-4 border-[#00ff8811] border-t-[#00ff88] rounded-full animate-spin mb-8" />
                <h2 className="text-3xl font-black text-white tracking-tighter">Renderizando Master...</h2>
                <p className="mono text-[#00ff88] text-[9px] uppercase tracking-[0.3em] mt-2 animate-pulse">Equilibrando frequências visuais</p>
             </div>
           )}
        </div>

        {result && (
          <div className="absolute bottom-12 flex gap-3 p-1.5 bg-black/60 backdrop-blur-xl rounded-2xl border border-white/10 shadow-2xl">
            {(['1K', '2K', '4K'] as ImageSize[]).map(size => (
              <button 
                key={size}
                onClick={() => handleDownload(size)}
                disabled={downloadingRes !== null}
                className={`px-8 py-4 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all shadow-xl flex items-center gap-2 ${downloadingRes === size ? 'bg-[#00ff88] text-black animate-pulse' : 'bg-white text-black hover:bg-[#00ff88] disabled:opacity-30'}`}
              >
                {size}
                {downloadingRes === size && <div className="w-2.5 h-2.5 border border-black/30 border-t-black rounded-full animate-spin" />}
              </button>
            ))}
          </div>
        )}
      </main>
    </div>
  );
};

export default MusicCoverCreator;