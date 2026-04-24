
import React, { useState, useRef, useEffect, useCallback } from 'react';
import ImageUploader from '../components/ImageUploader';
import { GeminiService } from '../services/geminiService';
import { ImageAdjustments } from '../types';

interface Props {
  initialInstruction?: string;
}

type EditorMode = 'ADJUST' | 'MAGIC' | 'VARIATIONS' | 'REIMAGINE' | 'ADVANCED';

const VARIATION_PRESETS = [
  { id: 'cinematic', name: 'Cinematic', icon: '🎬', prompt: 'high-end cinematic film look, 35mm lens, dramatic lighting' },
  { id: 'anime', name: 'Anime 4K', icon: '🉐', prompt: 'modern anime style, vibrant cel shading, high quality digital illustration' },
  { id: 'noir', name: 'Classic Noir', icon: '🌑', prompt: 'noir aesthetic, black and white, high contrast, moody film lighting' },
  { id: 'cyber', name: 'Cyberpunk', icon: '🌃', prompt: 'futuristic cyberpunk neon aesthetic, wet surfaces, glowing accents' },
  { id: 'oil', name: 'Oil Painting', icon: '🎨', prompt: 'masterpiece oil painting style, visible brushstrokes, rich textures' },
  { id: 'sketch', name: 'Pencil Sketch', icon: '✏️', prompt: 'detailed graphite pencil sketch, hand-drawn texture, white paper' }
];

const STYLE_TRANSFER_PRESETS = [
  "Brutalismo", "Cyberpunk Neon", "Renascimento Italiano", "Pop Art", "Bauhaus", "Vogue Editorial", "Pixel Art", "Ukiyo-e"
];

