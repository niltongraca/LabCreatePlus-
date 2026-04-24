
import React, { useState } from 'react';
import { GeminiService } from '../services/geminiService';

const VideoGenerator: React.FC = () => {
  const [prompt, setPrompt] = useState('');
  const [loading, setLoading] = useState(false);
  const [videoUrl, setVideoUrl] = useState('');
  const [status, setStatus] = useState('');

  const handleGenerate = async () => {
    if (!prompt) return;
    setLoading(true);
    setStatus('Iniciando renderização...');
    try {
      const gemini = new GeminiService();
      const url = await gemini.generatePromoVideo(prompt);
      setVideoUrl(url);
    } catch (e) {
      alert("Erro ao gerar vídeo. Certifique-se de ter uma chave de API válida.");
    } finally {
      setLoading(false);
      setStatus('');
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-10 space-y-12">
      <header className="text-center">
        <h2 className="text-4xl font-black text-white mb-4">Promo Video AI</h2>
        <p className="text-zinc-500">Transforme suas ideias em vídeos cinemáticos de 5 segundos.</p>
      </header>

      <div className="glass p-8 rounded-[40px] space-y-6">
        <textarea 
          value={prompt}
          onChange={e => setPrompt(e.target.value)}
          placeholder="Descreva a cena para o vídeo... (ex: Uma câmera deslizando sobre uma mesa de café futurista com hologramas)"
          className="w-full bg-zinc-950 border border-zinc-800 rounded-3xl p-6 text-lg outline-none focus:border-fuchsia-500 transition-all h-40 resize-none"
        />

        <button 
          onClick={handleGenerate}
          disabled={loading || !prompt}
          className="w-full py-6 bg-gradient-to-r from-fuchsia-600 to-violet-600 hover:from-fuchsia-500 hover:to-violet-500 rounded-3xl font-black text-xl shadow-2xl shadow-fuchsia-500/20 disabled:opacity-30 transition-all"
        >
          {loading ? "Processando no Veo..." : "Criar Vídeo Mágico"}
        </button>

        {status && <p className="text-center text-[10px] uppercase font-bold text-fuchsia-400 tracking-widest animate-pulse">{status}</p>}
      </div>

      <div className="aspect-video glass rounded-[40px] overflow-hidden bg-black flex items-center justify-center relative">
        {videoUrl ? (
          <video src={videoUrl} controls autoPlay loop className="w-full h-full object-cover" />
        ) : (
          <div className="text-zinc-800 flex flex-col items-center gap-4">
             <svg className="w-20 h-20 opacity-20" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" /></svg>
             <p className="text-xs font-bold uppercase tracking-[0.3em]">Cinematic Preview</p>
          </div>
        )}
        {loading && (
          <div className="absolute inset-0 bg-black/80 flex flex-col items-center justify-center gap-6 p-10 text-center">
            <div className="w-16 h-16 border-4 border-fuchsia-500 border-t-transparent rounded-full animate-spin" />
            <div className="space-y-2">
              <p className="text-white font-bold">Gerando vídeo de alta fidelidade</p>
              <p className="text-zinc-500 text-xs">Isso pode levar de 1 a 3 minutos dependendo da complexidade.</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default VideoGenerator;
