
import React, { useState, useRef } from 'react';
import { GeminiService, LiteraryAnalysis } from '../services/geminiService';

type Mode = 'revisor' | 'critico' | 'avaliador';

const LiteraryStudio: React.FC = () => {
  const [content, setContent] = useState('');
  const [mode, setMode] = useState<Mode>('revisor');
  const [analysis, setAnalysis] = useState<LiteraryAnalysis | null>(null);
  const [loading, setLoading] = useState(false);
  const [uploadedFile, setUploadedFile] = useState<{ name: string, data: string, mimeType: string } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onloadend = () => {
      setUploadedFile({
        name: file.name,
        data: reader.result as string,
        mimeType: file.type || 'application/pdf'
      });
    };
    reader.readAsDataURL(file);
  };

  const handleAnalyze = async () => {
    if (!content.trim() && !uploadedFile) {
      alert("Por favor, digite notas ou carregue um manuscrito.");
      return;
    }
    
    setLoading(true);
    setAnalysis(null);
    try {
      const gemini = new GeminiService();
      const result = await gemini.analyzeLiterature(
        content, 
        mode, 
        uploadedFile ? { data: uploadedFile.data, mimeType: uploadedFile.mimeType } : undefined
      );
      setAnalysis(result);
    } catch (e) {
      console.error(e);
      alert("Erro na análise literária. Verifique sua chave de API.");
    } finally {
      setLoading(false);
    }
  };

  const exportToTxt = () => {
    if (!analysis) return;
    
    const timestamp = new Date().toLocaleString();
    const separator = "=".repeat(60);
    
    let report = `RELATÓRIO EDITORIAL - LAB CREATE+\n`;
    report += `Data: ${timestamp}\n`;
    report += `Modo de Análise: ${mode.toUpperCase()}\n`;
    report += `Documento: ${uploadedFile?.name || 'Texto Direto'}\n`;
    report += `${separator}\n\n`;
    
    report += `[PONTOS FORTES]\n`;
    analysis.pontosFortes.forEach((item, i) => report += `${i+1}. ${item}\n`);
    report += `\n`;

    report += `[ÁREAS DE MELHORIA]\n`;
    analysis.areasMelhoria.forEach((item, i) => report += `${i+1}. ${item}\n`);
    report += `\n`;

    report += `[SUGESTÕES DE CORREÇÃO (DE -> PARA)]\n`;
    analysis.sugestoesEspecificas.forEach((item, i) => report += `${i+1}. ${item}\n`);
    report += `\n`;

    report += `[ANÁLISE DETALHADA]\n`;
    report += `${analysis.analiseDetalhada}\n\n`;

    report += `[DICAS E INSIGHTS]\n`;
    analysis.dicasContextuais.forEach((item, i) => report += `• ${item}\n`);
    report += `\n${separator}\nFim do Relatório Gerado por Lumina Engine v7.5`;

    const blob = new Blob([report], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `relatorio-editorial-${mode}-${new Date().getTime()}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const modes = [
    { id: 'revisor', label: 'Revisor Técnico', icon: '✍️', desc: 'Gramática e Fluidez' },
    { id: 'critico', label: 'Crítico Literário', icon: '🧐', desc: 'Narrativa e Personagens' },
    { id: 'avaliador', label: 'Avaliador de Obra', icon: '📈', desc: 'Mercado e Potencial' }
  ];

  return (
    <div className="max-w-7xl mx-auto py-16 px-6 h-full flex flex-col gap-10 overflow-y-auto scrollbar-hide">
      <header className="flex flex-col md:flex-row justify-between items-end gap-6 shrink-0">
        <div className="space-y-2">
          <h2 className="text-[10px] font-black text-[#00ff88] uppercase tracking-[0.4em] mb-2">Station Delta / Literary Lab</h2>
          <h1 className="text-4xl font-black text-white tracking-tighter">Estúdio Editorial AI</h1>
          <p className="text-zinc-500 text-xs mono">Análise profunda e diagnósticos de erros com sugestões estruturadas.</p>
        </div>
      </header>

      <div className="grid lg:grid-cols-12 gap-10 min-h-0">
        {/* Painel de Controle */}
        <aside className="lg:col-span-4 space-y-6 flex flex-col">
          <div className="glass p-6 rounded-[32px] border-[#00ff8811] space-y-4">
            <label className="text-[10px] font-black text-zinc-600 uppercase tracking-widest px-2">Slot de Manuscrito</label>
            {!uploadedFile ? (
              <div 
                onClick={() => fileInputRef.current?.click()}
                className="group border-2 border-dashed border-zinc-800 rounded-2xl p-8 text-center cursor-pointer hover:border-[#00ff8855] transition-all"
              >
                <div className="text-3xl mb-2 group-hover:scale-110 transition-transform">📄</div>
                <p className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Carregar PDF ou TXT</p>
                <input type="file" ref={fileInputRef} onChange={handleFileChange} accept=".pdf,.txt" className="hidden" />
              </div>
            ) : (
              <div className="bg-[#00ff8808] border border-[#00ff8833] rounded-2xl p-4 flex items-center justify-between animate-in zoom-in-95 duration-300">
                <div className="flex items-center gap-3">
                  <div className="text-xl">📄</div>
                  <div className="overflow-hidden">
                    <p className="text-[10px] font-black text-[#00ff88] uppercase truncate max-w-[150px]">{uploadedFile.name}</p>
                    <p className="text-[8px] text-zinc-600 mono">PRONTO PARA ANÁLISE</p>
                  </div>
                </div>
                <button onClick={() => setUploadedFile(null)} className="p-2 hover:bg-[#ff004411] text-zinc-600 hover:text-[#ff0044] rounded-lg transition-colors">
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                </button>
              </div>
            )}
          </div>

          <div className="glass p-6 rounded-[32px] space-y-4">
            <label className="text-[10px] font-black text-zinc-600 uppercase tracking-widest px-2">Modo de Operação</label>
            <div className="space-y-2">
              {modes.map(m => (
                <button
                  key={m.id}
                  onClick={() => setMode(m.id as Mode)}
                  className={`w-full p-4 rounded-2xl border text-left transition-all ${mode === m.id ? 'bg-[#00ff8811] border-[#00ff88] text-[#00ff88]' : 'bg-zinc-900 border-white/5 text-zinc-500 hover:border-white/10'}`}
                >
                  <div className="flex items-center gap-3">
                    <span className="text-xl">{m.icon}</span>
                    <div>
                      <div className="text-xs font-black uppercase tracking-tight">{m.label}</div>
                      <div className="text-[9px] opacity-60 mono">{m.desc}</div>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>

          <button
            onClick={handleAnalyze}
            disabled={loading || (!content.trim() && !uploadedFile)}
            className="w-full py-5 bg-[#00ff88] text-black font-black rounded-2xl text-[10px] uppercase tracking-widest hover:bg-[#00dd77] transition-all shadow-[0_0_30px_rgba(0,255,136,0.2)] disabled:opacity-20"
          >
            {loading ? 'Processando Redes Neurais...' : 'Executar Diagnóstico'}
          </button>

          {analysis && (
            <div className="glass p-6 rounded-[32px] border-blue-500/20 space-y-4 animate-in fade-in duration-700">
               <h4 className="text-[10px] font-black text-blue-400 uppercase tracking-widest flex items-center gap-2">
                 <span className="w-1.5 h-1.5 rounded-full bg-blue-400" /> Insights Rápidos ({mode})
               </h4>
               <ul className="space-y-3">
                 {analysis.dicasContextuais.slice(0, 4).map((dica, i) => (
                   <li key={i} className="text-[10px] text-zinc-400 flex gap-2 leading-relaxed">
                     <span className="text-blue-500 shrink-0">•</span>
                     {dica}
                   </li>
                 ))}
               </ul>
            </div>
          )}
        </aside>

        {/* Workspace e Resultados */}
        <main className="lg:col-span-8 space-y-8 min-h-0">
          <div className="glass rounded-[40px] flex flex-col h-[300px] overflow-hidden bg-[#0a0a0c]">
             <div className="flex border-b border-white/5 bg-zinc-950/50 px-8 py-4 justify-between items-center">
                <span className="text-[10px] font-black uppercase text-[#00ff88] tracking-widest">Sinopse / Notas do Autor / Trecho</span>
                <div className="w-2 h-2 rounded-full bg-[#00ff8822] animate-pulse" />
             </div>
             <textarea
               value={content}
               onChange={e => setContent(e.target.value)}
               placeholder="Digite aqui o texto para revisão rápida ou forneça orientações sobre o manuscrito carregado..."
               className="flex-1 bg-transparent p-8 text-zinc-300 text-base leading-relaxed outline-none resize-none font-serif scrollbar-hide"
             />
          </div>

          {analysis && (
            <div className="space-y-8 animate-in slide-in-from-bottom-6 duration-700">
              {/* Header de Ação de Resultados */}
              <div className="flex justify-between items-center px-4">
                 <h3 className="text-[10px] font-black text-zinc-500 uppercase tracking-widest">Diagnóstico Concluído</h3>
                 <div className="flex gap-4">
                    <button 
                      onClick={exportToTxt}
                      className="px-6 py-3 bg-white/5 border border-white/10 rounded-xl text-[10px] font-black text-white uppercase tracking-widest hover:bg-[#00ff88] hover:text-black transition-all flex items-center gap-2"
                    >
                      <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>
                      Exportar Relatório .txt
                    </button>
                    <button 
                      onClick={() => setAnalysis(null)}
                      className="px-6 py-3 bg-zinc-900 border border-white/5 rounded-xl text-[10px] font-black text-zinc-500 uppercase tracking-widest hover:text-white transition-all"
                    >
                      Nova Análise
                    </button>
                 </div>
              </div>

              {/* Cards de Resumo Estruturado */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                 <div className="glass p-6 rounded-[32px] border-[#00ff8822] bg-[#00ff8805] space-y-4">
                    <h4 className="text-[10px] font-black text-[#00ff88] uppercase tracking-widest flex items-center gap-2">
                       <span className="w-2 h-2 rounded-full bg-[#00ff88]" /> Virtudes do Texto
                    </h4>
                    <ul className="space-y-3">
                      {analysis.pontosFortes.map((item, i) => (
                        <li key={i} className="text-[11px] text-zinc-300 leading-tight flex gap-3"><span className="text-[#00ff88]">✔</span>{item}</li>
                      ))}
                    </ul>
                 </div>
                 <div className="glass p-6 rounded-[32px] border-amber-500/20 bg-amber-500/05 space-y-4">
                    <h4 className="text-[10px] font-black text-amber-500 uppercase tracking-widest flex items-center gap-2">
                       <span className="w-2 h-2 rounded-full bg-amber-500" /> Alertas & Fragilidades
                    </h4>
                    <ul className="space-y-3">
                      {analysis.areasMelhoria.map((item, i) => (
                        <li key={i} className="text-[11px] text-zinc-300 leading-tight flex gap-3"><span className="text-amber-500">⚠</span>{item}</li>
                      ))}
                    </ul>
                 </div>
              </div>

              {/* Seção Estruturada de Erros -> Correções */}
              <div className="glass rounded-[40px] p-10 bg-zinc-950 border-white/5 space-y-6">
                 <h4 className="text-[10px] font-black text-blue-400 uppercase tracking-widest flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-blue-400" /> Sugestões Técnicas (De/Para)
                 </h4>
                 <div className="grid grid-cols-1 gap-4">
                   {analysis.sugestoesEspecificas.map((item, i) => {
                     const [dePara, motivo] = item.split('|');
                     const [de, para] = dePara.split('->');
                     return (
                       <div key={i} className="p-6 bg-white/[0.02] border border-white/5 rounded-2xl space-y-3">
                          <div className="flex flex-col md:flex-row gap-4">
                             <div className="flex-1 bg-amber-500/10 p-3 rounded-xl border border-amber-500/20">
                                <span className="text-[8px] font-black text-amber-500 uppercase mb-1 block">Contexto Original</span>
                                <p className="text-[11px] text-zinc-400 italic">"{de?.replace('DE:', '').trim()}"</p>
                             </div>
                             <div className="flex-1 bg-blue-500/10 p-3 rounded-xl border border-blue-500/20">
                                <span className="text-[8px] font-black text-blue-500 uppercase mb-1 block">Correção Proposta</span>
                                <p className="text-[11px] text-white font-medium">"{para?.replace('PARA:', '').trim()}"</p>
                             </div>
                          </div>
                          {motivo && (
                            <div className="text-[9px] text-zinc-600 mono pt-1 border-t border-white/5">
                              <span className="font-bold text-zinc-500">OBSERVAÇÃO:</span> {motivo.replace('MOTIVO:', '').trim()}
                            </div>
                          )}
                       </div>
                     );
                   })}
                 </div>
              </div>

              {/* Bloco de Análise Detalhada */}
              <div className="glass rounded-[40px] p-10 bg-zinc-950 border-white/5">
                 <div className="flex justify-between items-center mb-8 pb-4 border-b border-white/5">
                    <h3 className="text-[10px] font-black text-[#00ff88] uppercase tracking-[0.3em]">Relatório Editorial Completo</h3>
                 </div>
                 <div className="prose prose-invert prose-sm max-w-none text-zinc-400 space-y-6 text-sm leading-relaxed font-serif">
                    {analysis.analiseDetalhada.split('\n').map((line, i) => {
                      if (!line.trim()) return null;
                      return (
                        <p key={i} className={line.startsWith('###') ? 'text-white font-black text-lg pt-4' : line.startsWith('**') ? 'text-zinc-200 font-bold' : ''}>
                          {line.replace(/###|\*\*/g, '')}
                        </p>
                      );
                    })}
                 </div>
              </div>
            </div>
          )}

          {loading && (
            <div className="glass rounded-[40px] h-[400px] flex flex-col items-center justify-center space-y-8 animate-in fade-in duration-300 relative overflow-hidden">
               <div className="absolute inset-0 bg-black/60 backdrop-blur-md z-10" />
               <div className="relative z-20 flex flex-col items-center">
                 <div className="w-20 h-20 border-4 border-[#00ff8811] border-t-[#00ff88] rounded-full animate-spin mb-6" />
                 <h2 className="text-3xl font-black text-white tracking-tighter">Gemini Intelligence</h2>
                 <p className="mono text-[#00ff88] text-[9px] uppercase tracking-[0.4em] mt-2 animate-pulse">Decompondo sintaxe e narrativa...</p>
               </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

export default LiteraryStudio;
