
import React, { useState } from 'react';
import ImageUploader from '../components/ImageUploader';
import { GeminiService } from '../services/geminiService';

const ImageAnalyzer: React.FC = () => {
  const [image, setImage] = useState('');
  const [analysis, setAnalysis] = useState('');
  const [loading, setLoading] = useState(false);

  const handleAnalyze = async () => {
    if (!image) return;
    setLoading(true);
    try {
      const gemini = new GeminiService();
      const res = await gemini.analyzeDesign(image);
      setAnalysis(res);
    } catch (error) {
      console.error(error);
      alert('Erro ao analisar imagem.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto py-6 md:py-12 px-4 md:px-6 grid lg:grid-cols-2 gap-8 md:gap-12 pb-20 lg:pb-12">
      <div className="space-y-6">
        <div>
          <h2 className="text-2xl md:text-3xl font-bold mb-2">Crítica de Design</h2>
          <p className="text-zinc-500 text-sm md:text-base">Envie um rascunho e deixe que o Gemini 3 Flash analise e dê feedbacks construtivos.</p>
        </div>

        <div className="glass p-4 md:p-6 rounded-3xl">
          <ImageUploader onImageSelected={setImage} currentImage={image} label="Upload do Design" />
          <button
            onClick={handleAnalyze}
            disabled={loading || !image}
            className="w-full mt-6 py-4 bg-emerald-600 hover:bg-emerald-500 disabled:bg-zinc-800 transition-all rounded-xl font-bold flex items-center justify-center gap-3 shadow-lg shadow-emerald-500/10"
          >
            {loading ? (
              <>
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                <span className="text-sm">Analisando...</span>
              </>
            ) : (
              <span className="text-sm">Iniciar Análise</span>
            )}
          </button>
        </div>
      </div>

      <div className="glass rounded-3xl p-6 md:p-8 overflow-y-auto max-h-[500px] lg:max-h-[700px] relative shadow-2xl">
        {loading && (
          <div className="absolute inset-0 bg-zinc-950/80 backdrop-blur-md flex items-center justify-center z-10 p-8 text-center">
             <div className="space-y-4">
                <div className="w-12 h-12 bg-emerald-500/20 rounded-full flex items-center justify-center mx-auto animate-pulse">
                   <div className="w-2 h-2 bg-emerald-500 rounded-full animate-ping" />
                </div>
                <p className="text-emerald-400 font-medium text-sm tracking-widest uppercase">Analisando...</p>
             </div>
          </div>
        )}

        <h3 className="text-lg md:text-xl font-bold mb-6 border-b border-zinc-800 pb-4">Feedback da IA (Flash)</h3>
        {analysis ? (
          <div className="prose prose-invert prose-sm max-w-none text-zinc-300 space-y-4">
            {analysis.split('\n').map((line, i) => (
              <p key={i} className="leading-relaxed">{line}</p>
            ))}
          </div>
        ) : (
          <div className="h-full flex flex-col items-center justify-center text-center text-zinc-600 py-20">
            <svg className="w-12 h-12 mb-4 opacity-10" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
            <p className="text-xs uppercase font-bold tracking-widest">Aguardando rascunho</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default ImageAnalyzer;
