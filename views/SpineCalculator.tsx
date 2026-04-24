
import React, { useState, useMemo } from 'react';

interface PaperType {
  id: string;
  name: string;
  thickness: number; // thickness in mm per sheet (leaf)
  description: string;
}

const PAPER_TYPES: PaperType[] = [
  { id: 'offset75', name: 'Offset 75g', thickness: 0.100, description: 'Papel comum para livros de texto (branco).' },
  { id: 'offset90', name: 'Offset 90g', thickness: 0.115, description: 'Papel mais encorpado para maior opacidade.' },
  { id: 'polen80', name: 'Pólen Soft 80g', thickness: 0.135, description: 'Papel amarelado, confortável para leitura prolongada.' },
  { id: 'couche115', name: 'Couché 115g', thickness: 0.095, description: 'Papel liso e brilhante, ideal para fotos e cores.' },
  { id: 'couche150', name: 'Couché 150g', thickness: 0.125, description: 'Papel pesado para livros de arte ou catálogos.' }
];

const SpineCalculator: React.FC = () => {
  const [pages, setPages] = useState<number>(200);
  const [paperId, setPaperId] = useState<string>(PAPER_TYPES[0].id);

  const currentPaper = useMemo(() => 
    PAPER_TYPES.find(p => p.id === paperId) || PAPER_TYPES[0]
  , [paperId]);

  const spineWidth = useMemo(() => {
    // Basic formula: (number of pages / 2) * thickness of one leaf
    // We add a tiny 0.5mm margin for the cover thickness itself
    return ((pages / 2) * currentPaper.thickness) + 0.5;
  }, [pages, currentPaper]);

  return (
    <div className="flex flex-col lg:flex-row h-full bg-[#080808] overflow-hidden">
      {/* PAINEL DE CONTROLES */}
      <aside className="w-full lg:w-96 border-r border-white/5 bg-black/40 backdrop-blur-3xl z-30 p-8 space-y-8 overflow-y-auto">
        <header>
          <h2 className="text-[10px] font-black text-amber-500 uppercase tracking-[0.3em] mb-1">Tools / Technical</h2>
          <h1 className="text-3xl font-black text-white tracking-tighter">Cálculo de Lombada</h1>
          <p className="text-zinc-500 text-xs mt-2">Calcule a espessura exata necessária para a arte da sua capa.</p>
        </header>

        <div className="space-y-6">
          {/* INPUT PAGINAS */}
          <div className="space-y-3">
            <label className="text-[10px] font-black text-zinc-500 uppercase tracking-widest flex justify-between">
              Número de Páginas
              <span className="text-amber-500">{pages}</span>
            </label>
            <input 
              type="number"
              value={pages}
              onChange={(e) => setPages(Math.max(2, parseInt(e.target.value) || 0))}
              className="w-full bg-zinc-900 border border-white/5 rounded-2xl px-6 py-4 text-white outline-none focus:border-amber-500/50 transition-all"
            />
            <input 
              type="range"
              min="2"
              max="1000"
              step="2"
              value={pages}
              onChange={(e) => setPages(parseInt(e.target.value))}
              className="w-full accent-amber-500 h-1 bg-zinc-800 rounded-lg cursor-pointer mt-4"
            />
          </div>

          {/* SELEÇÃO DE PAPEL */}
          <div className="space-y-3">
            <label className="text-[10px] font-black text-zinc-500 uppercase tracking-widest">Tipo de Papel</label>
            <div className="grid grid-cols-1 gap-2">
              {PAPER_TYPES.map(p => (
                <button
                  key={p.id}
                  onClick={() => setPaperId(p.id)}
                  className={`flex flex-col p-4 rounded-2xl border transition-all text-left ${paperId === p.id ? 'bg-amber-600/10 border-amber-500 text-white' : 'bg-zinc-900 border-white/5 text-zinc-500 hover:border-white/20'}`}
                >
                  <span className="text-xs font-bold">{p.name}</span>
                  <span className="text-[9px] opacity-60 mt-1">{p.description}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="p-6 bg-zinc-900/50 rounded-3xl border border-white/5 space-y-4">
           <h3 className="text-[10px] font-black text-zinc-400 uppercase tracking-widest">Informação Técnica</h3>
           <p className="text-[10px] text-zinc-500 leading-relaxed italic">
             A espessura de uma folha de {currentPaper.name} é de aproximadamente {currentPaper.thickness}mm. Lembre-se que o cálculo final pode variar levemente dependendo da pressão da encadernação da gráfica.
           </p>
        </div>
      </aside>

      {/* VISUALIZAÇÃO 3D / RESULTADO */}
      <main className="flex-1 relative flex flex-col items-center justify-center p-12 bg-[radial-gradient(circle_at_center,rgba(245,158,11,0.03)_0%,transparent_100%)]">
        <div className="text-center space-y-4 mb-20 animate-in fade-in slide-in-from-top-4 duration-700">
           <span className="text-[10px] font-black text-zinc-500 uppercase tracking-[0.5em]">Medida da Lombada</span>
           <div className="flex items-baseline gap-2 justify-center">
              <span className="text-9xl font-black text-white tracking-tighter">{spineWidth.toFixed(2)}</span>
              <span className="text-4xl font-bold text-amber-500">mm</span>
           </div>
           <p className="text-zinc-600 text-xs">Considerando {pages} páginas em {currentPaper.name}</p>
        </div>

        {/* SIMULADOR VISUAL DO LIVRO */}
        <div className="perspective-1000 transform-style-3d relative w-full flex justify-center h-64">
           <div 
             className="relative transition-all duration-500 ease-out"
             style={{ 
               transform: 'rotateY(-20deg) rotateX(10deg)',
               width: '200px'
             }}
           >
              {/* Capa Frontal */}
              <div className="absolute inset-0 bg-zinc-900 rounded-sm shadow-2xl border border-white/10 flex items-center justify-center">
                 <div className="w-12 h-1 bg-amber-500/20 rounded-full" />
              </div>
              
              {/* Miolo (A "Lombada") */}
              <div 
                className="absolute top-0 bottom-0 -left-1 bg-zinc-100 transition-all duration-500 origin-right"
                style={{ 
                  width: `${spineWidth * 4}px`, // Escalado para visibilidade
                  transform: 'rotateY(-90deg) translateX(-50%)',
                  backgroundImage: 'linear-gradient(to right, #ddd 1px, transparent 1px)',
                  backgroundSize: '3px 100%'
                }}
              />

              {/* Capa Traseira */}
              <div 
                className="absolute inset-0 bg-zinc-900 rounded-sm shadow-inner border border-white/5"
                style={{ transform: `translateZ(-${spineWidth * 4}px)` }}
              />
           </div>
        </div>

        {/* TOOLTIP DE AJUDA */}
        <div className="absolute bottom-12 flex gap-4">
           <div className="glass px-6 py-4 rounded-3xl border border-white/5 flex items-center gap-4">
              <div className="w-10 h-10 bg-amber-500/10 rounded-full flex items-center justify-center text-amber-500">
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
              </div>
              <div className="text-left">
                 <p className="text-[10px] font-black text-white uppercase tracking-widest">Dica de Designer</p>
                 <p className="text-[10px] text-zinc-500">Adicione sempre 3mm de sangria em cada lado da sua arte final.</p>
              </div>
           </div>
        </div>
      </main>
    </div>
  );
};

export default SpineCalculator;
