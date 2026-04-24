
import React, { useState } from 'react';
import { GeminiService } from '../services/geminiService';

const CreativeWriter: React.FC = () => {
  const [context, setContext] = useState('');
  const [result, setResult] = useState('');
  const [loading, setLoading] = useState(false);

  const handleWrite = async () => {
    if (!context) return;
    setLoading(true);
    try {
      const gemini = new GeminiService();
      const copy = await gemini.generateMarketingCopy(context);
      setResult(copy);
    } catch (e) {
      alert("Erro ao gerar cópia.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto py-16 px-6 space-y-12">
      <header className="text-center space-y-2">
        <h2 className="text-4xl font-black text-white tracking-tighter leading-none">AI Creative Writer</h2>
        <p className="text-zinc-500 text-sm uppercase font-bold tracking-widest">Copys de Elite para sua Marca</p>
      </header>

      <div className="glass p-8 rounded-[40px] space-y-6">
        <div className="space-y-2">
           <label className="text-[10px] font-black text-zinc-600 uppercase tracking-widest">Breve Contexto da Marca/Produto</label>
           <textarea value={context} onChange={e => setContext(e.target.value)} placeholder="Ex: Um novo café artesanal com grãos da Etiópia, focado em sustentabilidade e sabor frutado..." className="w-full bg-zinc-900 border border-zinc-800 rounded-3xl p-6 text-white outline-none focus:border-violet-500 h-40 resize-none" />
        </div>
        <button onClick={handleWrite} disabled={loading || !context} className="w-full py-5 bg-violet-600 hover:bg-violet-500 text-white font-black rounded-2xl shadow-xl transition-all">
          {loading ? "Escrevendo..." : "Gerar Conteúdo de Marketing"}
        </button>
      </div>

      {result && (
        <div className="glass p-8 rounded-[40px] bg-zinc-950/50 border-white/5 animate-in slide-in-from-bottom-4">
           <div className="prose prose-invert prose-sm max-w-none text-zinc-400 space-y-4">
              {result.split('\n').map((line, i) => <p key={i}>{line}</p>)}
           </div>
        </div>
      )}
    </div>
  );
};

export default CreativeWriter;
