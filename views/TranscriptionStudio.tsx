
import React, { useState } from 'react';
import { GeminiService } from '../services/geminiService';

const TranscriptionStudio: React.FC = () => {
  const [audioBase64, setAudioBase64] = useState('');
  const [transcription, setTranscription] = useState('');
  const [loading, setLoading] = useState(false);

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => setAudioBase64(reader.result as string);
    reader.readAsDataURL(file);
  };

  const handleTranscribe = async () => {
    if (!audioBase64) return;
    setLoading(true);
    try {
      const gemini = new GeminiService();
      const text = await gemini.audioToText(audioBase64);
      setTranscription(text);
    } catch (e) {
      alert("Erro na transcrição");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto py-16 px-6 space-y-12 h-full flex flex-col">
      <header className="text-center space-y-2">
        <h2 className="text-4xl font-black text-white tracking-tighter">Audio-to-Text Studio</h2>
        <p className="text-zinc-500">Transcrição profissional via Gemini Native Audio.</p>
      </header>

      <div className="grid md:grid-cols-2 gap-10 flex-1">
        <div className="glass p-8 rounded-[40px] space-y-6 h-fit">
          <div className="space-y-4">
             <label className="text-[10px] font-black text-zinc-600 uppercase tracking-widest">Upload de Áudio (MP3/WAV)</label>
             <div className="relative border-2 border-dashed border-zinc-800 rounded-3xl p-10 text-center hover:border-blue-500 transition-all">
                <input type="file" accept="audio/*" onChange={handleFile} className="absolute inset-0 opacity-0 cursor-pointer" />
                <div className="text-blue-500 text-3xl mb-3">🎙️</div>
                <p className="text-zinc-500 text-xs">Arraste seu arquivo aqui</p>
             </div>
             {audioBase64 && <audio src={audioBase64} controls className="w-full filter invert" />}
          </div>
          <button onClick={handleTranscribe} disabled={loading || !audioBase64} className="w-full py-5 bg-blue-600 text-white font-black rounded-2xl shadow-xl hover:bg-blue-500 disabled:opacity-20 transition-all">
            {loading ? "Processando Áudio..." : "Transcrever Agora"}
          </button>
        </div>

        <div className="glass p-8 rounded-[40px] bg-zinc-950/50 border-zinc-800 relative overflow-hidden flex flex-col">
          <h3 className="text-[10px] font-black text-zinc-500 uppercase tracking-widest mb-4">Resultado da Transcrição</h3>
          <div className="flex-1 overflow-y-auto text-sm text-zinc-300 leading-relaxed whitespace-pre-wrap scrollbar-hide">
            {transcription || (loading ? "A IA está ouvindo e escrevendo..." : "Aguardando processamento...")}
          </div>
          {transcription && (
            <button onClick={() => navigator.clipboard.writeText(transcription)} className="mt-4 text-[10px] font-black text-blue-500 uppercase tracking-widest hover:underline self-end">Copiar Texto</button>
          )}
          {loading && <div className="absolute inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center"><div className="w-10 h-10 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" /></div>}
        </div>
      </div>
    </div>
  );
};

export default TranscriptionStudio;
