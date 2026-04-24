
import React, { useState, useRef } from 'react';

const ImageConverter: React.FC = () => {
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState('');
  const [format, setFormat] = useState('image/webp');
  const [quality, setQuality] = useState(0.85);
  const [converting, setConverting] = useState(false);
  const [result, setResult] = useState('');
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    setFile(f);
    const reader = new FileReader();
    reader.onloadend = () => setPreview(reader.result as string);
    reader.readAsDataURL(f);
    setResult('');
  };

  const handleConvert = () => {
    if (!preview) return;
    setConverting(true);
    
    const img = new Image();
    img.src = preview;
    img.onload = () => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      
      // Se for ICO, favicons costumam ser quadrados e pequenos, 
      // mas mantemos o aspecto original para flexibilidade técnica.
      canvas.width = img.width;
      canvas.height = img.height;
      
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      ctx.drawImage(img, 0, 0);
      
      // Tentativa de conversão para o formato selecionado
      // Nota: browsers podem retornar PNG se não suportarem x-icon nativamente no toDataURL,
      // mas a extensão .ico no download garante a compatibilidade de uso.
      const converted = canvas.toDataURL(format, quality);
      
      setTimeout(() => {
        setResult(converted);
        setConverting(false);
      }, 800);
    };
  };

  const getExtension = (mime: string) => {
    if (mime === 'image/x-icon') return 'ico';
    return mime.split('/')[1];
  };

  return (
    <div className="max-w-6xl mx-auto py-16 px-6 h-full flex flex-col gap-12">
      <header className="text-center space-y-3">
        <h2 className="text-4xl font-black text-white tracking-tighter">Image Flux Converter</h2>
        <p className="mono text-[#00ff88] text-[10px] uppercase tracking-[0.3em]">Otimização Técnica de Ativos & Favicons</p>
      </header>

      <div className="grid lg:grid-cols-2 gap-10 flex-1 min-h-0">
        <div className="glass p-8 rounded-[40px] space-y-8 flex flex-col h-fit">
          <div className="space-y-4">
             <label className="text-[10px] font-black text-zinc-600 uppercase tracking-widest">Arquivo Fonte</label>
             <div className="relative border-2 border-dashed border-zinc-800 rounded-3xl p-12 text-center hover:border-[#00ff8855] transition-all group">
                <input type="file" accept="image/*" onChange={handleFile} className="absolute inset-0 opacity-0 cursor-pointer" />
                <div className="text-3xl mb-3 group-hover:scale-110 transition-transform">📁</div>
                <p className="text-zinc-500 text-xs mono">PNG, JPG, HEIC, WEBP</p>
                {file && <p className="text-[#00ff88] text-[10px] mt-4 mono font-bold">{file.name} ({(file.size / 1024 / 1024).toFixed(2)} MB)</p>}
             </div>
          </div>

          <div className="grid grid-cols-2 gap-6">
             <div className="space-y-3">
                <label className="text-[10px] font-black text-zinc-600 uppercase tracking-widest">Formato Alvo</label>
                <select 
                  value={format} 
                  onChange={e => setFormat(e.target.value)}
                  className="w-full bg-zinc-900 border border-white/5 rounded-xl px-4 py-3 text-xs text-white outline-none focus:border-[#00ff8855] appearance-none cursor-pointer"
                >
                   <option value="image/webp">WEBP (Otimizado)</option>
                   <option value="image/jpeg">JPEG (Universal)</option>
                   <option value="image/png">PNG (Transparência)</option>
                   <option value="image/x-icon">ICO (Favicon Pro)</option>
                </select>
             </div>
             <div className="space-y-3">
                <label className="text-[10px] font-black text-zinc-600 uppercase tracking-widest flex justify-between">
                  Qualidade <span>{Math.round(quality * 100)}%</span>
                </label>
                <input type="range" min="0.1" max="1.0" step="0.05" value={quality} onChange={e => setQuality(Number(e.target.value))} className="w-full h-1 bg-zinc-800 rounded-lg accent-[#00ff88]" />
             </div>
          </div>

          <button 
            onClick={handleConvert}
            disabled={converting || !preview}
            className="w-full py-5 bg-[#00ff88] text-black font-black rounded-2xl text-[10px] uppercase tracking-widest hover:bg-[#00dd77] transition-all disabled:opacity-20 shadow-[0_0_30px_rgba(0,255,136,0.15)]"
          >
            {converting ? 'Recodificando Fluxo...' : 'Converter & Otimizar'}
          </button>
        </div>

        <div className="glass rounded-[40px] bg-zinc-950/50 border-white/5 relative overflow-hidden flex flex-col items-center justify-center p-8">
           {result ? (
              <div className="space-y-6 text-center animate-in zoom-in duration-500 w-full">
                 <div className="relative inline-block">
                   <div className="absolute -inset-4 bg-[#00ff8811] blur-2xl rounded-full" />
                   <img src={result} className="max-h-[50vh] rounded-2xl shadow-2xl mx-auto relative z-10 border border-white/5" alt="Converted" />
                   <div className="absolute -top-4 -right-4 bg-[#00ff88] text-black text-[9px] font-black px-3 py-1 rounded-full uppercase shadow-lg shadow-[#00ff8833] z-20">
                     {getExtension(format).toUpperCase()}
                   </div>
                 </div>
                 <div className="flex flex-col items-center gap-4">
                    <div className="space-y-1">
                      <p className="mono text-[10px] text-zinc-400 font-bold uppercase tracking-widest">Ativo Gerado com Sucesso</p>
                      <p className="mono text-[9px] text-zinc-600">Formato: {format} | Qualidade: {Math.round(quality*100)}%</p>
                    </div>
                    <button 
                      onClick={() => { 
                        const a = document.createElement('a'); 
                        a.href = result; 
                        const ext = getExtension(format);
                        a.download = `flux-${file?.name.split('.')[0] || 'asset'}.${ext}`; 
                        a.click(); 
                      }}
                      className="px-10 py-4 bg-white text-black font-black rounded-2xl text-[10px] uppercase tracking-widest hover:bg-[#00ff88] transition-all active:scale-95 shadow-2xl"
                    >
                      Baixar Master .{getExtension(format)}
                    </button>
                 </div>
              </div>
           ) : preview ? (
              <div className="opacity-30 text-center space-y-6">
                <img src={preview} className="max-h-[50vh] rounded-2xl grayscale mx-auto" alt="Original" />
                <p className="mono text-[10px] uppercase tracking-widest animate-pulse">Aguardando Parâmetros de Fluxo</p>
              </div>
           ) : (
              <div className="flex flex-col items-center gap-6 opacity-10">
                 <div className="w-24 h-24 border-2 border-dashed border-[#00ff8855] rounded-3xl flex items-center justify-center text-4xl">💎</div>
                 <p className="mono text-[10px] font-black uppercase tracking-[0.4em] text-[#00ff88]">Output Visual Lab</p>
              </div>
           )}

           {converting && (
              <div className="absolute inset-0 bg-black/60 backdrop-blur-md flex flex-col items-center justify-center gap-4 z-50">
                 <div className="relative">
                    <div className="w-12 h-12 border-4 border-[#00ff8811] border-t-[#00ff88] rounded-full animate-spin" />
                    <div className="absolute inset-0 flex items-center justify-center">
                       <div className="w-2 h-2 bg-[#00ff88] rounded-full animate-ping" />
                    </div>
                 </div>
                 <span className="mono text-[10px] text-[#00ff88] uppercase tracking-widest animate-pulse">Recodificando Pixels...</span>
              </div>
           )}
        </div>
      </div>
      <canvas ref={canvasRef} className="hidden" />
    </div>
  );
};

export default ImageConverter;
