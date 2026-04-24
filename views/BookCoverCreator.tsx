
import React, { useState } from 'react';
import { GeminiService } from '../services/geminiService';

const ART_STYLES = [
  { id: 'cinematic', name: 'Cinematográfico', prompt: 'cinematic lighting, dramatic atmosphere, movie poster quality, 8k render, masterpiece', icon: '🎬' },
  { id: 'minimalist', name: 'Minimalista', prompt: 'minimalist swiss design, clean shapes, powerful negative space, elegant composition', icon: '⚪' },
  { id: 'oil-painting', name: 'Pintura a Óleo', prompt: 'fine art oil painting, textured brushstrokes, classical masterpiece style, rich pigments', icon: '🎨' },
  { id: 'vector', name: 'Vetor Editorial', prompt: 'clean vector illustration, modern flat design, sharp edges, professional branding style', icon: '📐' },
  { id: 'dark-noir', name: 'Dark Noir', prompt: 'moody atmospheric shadows, noir aesthetic, high contrast, mysterious textures', icon: '🌑' },
  { id: 'watercolor', name: 'Aquarela', prompt: 'ethereal watercolor painting, soft bleeding edges, artistic paper texture', icon: '🖌️' }
];

const CATEGORIES = [
  { id: 'fantasy', name: 'Fantasia', prompt: 'epic world-building, magical, mystical atmosphere', icon: '🐉' },
  { id: 'horror', name: 'Terror', prompt: 'unsettling, high tension, macabre details, psychological thriller', icon: '👁️' },
  { id: 'scifi', name: 'Sci-Fi', prompt: 'futuristic, high-tech, space elements, advanced lighting', icon: '🚀' },
  { id: 'romance', name: 'Romance', prompt: 'emotional, soft lighting, delicate details, evocative atmosphere', icon: '💖' },
  { id: 'poems', name: 'Poemas', prompt: 'lyrical, delicate, ethereal, artistic and soulful composition', icon: '✍️' },
  { id: 'chronicles', name: 'Crônicas', prompt: 'urban life, modern editorial feel, storytelling vibe', icon: '🏙️' },
  { id: 'stories', name: 'Contos', prompt: 'imaginative, focused central object, intriguing narrative', icon: '📖' },
  { id: 'self-help', name: 'Autoajuda', prompt: 'inspiring, uplifting, bright, clean professional layout', icon: '🌱' },
  { id: 'finance', name: 'Finanças', prompt: 'corporate, trustworthy, sophisticated, business aesthetic', icon: '📈' },
  { id: 'academic', name: 'Acadêmico', prompt: 'rigorous, formal, clean institutional design', icon: '🎓' },
  { id: 'biography', name: 'Biografia', prompt: 'personal, character-focused, dignified, historical or modern', icon: '👤' }
];

