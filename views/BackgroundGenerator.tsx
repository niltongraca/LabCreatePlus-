
import React, { useState } from 'react';
import { GeminiService } from '../services/geminiService';

const BackgroundGenerator: React.FC = () => {
  const [prompt, setPrompt] = useState('');
  const [style, setStyle] = useState('Estúdio Minimalista');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState('');

  const styles = [
    "Estúdio Minimalista", "Natureza Orgânica", "Cyberpunk Neon", "Luxo Moderno", 
    "Abstrato Geométrico", "Vintage Paper", "Industrial Loft", "Underwater"
  ];

  const handleGenerate = async () => {
    if (!prompt) return;
    setLoading(true);
    try {
      const gemini = new GeminiService();
      const img = await gemini.generateBackground(prompt, style);
      setResult(img);
    } catch (e) {
      alert("Erro ao gerar background");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto p-10 space-y-10">
      <header className="text-center space-y-4">
        <h2 className="text-4xl font-black text-white">Background Studio</h2>
        <p className="text-zinc-500">Crie cenários perfeitos para seus produtos ou artes.</p>
      </header>

      <div className="grid lg:grid-cols-2 gap-10">
        <div className="glass p-8 rounded-[32px] space-y-6 h-fit">
          <div className="space-y-2">
            <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Estilo do Ambiente</label>
            <div className="grid grid-cols-2 gap-2">
              {styles.map(s => (
                <button 
                  key={s} 
                  onClick={() => setStyle(s)}
                  className={`py-3 px-4 rounded-xl text-xs transition-all border ${style === s ? 'bg-violet-600 border-violet-500 text-white' : 'bg-zinc-900 border-zinc-800 text-zinc-400 hover:border-zinc-700'}`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Descrição do Cenário</label>
            <textarea 
              value={prompt}
              onChange={e => setPrompt(e.target.value)}
              placeholder="Ex: Uma mesa de mármore com luz suave vindo da lateral e algumas folhas secas..."
              className="w-full bg-zinc-900 border border-zinc-800 rounded-2xl p-5 text-sm outline-none focus:border-violet-500 h-32 resize-none"
            />
          </div>

          <button 
            onClick={handleGenerate}
            disabled={loading || !prompt}
            className="w-full py-5 bg-violet-600 hover:bg-violet-500 rounded-2xl font-bold transition-all disabled:opacity-50"
          >
            {loading ? "Criando Magia..." : "Gerar Background"}
          </button>
        </div>

        <div className="glass rounded-[32px] overflow-hidden min-h-[400px] flex items-center justify-center relative bg-black">
          {result ? (
            <img src={result} className="w-full h-full object-cover animate-in fade-in duration-700" alt="Result" />
          ) : (
            <div className="text-zinc-800 flex flex-col items-center gap-4">
              <svg className="w-16 h-16 opacity-20" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
              <span className="text-xs uppercase font-bold tracking-[0.2em]">Preview Studio</span>
            </div>
          )}
          {loading && (
            <div className="absolute inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center">
              <div className="w-10 h-10 border-4 border-violet-500 border-t-transparent rounded-full animate-spin" />
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default BackgroundGenerator;