const ImageEditor: React.FC<Props> = ({ initialInstruction }) => {
  const [image, setImage] = useState('');
  const [undoStack, setUndoStack] = useState<string[]>([]);
  const [redoStack, setRedoStack] = useState<string[]>([]);
  const [mode, setMode] = useState<EditorMode>('MAGIC');
  const [loading, setLoading] = useState(false);
  const [loadingMessage, setLoadingMessage] = useState('');
  
  // Property States
  const [instruction, setInstruction] = useState(initialInstruction || '');
  const [customVariation, setCustomVariation] = useState('');
  const [reimaginePrompt, setReimaginePrompt] = useState('');
  const [inpaintingTarget, setInpaintingTarget] = useState('');
  const [inpaintingAction, setInpaintingAction] = useState('');
  const [reimagineStyle, setReimagineStyle] = useState('');
  
  // Object Replacement States
  const [replaceTarget, setReplaceTarget] = useState('');
  const [replacementContent, setReplacementContent] = useState('');

  // Manual Adjustments
  const [adjustments, setAdjustments] = useState<ImageAdjustments>({
    brightness: 100,
    contrast: 100,
    saturation: 100,
    blur: 0,
    sepia: 0,
    grayscale: 0
  });

  // Viewport Engine
  const [viewport, setViewport] = useState({ scale: 1, x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });

  const updateImage = useCallback((newImage: string) => {
    if (image) setUndoStack(prev => [...prev, image].slice(-20));
    setRedoStack([]);
    setImage(newImage);
  }, [image]);

  const handleUndo = useCallback(() => {
    if (undoStack.length === 0) return;
    const prevImg = undoStack[undoStack.length - 1];
    setUndoStack(prev => prev.slice(0, -1));
    setRedoStack(prev => [...prev, image]);
    setImage(prevImg);
  }, [image, undoStack]);

  const handleRedo = useCallback(() => {
    if (redoStack.length === 0) return;
    const nextImg = redoStack[redoStack.length - 1];
    setRedoStack(prev => prev.slice(0, -1));
    setUndoStack(prev => [...prev, image]);
    setImage(nextImg);
  }, [image, redoStack]);

  // Viewport Functions
  const resetViewport = () => setViewport({ scale: 1, x: 0, y: 0 });
  const changeZoom = (delta: number) => {
    setViewport(v => ({ ...v, scale: Math.max(0.1, Math.min(8, v.scale + delta)) }));
  };

  const handleWheel = (e: React.WheelEvent) => {
    if (!image || loading) return;
    // Simple zoom logic
    const delta = e.deltaY > 0 ? -0.1 : 0.1;
    changeZoom(delta);
  };

  // Keyboard Shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'z') {
        e.preventDefault();
        if (e.shiftKey) handleRedo(); else handleUndo();
      }
      if ((e.ctrlKey || e.metaKey) && e.key === '0') { e.preventDefault(); resetViewport(); }
      if ((e.ctrlKey || e.metaKey) && e.key === '=') { e.preventDefault(); changeZoom(0.2); }
      if ((e.ctrlKey || e.metaKey) && e.key === '-') { e.preventDefault(); changeZoom(-0.2); }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleUndo, handleRedo]);

  // AI Actions
  const handleAIEven = async (type: 'MAGIC' | 'VARIATION' | 'INPAINT' | 'REIMAGINE' | 'UPSCALE' | 'REPLACE', payload?: string) => {
    if (!image) return;
    setLoading(true);
    const gemini = new GeminiService();
    try {
      let res = '';
      if (type === 'MAGIC') {
        setLoadingMessage('Aplicando Edição Mágica...');
        res = await gemini.editImage(image, instruction);
        setInstruction('');
      } else if (type === 'VARIATION') {
        setLoadingMessage('Explorando Variações...');
        res = await gemini.generateVariation(image, payload || customVariation);
        setCustomVariation('');
      } else if (type === 'INPAINT') {
        setLoadingMessage('Reparando Área Selecionada...');
        res = await gemini.editImage(image, `Inpaint: ${inpaintingTarget}. Action: ${inpaintingAction}`);
        setInpaintingTarget(''); setInpaintingAction('');
      } else if (type === 'REIMAGINE') {
        setLoadingMessage('Reimaginando Estética...');
        res = await gemini.reimagineImage(image, payload || reimaginePrompt);
        setReimaginePrompt('');
      } else if (type === 'UPSCALE') {
        setLoadingMessage('Aumentando Resolução (Upscale)...');
        res = await gemini.upscaleImage(image);
      } else if (type === 'REPLACE') {
        setLoadingMessage('Substituindo Objeto...');
        res = await gemini.editImage(image, `Replace "${replaceTarget}" with "${replacementContent}". Keep lighting and context consistent.`);
        setReplaceTarget(''); setReplacementContent('');
      }
      if (res) updateImage(res);
    } catch (e) {
      alert("Falha no processamento da IA.");
    } finally {
      setLoading(false);
    }
  };

  const filterStyle = {
    filter: `brightness(${adjustments.brightness}%) contrast(${adjustments.contrast}%) saturate(${adjustments.saturation}%) blur(${adjustments.blur}px) sepia(${adjustments.sepia}%) grayscale(${adjustments.grayscale}%)`,
    transform: `translate(${viewport.x}px, ${viewport.y}px) scale(${viewport.scale})`,
    transition: isDragging ? 'none' : 'transform 0.15s cubic-bezier(0.2, 0.8, 0.2, 1)',
    cursor: !image ? 'default' : isDragging ? 'grabbing' : 'grab'
  };

  return (
    <div className="flex h-full bg-[#050505] overflow-hidden select-none font-inter">
      {/* TOOLBAR VERTICAL */}
      <nav className="w-16 flex flex-col items-center py-6 gap-4 border-r border-white/5 bg-[#080808] z-50">
        {[
          { id: 'MAGIC', icon: '🪄', label: 'AI Magic' },
          { id: 'REIMAGINE', icon: '🌀', label: 'Reimaginar' },
          { id: 'VARIATIONS', icon: '✨', label: 'Variações' },
          { id: 'ADVANCED', icon: '🛠️', label: 'IA Pro' },
          { id: 'ADJUST', icon: 'Sliders', label: 'Ajustes' },
        ].map(item => (
          <button
            key={item.id}
            onClick={() => setMode(item.id as EditorMode)}
            className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all group relative ${mode === item.id ? 'bg-[#00ff88] text-black shadow-[0_0_15px_rgba(0,255,136,0.3)]' : 'text-zinc-600 hover:text-white hover:bg-white/5'}`}
          >
            {item.id === 'ADJUST' ? (
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4" /></svg>
            ) : <span className="text-xl">{item.icon}</span>}
            
            <div className="absolute left-full ml-3 px-2 py-1 bg-zinc-800 text-[10px] text-white rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none z-[100] mono uppercase tracking-widest">
              {item.label}
            </div>
          </button>
        ))}
        
        <div className="mt-auto flex flex-col gap-4">
           <button onClick={handleUndo} disabled={undoStack.length === 0} className="w-10 h-10 rounded-xl flex items-center justify-center text-zinc-600 hover:text-white disabled:opacity-10"><svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h10a8 8 0 018 8v2M3 10l6 6m-6-6l6-6" /></svg></button>
           <button onClick={handleRedo} disabled={redoStack.length === 0} className="w-10 h-10 rounded-xl flex items-center justify-center text-zinc-600 hover:text-white disabled:opacity-10"><svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 10h-10a8 8 0 00-8 8v2m18-10l-6 6m6-6l-6-6" /></svg></button>
        </div>
      </nav>

      {/* PROPERTIES PANEL */}
      <aside className="w-72 bg-[#080808] border-r border-white/5 flex flex-col z-40 animate-in slide-in-from-left-4 duration-300">
        <header className="p-6 border-b border-white/5">
          <h2 className="text-[10px] font-black text-[#00ff88] uppercase tracking-[0.3em] mb-1">
            {mode === 'MAGIC' && 'AI Magic Editor'}
            {mode === 'REIMAGINE' && 'Neural Reimagine'}
            {mode === 'VARIATIONS' && 'Design Variations'}
            {mode === 'ADVANCED' && 'Advanced AI Pro'}
            {mode === 'ADJUST' && 'Image Adjustments'}
          </h2>
          <p className="text-zinc-600 text-[10px] mono">Módulo de Processamento</p>
        </header>

        <div className="flex-1 overflow-y-auto p-6 space-y-8 scrollbar-hide">
          {mode === 'MAGIC' && (
            <div className="space-y-6">
              <div className="space-y-3">
                <label className="text-[9px] font-black text-zinc-500 uppercase tracking-widest">Instrução de IA</label>
                <textarea 
                  value={instruction}
                  onChange={e => setInstruction(e.target.value)}
                  placeholder="Ex: Transforme o fundo em um escritório moderno, mude a jaqueta para couro vermelho..."
                  className="w-full bg-zinc-900 border border-white/5 rounded-xl p-4 text-xs text-white outline-none focus:border-[#00ff8855] transition-all h-40 resize-none font-mono"
                />
                <button 
                  onClick={() => handleAIEven('MAGIC')}
                  disabled={loading || !image || !instruction}
                  className="w-full py-4 bg-[#00ff88] text-black text-[10px] font-black uppercase tracking-widest rounded-xl transition-all shadow-[0_0_20px_rgba(0,255,136,0.1)] active:scale-95 disabled:opacity-20"
                >
                  Executar Mudança
                </button>
              </div>
            </div>
          )}

          {mode === 'REIMAGINE' && (
            <div className="space-y-6">
              <div className="space-y-3">
                <label className="text-[9px] font-black text-zinc-500 uppercase tracking-widest">Prompt de Estilo</label>
                <p className="text-[9px] text-zinc-600 leading-relaxed">Recrie a imagem mantendo a estrutura original, mas aplicando uma estética totalmente nova.</p>
                <textarea 
                  value={reimaginePrompt}
                  onChange={e => setReimaginePrompt(e.target.value)}
                  placeholder="Ex: Estilo aquarela etéreo, luz de fim de tarde, cores pastéis..."
                  className="w-full bg-zinc-900 border border-white/5 rounded-xl p-4 text-xs text-white outline-none focus:border-[#00ff8855] transition-all h-40 resize-none font-mono"
                />
                <button 
                  onClick={() => handleAIEven('REIMAGINE')}
                  disabled={loading || !image || !reimaginePrompt}
                  className="w-full py-4 bg-gradient-to-r from-emerald-500 to-blue-600 text-white text-[10px] font-black uppercase tracking-widest rounded-xl transition-all shadow-xl active:scale-95 disabled:opacity-20"
                >
                  Reimaginar Imagem
                </button>
              </div>

              <div className="pt-6 border-t border-white/5">
                <label className="text-[9px] font-black text-zinc-500 uppercase tracking-widest mb-4 block">Presets Rápidos</label>
                <div className="grid grid-cols-1 gap-2">
                   {["Ciberpunk de Alta Fidelidade", "Mestre da Pintura Renascentista", "Sketch Arquitetônico", "Fotografia Analógica 35mm"].map(p => (
                     <button 
                      key={p} 
                      onClick={() => { setReimaginePrompt(p); handleAIEven('REIMAGINE', p); }}
                      className="w-full py-3 bg-zinc-900 border border-white/5 rounded-xl text-[10px] font-bold text-zinc-400 hover:text-white hover:border-[#00ff8855] transition-all"
                     >
                       {p}
                     </button>
                   ))}
                </div>
              </div>
            </div>
          )}

          {mode === 'VARIATIONS' && (
            <div className="space-y-8">
              <div className="grid grid-cols-2 gap-2">
                {VARIATION_PRESETS.map(p => (
                  <button 
                    key={p.id}
                    onClick={() => handleAIEven('VARIATION', p.prompt)}
                    disabled={loading || !image}
                    className="flex flex-col items-center p-4 bg-zinc-900/50 border border-white/5 rounded-xl hover:border-[#00ff88] transition-all group"
                  >
                    <span className="text-2xl mb-2 group-hover:scale-110 transition-transform">{p.icon}</span>
                    <span className="text-[8px] font-black text-zinc-500 uppercase tracking-widest">{p.name}</span>
                  </button>
                ))}
              </div>
              <div className="pt-6 border-t border-white/5 space-y-3">
                <label className="text-[9px] font-black text-zinc-500 uppercase tracking-widest">Estilo Customizado</label>
                <input 
                  type="text"
                  value={customVariation}
                  onChange={e => setCustomVariation(e.target.value)}
                  placeholder="Ex: Futurismo 80s..."
                  className="w-full bg-zinc-900 border border-white/5 rounded-xl px-4 py-3 text-xs text-white outline-none focus:border-[#00ff8855]"
                />
                <button 
                  onClick={() => handleAIEven('VARIATION')}
                  disabled={loading || !image || !customVariation}
                  className="w-full py-3 bg-zinc-800 border border-white/5 text-white text-[10px] font-black uppercase tracking-widest rounded-xl hover:bg-zinc-700 transition-colors"
                >
                  Explorar
                </button>
              </div>
            </div>
          )}

          {mode === 'ADVANCED' && (
            <div className="space-y-8">
              {/* UPSCALE TOOL */}
              <div className="space-y-4">
                <h3 className="text-[9px] font-black text-[#00ff88] uppercase tracking-widest flex items-center gap-2">
                   <span className="w-1.5 h-1.5 rounded-full bg-[#00ff88]" /> Super Resolução
                </h3>
                <p className="text-[9px] text-zinc-500 mono leading-relaxed">Melhore os detalhes e remova ruídos com IA.</p>
                <button 
                  onClick={() => handleAIEven('UPSCALE')}
                  disabled={loading || !image}
                  className="w-full py-3 bg-zinc-800 border border-[#00ff8822] text-[#00ff88] text-[10px] font-black uppercase tracking-widest rounded-xl hover:bg-[#00ff8811] transition-all"
                >
                  Upscale 4K
                </button>
              </div>

              {/* OBJECT REPLACEMENT */}
              <div className="pt-6 border-t border-white/5 space-y-4">
                <h3 className="text-[9px] font-black text-zinc-400 uppercase tracking-widest">Substituição de Objeto</h3>
                <input 
                  type="text" placeholder="O que substituir? (ex: boné azul)" value={replaceTarget}
                  onChange={e => setReplaceTarget(e.target.value)}
                  className="w-full bg-zinc-900 border border-white/5 rounded-xl px-4 py-3 text-xs text-white outline-none focus:border-[#00ff8855]"
                />
                <input 
                  type="text" placeholder="O que colocar? (ex: chapéu de cowboy)" value={replacementContent}
                  onChange={e => setReplacementContent(e.target.value)}
                  className="w-full bg-zinc-900 border border-white/5 rounded-xl px-4 py-3 text-xs text-white outline-none focus:border-[#00ff8855]"
                />
                <button 
                  onClick={() => handleAIEven('REPLACE')}
                  disabled={loading || !image || !replaceTarget || !replacementContent}
                  className="w-full py-3 bg-blue-600 text-white text-[10px] font-black uppercase tracking-widest rounded-xl hover:bg-blue-500 transition-all shadow-[0_0_15px_rgba(37,99,235,0.2)]"
                >
                  Substituir Agora
                </button>
              </div>

              {/* STYLE TRANSFER / REIMAGINE */}
              <div className="pt-6 border-t border-white/5 space-y-4">
                <h3 className="text-[9px] font-black text-zinc-400 uppercase tracking-widest">Remix de Estilo</h3>
                <div className="flex flex-wrap gap-2">
                   {STYLE_TRANSFER_PRESETS.map(s => (
                     <button 
                      key={s} 
                      onClick={() => handleAIEven('REIMAGINE', s)}
                      className="px-2 py-1 bg-zinc-900 border border-white/5 rounded-lg text-[8px] font-bold text-zinc-500 hover:text-white hover:border-white/20 transition-all uppercase"
                     >
                       {s}
                     </button>
                   ))}
                </div>
              </div>
            </div>
          )}

          {mode === 'ADJUST' && (
            <div className="space-y-6">
               {Object.entries(adjustments).map(([key, value]) => (
                <div key={key}>
                  <div className="flex justify-between text-[9px] mb-2 uppercase font-black text-zinc-600 tracking-widest">
                    <span>{key}</span>
                    <span className="text-[#00ff88]">{value}</span>
                  </div>
                  <input 
                    type="range" min={0} max={key === 'blur' ? 20 : 200}
                    value={value}
                    onChange={(e) => setAdjustments({...adjustments, [key]: Number(e.target.value)})}
                    className="w-full accent-[#00ff88] h-1 bg-zinc-800 rounded-lg cursor-pointer"
                  />
                </div>
              ))}
              <button 
                onClick={() => setAdjustments({brightness:100, contrast:100, saturation:100, blur:0, sepia:0, grayscale:0})}
                className="w-full py-3 bg-zinc-900 border border-white/5 text-zinc-500 text-[9px] font-black uppercase tracking-widest rounded-xl"
              >
                Resetar Filtros
              </button>
            </div>
          )}
        </div>
      </aside>

      {/* CANVAS AREA */}
      <main 
        className="flex-1 relative flex flex-col items-center justify-center p-12 overflow-hidden bg-[#050505]"
        onWheel={handleWheel}
      >
        <div className="absolute inset-0 grid-bg opacity-30 pointer-events-none" />
        
        {/* HUD VIEWPORT CONTROLS */}
        <div className="absolute top-8 left-1/2 -translate-x-1/2 flex items-center gap-6 glass px-6 py-2 rounded-full border border-white/5 z-20 shadow-2xl backdrop-blur-xl">
           <div className="flex items-center gap-1">
              <button onClick={() => changeZoom(-0.2)} className="p-2 text-zinc-500 hover:text-white transition-colors"><svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M20 12H4" /></svg></button>
              <span className="text-[10px] font-black text-zinc-400 w-12 text-center mono">{Math.round(viewport.scale * 100)}%</span>
              <button onClick={() => changeZoom(0.2)} className="p-2 text-zinc-500 hover:text-white transition-colors"><svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 4v16m8-8H4" /></svg></button>
           </div>
           <div className="w-[1px] h-4 bg-white/10" />
           <button onClick={resetViewport} className="text-[9px] font-black text-[#00ff88] hover:text-[#00dd77] uppercase tracking-widest mono">Reset View</button>
        </div>

        <div 
          className="relative w-full h-full flex items-center justify-center"
          onMouseDown={(e) => { 
            if(!image || loading) return; 
            setIsDragging(true); 
            setDragStart({x: e.clientX - viewport.x, y: e.clientY - viewport.y}); 
          }}
          onMouseMove={(e) => { 
            if(!isDragging) return; 
            setViewport(v => ({...v, x: e.clientX - dragStart.x, y: e.clientY - dragStart.y})); 
          }}
          onMouseUp={() => setIsDragging(false)}
          onMouseLeave={() => setIsDragging(false)}
        >
          {image ? (
            <div style={filterStyle} className="relative shadow-[0_50px_100px_-20px_rgba(0,0,0,0.8)] animate-in zoom-in-95 duration-500 select-none">
               <img src={image} className="max-h-[80vh] w-auto rounded-sm object-contain border border-white/5 pointer-events-none" alt="Edit" draggable={false} />
            </div>
          ) : (
            <div className="max-w-sm w-full animate-in zoom-in duration-700">
               <ImageUploader onImageSelected={updateImage} label="Inicie o Experimento Visual" />
            </div>
          )}

          {loading && (
            <div className="absolute inset-0 bg-black/80 backdrop-blur-xl z-50 flex flex-col items-center justify-center animate-in fade-in duration-300">
               <div className="relative mb-6">
                  <div className="w-16 h-16 border-4 border-[#00ff8811] border-t-[#00ff88] rounded-full animate-spin" />
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="w-2 h-2 bg-[#00ff88] rounded-full animate-ping" />
                  </div>
               </div>
               <h3 className="text-white font-black text-2xl tracking-tighter">{loadingMessage}</h3>
               <p className="text-[#00ff88] text-[9px] font-black uppercase tracking-[0.4em] mt-2 mono">LabCreatePlus Vision Engine</p>
            </div>
          )}
        </div>

        {/* BOTTOM EXPORT BAR */}
        {image && (
          <div className="absolute bottom-8 right-8 flex items-center gap-4 z-40">
             <button 
               onClick={() => setImage('')}
               className="px-6 py-4 bg-zinc-900 text-zinc-500 font-black rounded-2xl text-[10px] uppercase tracking-widest hover:text-white transition-all border border-white/5 mono"
             >
               Descartar
             </button>
             <button 
               onClick={() => { const a = document.createElement('a'); a.href = image; a.download = 'labcreate-master.png'; a.click(); }}
               className="px-10 py-4 bg-[#00ff88] text-black font-black rounded-2xl text-[10px] uppercase tracking-widest shadow-[0_10px_30px_rgba(0,255,136,0.2)] hover:bg-[#00dd77] transition-all active:scale-95 flex items-center gap-2"
             >
               <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>
               Baixar Master HQ
             </button>
          </div>
        )}
      </main>
    </div>
  );
};

export default ImageEditor;