const BookCoverCreator: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<string | null>(null);
  
  // Informações da Obra
  const [title, setTitle] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [author, setAuthor] = useState('');
  const [prompt, setPrompt] = useState('');

  // Configurações
  const [selectedStyle, setSelectedStyle] = useState(ART_STYLES[0]);
  const [selectedCategories, setSelectedCategories] = useState<string[]>([CATEGORIES[0].id]);
  const [aspectRatio, setAspectRatio] = useState<'3:4' | '2:3' | '1:1'>('3:4');

  const toggleCategory = (id: string) => {
    setSelectedCategories(prev => 
      prev.includes(id) 
        ? prev.filter(c => c !== id) 
        : [...prev, id]
    );
  };

  const handleGenerate = async () => {
    if (!prompt && !title) {
        alert("Por favor, insira ao menos um título ou descrição visual.");
        return;
    }
    setLoading(true);
    try {
      const gemini = new GeminiService();
      
      const genresNames = CATEGORIES
        .filter(c => selectedCategories.includes(c.id))
        .map(c => c.name)
        .join(', ');

      const genresPrompts = CATEGORIES
        .filter(c => selectedCategories.includes(c.id))
        .map(c => c.prompt)
        .join('. ');

      const designBrief = `
        PROFESSIONAL BOOK COVER EDITORIAL ARTWORK.
        GENRES FUSION: ${genresNames}.
        ATMOSPHERE: ${genresPrompts}.
        ARTISTIC STYLE: ${selectedStyle.prompt}.
        
        MANDATORY TEXT ELEMENTS TO VISUALIZE:
        - MAIN TITLE: "${title}"
        - SUBTITLE: "${subtitle}"
        - AUTHOR NAME: "${author}"
        
        VISUAL DESCRIPTION: ${prompt}.
        
        TECHNICAL RULES:
        1. Compose a complete high-end book cover.
        2. Ensure the typography for "${title}" is the main focal point, styled for the ${genresNames} genres.
        3. Position "${author}" elegantly.
        4. No generic placeholders. Full detailed 8k publishing quality.
      `;
      
      const res = await gemini.generateImage(designBrief, { 
        aspectRatio,
        model: 'gemini-2.5-flash-image' 
      });
      setResult(res.imageUrl);
    } catch (e) {
      console.error(e);
      alert("Houve um erro na sintetização. Tente simplificar os gêneros ou o prompt.");
    } finally {
      setLoading(false);
    }
  };

  const downloadImage = () => {
    if (!result) return;
    const link = document.createElement('a');
    link.href = result;
    const fileName = title ? title.toLowerCase().replace(/\s+/g, '-') : 'capa-editorial';
    link.download = `${fileName}-cover.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="flex h-full bg-[#050505] overflow-hidden font-inter">
      {/* SIDEBAR DE CONFIGURAÇÃO */}
      <aside className="w-80 shrink-0 border-r border-white/5 bg-[#080808] flex flex-col overflow-y-auto scrollbar-hide z-30">
        <header className="p-8 border-b border-white/5">
          <div className="flex items-center gap-2 mb-1">
            <div className="w-1.5 h-1.5 rounded-full bg-orange-500 animate-pulse" />
            <span className="text-[9px] font-black text-orange-500 uppercase tracking-[0.4em]">Editorial Design Studio</span>
          </div>
          <h2 className="text-2xl font-black text-white tracking-tighter">Capa Studio</h2>
        </header>

        <div className="p-8 space-y-10 pb-32">
          {/* SEÇÃO 1: TEXTOS */}
          <section className="space-y-4">
            <label className="text-[9px] font-black text-zinc-500 uppercase tracking-widest">Informações da Obra</label>
            <div className="space-y-2">
              <input 
                type="text" placeholder="Título Principal" value={title}
                onChange={e => setTitle(e.target.value)}
                className="w-full bg-zinc-900 border border-white/5 rounded-xl px-4 py-3 text-xs text-white outline-none focus:border-orange-500/50 transition-all"
              />
              <input 
                type="text" placeholder="Subtítulo (opcional)" value={subtitle}
                onChange={e => setSubtitle(e.target.value)}
                className="w-full bg-zinc-900 border border-white/5 rounded-xl px-4 py-3 text-[10px] text-zinc-400 outline-none focus:border-orange-500/50 transition-all"
              />
              <input 
                type="text" placeholder="Nome do Autor" value={author}
                onChange={e => setAuthor(e.target.value)}
                className="w-full bg-zinc-900 border border-white/5 rounded-xl px-4 py-3 text-xs text-white outline-none focus:border-orange-500/50 transition-all"
              />
            </div>
          </section>

          {/* SEÇÃO 2: GÊNERO (MULTI-SELECT) */}
          <section className="space-y-4">
            <div className="flex justify-between items-center">
                <label className="text-[9px] font-black text-zinc-500 uppercase tracking-widest">Gêneros (Selecione vários)</label>
                <span className="text-[8px] font-black text-orange-500 mono">{selectedCategories.length} selecionado(s)</span>
            </div>
            <div className="grid grid-cols-2 gap-2">
              {CATEGORIES.map(cat => (
                <button
                  key={cat.id}
                  onClick={() => toggleCategory(cat.id)}
                  className={`p-3 rounded-2xl border transition-all flex flex-col items-center gap-1.5 relative ${
                    selectedCategories.includes(cat.id)
                    ? 'bg-orange-500/10 border-orange-500 text-orange-500 shadow-lg' 
                    : 'bg-zinc-900 border-white/5 text-zinc-500 hover:border-white/10'
                  }`}
                >
                  {selectedCategories.includes(cat.id) && (
                      <div className="absolute top-1 right-1 w-2 h-2 bg-orange-500 rounded-full" />
                  )}
                  <span className="text-xl">{cat.icon}</span>
                  <span className="text-[8px] font-bold uppercase truncate w-full text-center">{cat.name}</span>
                </button>
              ))}
            </div>
          </section>

          {/* SEÇÃO 3: ESTILO VISUAL */}
          <section className="space-y-4">
            <label className="text-[9px] font-black text-zinc-500 uppercase tracking-widest">Estilo Visual</label>
            <div className="grid grid-cols-2 gap-2">
              {ART_STYLES.map(style => (
                <button
                  key={style.id}
                  onClick={() => setSelectedStyle(style)}
                  className={`p-3 rounded-2xl border transition-all flex flex-col items-center gap-1.5 ${
                    selectedStyle.id === style.id 
                    ? 'bg-white text-black border-white shadow-lg' 
                    : 'bg-zinc-900 border-white/5 text-zinc-500 hover:border-white/10'
                  }`}
                >
                  <span className="text-xl">{style.icon}</span>
                  <span className="text-[8px] font-bold uppercase truncate w-full text-center">{style.name}</span>
                </button>
              ))}
            </div>
          </section>
        </div>
      </aside>

      {/* ÁREA CENTRAL DO CANVAS */}
      <main className="flex-1 relative flex flex-col items-center justify-center p-8 bg-[#050505]">
        <div className="absolute inset-0 grid-bg opacity-20 pointer-events-none" />

        {result ? (
          <div className="relative group max-h-full animate-in zoom-in-95 duration-500 flex flex-col items-center gap-8">
            <div className="relative shadow-[0_0_100px_rgba(249,115,22,0.15)] border border-white/10 rounded-sm overflow-hidden bg-black">
              <img src={result} className="max-h-[65vh] w-auto object-contain" alt="Capa Gerada" />
            </div>

            <div className="flex items-center gap-4">
              <button 
                onClick={downloadImage}
                className="px-12 py-4 bg-orange-600 hover:bg-orange-500 text-white font-black rounded-2xl text-[10px] uppercase tracking-widest transition-all shadow-2xl flex items-center gap-3 active:scale-95"
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>
                Exportar Master 8K
              </button>
              <button 
                onClick={() => setResult(null)}
                className="px-8 py-4 bg-zinc-900 hover:bg-zinc-800 text-zinc-400 font-black rounded-2xl text-[10px] uppercase tracking-widest transition-all border border-white/5"
              >
                Novo Design
              </button>
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-6 opacity-10">
            <div className="w-40 h-40 border-2 border-dashed border-orange-500 rounded-[64px] flex items-center justify-center text-6xl">📖</div>
            <p className="text-xs font-black uppercase tracking-[0.8em] text-orange-500 text-center">Neural Canvas Editorial</p>
          </div>
        )}

        {loading && (
          <div className="absolute inset-0 bg-[#050505]/95 backdrop-blur-3xl z-50 flex flex-col items-center justify-center">
            <div className="w-16 h-16 border-4 border-orange-500/10 border-t-orange-500 rounded-full animate-spin mb-6" />
            <h3 className="text-white font-black text-2xl tracking-tighter">Compondo Capa...</h3>
            <p className="text-orange-500 text-[9px] font-black uppercase tracking-[0.5em] mt-2 animate-pulse">
              Aguarde a síntese dos estilos
            </p>
          </div>
        )}

        {/* BARRA DE PROMPT FLUTUANTE */}
        {!result && (
            <div className="absolute bottom-10 left-1/2 -translate-x-1/2 w-full max-w-4xl px-8">
            <div className="glass p-1.5 rounded-[32px] border border-white/10 shadow-[0_40px_100px_rgba(0,0,0,0.8)] bg-[#0D0D0F]/90 backdrop-blur-3xl flex items-stretch">
                <textarea 
                rows={2}
                value={prompt}
                onChange={e => setPrompt(e.target.value)}
                onKeyPress={e => e.key === 'Enter' && !e.shiftKey && handleGenerate()}
                placeholder="Descreva o conceito visual da sua capa... (ex: Uma floresta mística envolta em névoa azul, estilo dark fantasy)"
                className="flex-1 bg-transparent px-8 py-5 text-sm text-white outline-none placeholder:text-zinc-700 resize-none font-medium leading-relaxed"
                />
                <div className="flex items-center p-2">
                <button 
                    onClick={handleGenerate}
                    disabled={loading || (!prompt && !title)}
                    className="px-12 h-full bg-orange-600 hover:bg-orange-500 text-white font-black rounded-2xl text-[11px] uppercase tracking-widest transition-all shadow-xl disabled:opacity-20 active:scale-95"
                >
                    {loading ? '...' : 'Sintetizar'}
                </button>
                </div>
            </div>
            </div>
        )}
      </main>
    </div>
  );
};

export default BookCoverCreator;
