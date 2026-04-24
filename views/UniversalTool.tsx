
import React, { useState } from 'react';
import ImageUploader from '../components/ImageUploader';
import { GeminiService } from '../services/geminiService';

interface Props {
  mode: 'UPSCALE' | 'REMOVER' | 'COLORIZER' | 'EXPAND' | 'OBJECT_REMOVER';
}

const UniversalTool: React.FC<Props> = ({ mode }) => {
  const [image, setImage] = useState('');
  const [result, setResult] = useState('');
  const [loading, setLoading] = useState(false);
  const [expandDir, setExpandDir] = useState('sides');
  const [targetObject, setTargetObject] = useState('');

  const handleProcess = async () => {
    if (!image) return;
    setLoading(true);
    try {
      const gemini = new GeminiService();
      let res = '';
      if (mode === 'UPSCALE') res = await gemini.upscaleImage(image);
      else if (mode === 'REMOVER') res = await gemini.removeBackground(image);
      else if (mode === 'COLORIZER') res = await gemini.colorizeImage(image);
      else if (mode === 'EXPAND') res = await gemini.outpaintImage(image, expandDir);
      else if (mode === 'OBJECT_REMOVER') res = await gemini.editImage(image, `Remove the object: "${targetObject}" from the image and fill it with background.`);
      setResult(res);
    } catch (e) {
      alert("Erro ao processar imagem.");
    } finally {
      setLoading(false);
    }
  };

  const getTitle = () => {
    switch(mode) {
      case 'UPSCALE': return 'AI Image Upscaler';
      case 'REMOVER': return 'Background Remover';
      case 'COLORIZER': return 'AI Colorizer Pro';
      case 'EXPAND': return 'AI Image Expand';
      case 'OBJECT_REMOVER': return 'AI Object Eraser';
      default: return 'AI Visual Tool';
    }
  };

  return (
    <div className="max-w-7xl mx-auto py-12 px-6 space-y-12">
      <header className="flex flex-col md:flex-row justify-between items-end gap-6">
        <div className="space-y-2">
          <div className="flex items-center gap-3">
             <div className="w-10 h-10 rounded-xl flex items-center justify-center text-xl bg-zinc-900 border border-white/5">
                {mode === 'UPSCALE' ? '✨' : mode === 'REMOVER' ? '✂️' : mode === 'COLORIZER' ? '🎨' : mode === 'EXPAND' ? '🖼️' : '🧹'}
             </div>
             <h2 className="text-4xl font-black text-white tracking-tighter">{getTitle()}</h2>
          </div>
          <p className="text-zinc-500 text-sm max-w-xl">Tecnologia avançada do Gemini para transformações visuais precisas.</p>
        </div>
        {result && (
          <button 
            onClick={() => { const a = document.createElement('a'); a.href = result; a.download = 'lumina-pro.png'; a.click(); }}
            className="px-10 py-5 bg-white text-black font-black rounded-2xl text-xs uppercase tracking-widest shadow-2xl hover:bg-zinc-200 transition-all"
          >
            Baixar Resultado HQ
          </button>
        )}
      </header>

      <div className="grid lg:grid-cols-12 gap-10">
        <div className="lg:col-span-4 space-y-6">
          <div className="glass p-8 rounded-[40px] border-white/5 space-y-6">
            <ImageUploader onImageSelected={(img) => { setImage(img); setResult(''); }} currentImage={image} label="Upload de Imagem" />
            
            {mode === 'EXPAND' && (
              <div className="space-y-2">
                <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Direção da Expansão</label>
                <select value={expandDir} onChange={e => setExpandDir(e.target.value)} className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-3 text-xs text-white">
                   <option value="all sides">Todos os Lados</option>
                   <option value="top and bottom">Cima e Baixo</option>
                   <option value="left and right">Lados</option>
                </select>
              </div>
            )}

            {mode === 'OBJECT_REMOVER' && (
              <div className="space-y-2">
                <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">O que remover?</label>
                <input value={targetObject} onChange={e => setTargetObject(e.target.value)} placeholder="Ex: pessoa ao fundo, carro vermelho..." className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-4 text-xs text-white" />
              </div>
            )}

            <button onClick={handleProcess} disabled={loading || !image} className={`w-full py-5 rounded-2xl font-black text-xs uppercase tracking-widest transition-all shadow-xl flex items-center justify-center gap-3 ${loading ? 'bg-zinc-800 text-zinc-500' : 'bg-blue-600 text-white hover:bg-blue-500 shadow-blue-600/20'}`}>
              {loading ? <div className="w-5 h-5 border-2 border-white/20 border-t-white rounded-full animate-spin" /> : 'Processar Agora'}
            </button>
          </div>
        </div>

        <div className="lg:col-span-8 flex flex-col gap-6">
           <div className="flex-1 glass rounded-[48px] overflow-hidden min-h-[500px] relative bg-[#0D0D0D] border-white/5 flex items-center justify-center">
              {result ? <img src={result} className="max-w-full max-h-full object-contain rounded-2xl shadow-2xl animate-in zoom-in" alt="Result" /> : image ? <img src={image} className="max-w-full max-h-[60vh] object-contain rounded-2xl grayscale opacity-50" alt="Original" /> : <div className="text-zinc-800 flex flex-col items-center gap-6"><div className="w-24 h-24 border-2 border-dashed border-zinc-800 rounded-[48px] flex items-center justify-center text-3xl">🖼️</div><p className="text-[10px] font-black uppercase tracking-[0.4em]">Preview Digital</p></div>}
              {loading && <div className="absolute inset-0 bg-[#0D0D0D]/90 backdrop-blur-md z-40 flex flex-col items-center justify-center p-10 text-center space-y-6"><div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" /><h4 className="text-white font-black text-2xl tracking-tighter">Gemini Vision em Ação</h4></div>}
           </div>
        </div>
      </div>
    </div>
  );
};

export default UniversalTool;
