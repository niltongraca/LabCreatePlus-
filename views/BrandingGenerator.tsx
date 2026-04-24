
import React, { useState, useMemo } from 'react';
import ImageUploader from '../components/ImageUploader';
import { GeminiService, BrandMetadata } from '../services/geminiService';
import JSZip from "jszip";
import saveAs from "file-saver";

const BrandingGenerator: React.FC = () => {
  const [logo, setLogo] = useState('');
  const [industry, setIndustry] = useState('Tecnologia & Software');
  const [loading, setLoading] = useState(false);
  const [mockups, setMockups] = useState<{type: string, url: string}[]>([]);
  const [metadata, setMetadata] = useState<BrandMetadata | null>(null);
  
  const [colorAdjustments, setColorAdjustments] = useState({ hue: 0, saturation: 100, lightness: 100 });
  const [selectedMockupIndex, setSelectedMockupIndex] = useState<number | null>(null);
  const [refineInstruction, setRefineInstruction] = useState('');
  const [loadingRefine, setLoadingRefine] = useState(false);

  const industries = [
    "Tecnologia & Software", "Gastronomia & Alimentação", "Moda & Luxo", 
    "Saúde & Bem-estar", "Finanças", "Imobiliário", "Educação", "Entretenimento", "E-commerce"
  ].sort();

  const handleGenerateBranding = async () => {
    if (!logo) return;
    setLoading(true);
    try {
      const gemini = new GeminiService();
      // Gerar mais mockups agora
      const [mockupSet, brandMeta] = await Promise.all([
        gemini.generateMockupSet(logo, industry),
        gemini.extractBrandMetadata(logo)
      ]);
      setMockups(mockupSet);
      setMetadata(brandMeta);
    } catch (e) {
      alert("Erro ao gerar branding suite.");
    } finally {
      setLoading(false);
    }
  };

  const handleRefineMockup = async () => {
    if (selectedMockupIndex === null || !refineInstruction) return;
    setLoadingRefine(true);
    try {
      const gemini = new GeminiService();
      const current = mockups[selectedMockupIndex];
      const refinedUrl = await gemini.editImage(current.url, refineInstruction);
      const updatedMockups = [...mockups];
      updatedMockups[selectedMockupIndex] = { ...current, url: refinedUrl };
      setMockups(updatedMockups);
      setRefineInstruction('');
    } catch (e) {
      alert("Erro ao refinar mockup.");
    } finally {
      setLoadingRefine(false);
    }
  };

  const downloadAllAsZip = async () => {
    if (mockups.length === 0) return;
    const zip = new JSZip();
    const brandName = metadata?.components?.[0]?.description.split(' ')[0] || "lumina-brand";
    
    for (let i = 0; i < mockups.length; i++) {
      const m = mockups[i];
      const response = await fetch(m.url);
      const blob = await response.blob();
      zip.file(`${m.type.toLowerCase().replace(/\s+/g, '-')}-mockup.png`, blob);
    }
    
    const logoRes = await fetch(logo);
    const logoBlob = await logoRes.blob();
    zip.file(`master-logo.png`, logoBlob);

    if (metadata) {
      const metaText = `Brand: ${brandName}\nTypography: ${metadata.typography}\nColors: ${metadata.colors.map(c => `${c.name}: ${c.hex}`).join(', ')}`;
      zip.file(`brand-guide.txt`, metaText);
    }

    const content = await zip.generateAsync({ type: "blob" });
    saveAs(content, `${brandName.toLowerCase()}-brand-suite.zip`);
  };

  const filteredColors = useMemo(() => {
    if (!metadata) return [];
    return metadata.colors.map(c => {
      return { ...c, filter: `hue-rotate(${colorAdjustments.hue}deg) saturate(${colorAdjustments.saturation}%) brightness(${colorAdjustments.lightness}%)` };
    });
  }, [metadata, colorAdjustments]);

  return (
    <div className="max-w-7xl mx-auto py-16 px-6 md:px-10 pb-32 space-y-12 h-auto">
      <header className="flex flex-col md:flex-row justify-between items-center gap-6">
        <div className="space-y-2 text-center md:text-left">
          <h2 className="text-4xl md:text-5xl font-black text-white tracking-tighter leading-none">Branding Studio</h2>
          <p className="text-zinc-500 max-w-lg">Kit de identidade visual avançado com exportação profissional e renderização 8K.</p>
        </div>
        {mockups.length > 0 && (
          <div className="flex gap-4">
             <button 
              onClick={() => { setLogo(''); setMockups([]); setMetadata(null); }}
              className="px-6 py-4 border border-zinc-800 text-zinc-400 font-bold rounded-2xl text-[10px] uppercase tracking-widest hover:text-white transition-all"
            >
              Reiniciar
            </button>
            <button 
              onClick={downloadAllAsZip}
              className="px-8 py-4 bg-white text-black font-black rounded-2xl text-[10px] uppercase tracking-widest hover:bg-zinc-200 transition-all shadow-xl active:scale-95"
            >
              Exportar Kit Completo (ZIP)
            </button>
          </div>
        )}
      </header>

      <div className="grid lg:grid-cols-12 gap-10">
        <div className="lg:col-span-4 space-y-8 h-fit lg:sticky lg:top-8">
          <div className="glass p-8 rounded-[40px] space-y-6">
            <ImageUploader onImageSelected={(img) => { setLogo(img); setMockups([]); setMetadata(null); }} currentImage={logo} label="Logotipo Master para Aplicação" />
            
            <div className="space-y-2">
              <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Nicho do Negócio</label>
              <select 
                value={industry} onChange={e => setIndustry(e.target.value)}
                className="w-full bg-zinc-900 border border-zinc-800 rounded-2xl px-5 py-4 text-xs text-white outline-none focus:border-blue-500 appearance-none transition-all"
              >
                {industries.map(ind => <option key={ind} value={ind}>{ind}</option>)}
              </select>
            </div>

            <button
              onClick={handleGenerateBranding} disabled={loading || !logo}
              className="w-full py-5 bg-blue-600 hover:bg-blue-500 disabled:bg-zinc-900 transition-all rounded-[24px] font-bold text-sm flex items-center justify-center gap-3 active:scale-98"
            >
              {loading ? 'Renderizando Assets...' : 'Gerar Kit de Marca'}
            </button>
          </div>

          {metadata && (
            <div className="glass p-8 rounded-[40px] space-y-6 animate-in slide-in-from-bottom-4">
              <h4 className="text-[10px] font-bold text-blue-500 uppercase tracking-widest">Controle de DNA Cromático</h4>
              <div className="space-y-6">
                <div>
                  <div className="flex justify-between text-[10px] mb-2 uppercase font-bold text-zinc-600"><span>Hue Shift</span><span>{colorAdjustments.hue}°</span></div>
                  <input type="range" min="-180" max="180" value={colorAdjustments.hue} onChange={e => setColorAdjustments({...colorAdjustments, hue: Number(e.target.value)})} className="w-full h-1 bg-zinc-800 rounded-lg accent-blue-500" />
                </div>
                <div>
                  <div className="flex justify-between text-[10px] mb-2 uppercase font-bold text-zinc-600"><span>Intensidade</span><span>{colorAdjustments.saturation}%</span></div>
                  <input type="range" min="0" max="200" value={colorAdjustments.saturation} onChange={e => setColorAdjustments({...colorAdjustments, saturation: Number(e.target.value)})} className="w-full h-1 bg-zinc-800 rounded-lg accent-blue-500" />
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="lg:col-span-8 space-y-10 h-auto">
          {mockups.length > 0 ? (
            <>
              {metadata && (
                <div className="glass rounded-[40px] p-10 space-y-12 animate-in fade-in zoom-in duration-500">
                  <h3 className="text-3xl font-black text-white tracking-tighter">Identity Style Guide</h3>
                  <div className="grid md:grid-cols-2 gap-12">
                    <div className="space-y-6">
                      <h4 className="text-[10px] font-bold text-blue-500 uppercase tracking-widest">Paleta Dinâmica</h4>
                      <div className="grid grid-cols-1 gap-4">
                        {filteredColors.map((color, i) => (
                          <div key={i} className="flex items-center gap-4 group">
                            <div className="w-12 h-12 rounded-xl border border-white/10 shadow-lg group-hover:scale-110 transition-transform" style={{ backgroundColor: color.hex, filter: color.filter }} />
                            <div className="flex flex-col">
                              <span className="text-white font-bold text-xs">{color.name}</span>
                              <span className="text-zinc-500 font-mono text-[10px] uppercase">{color.hex}</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                    <div className="space-y-6">
                      <h4 className="text-[10px] font-bold text-blue-500 uppercase tracking-widest">Tipografia Detectada</h4>
                      <div className="glass p-6 rounded-2xl bg-zinc-950/50 border-zinc-800">
                        <div className="text-4xl text-white font-black mb-4 tracking-tighter leading-none">Aa Bb Cc</div>
                        <p className="text-zinc-500 text-xs">{metadata.typography}</p>
                      </div>
                      <div className="space-y-2">
                         <h4 className="text-[10px] font-bold text-blue-500 uppercase tracking-widest">Elementos</h4>
                         {metadata.components.map((comp, i) => (
                           <div key={i} className="text-[10px] text-zinc-400 bg-white/5 p-3 rounded-xl">
                              <span className="font-bold text-white block uppercase mb-1">{comp.part}</span>
                              {comp.description}
                           </div>
                         ))}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pb-20">
                {mockups.map((m, idx) => (
                  <div 
                    key={idx} 
                    onClick={() => setSelectedMockupIndex(idx)}
                    className={`glass rounded-[32px] overflow-hidden group relative border-2 transition-all cursor-pointer ${selectedMockupIndex === idx ? 'border-blue-500 scale-[0.98]' : 'border-zinc-800/50 hover:border-zinc-700'}`}
                  >
                    <div className="absolute top-4 left-4 z-10 px-3 py-1 bg-black/60 rounded-lg text-[10px] font-bold text-blue-400 uppercase tracking-widest">
                      {m.type}
                    </div>
                    <img src={m.url} className="w-full aspect-video object-cover group-hover:scale-105 transition-all duration-700" alt={m.type} />
                  </div>
                ))}
              </div>

              {selectedMockupIndex !== null && (
                <div className="glass rounded-[40px] p-8 space-y-6 animate-in slide-in-from-bottom-10 border-blue-500/30">
                  <header className="flex justify-between items-center">
                    <h4 className="text-[10px] font-bold text-blue-500 uppercase tracking-widest">Refinar {mockups[selectedMockupIndex].type}</h4>
                    <button onClick={() => setSelectedMockupIndex(null)} className="text-zinc-500 hover:text-white">
                      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                    </button>
                  </header>
                  <div className="flex gap-4">
                    <input 
                      type="text" 
                      value={refineInstruction}
                      onChange={e => setRefineInstruction(e.target.value)}
                      placeholder="Ex: Mude a luz para entardecer, adicione brilho metálico..."
                      className="flex-1 bg-zinc-900 border border-zinc-800 rounded-2xl px-6 py-4 text-sm text-white outline-none focus:border-blue-500"
                    />
                    <button 
                      onClick={handleRefineMockup}
                      disabled={loadingRefine || !refineInstruction}
                      className="px-8 py-4 bg-blue-600 rounded-2xl font-bold text-xs hover:bg-blue-500 transition-all shadow-xl disabled:opacity-30"
                    >
                      {loadingRefine ? 'Renderizando...' : 'Refinar Aplicativo'}
                    </button>
                  </div>
                </div>
              )}
            </>
          ) : (
            <div className="h-full min-h-[500px] glass rounded-[48px] flex flex-col items-center justify-center text-zinc-800 space-y-6 border-dashed border-zinc-800">
              <svg className="w-16 h-16 opacity-10" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" /></svg>
              <div className="text-center">
                <p className="text-[10px] font-bold uppercase tracking-[0.3em]">Ambiente de Design Desconectado</p>
                <p className="text-zinc-700 text-[10px] mt-2">Carregue um logotipo master para iniciar o render 8K</p>
              </div>
            </div>
          )}
        </div>
      </div>

      {loading && (
        <div className="fixed inset-0 z-[100] bg-black/90 backdrop-blur-xl flex flex-col items-center justify-center space-y-8 p-10">
          <div className="w-24 h-24 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
          <div className="text-center space-y-2">
            <p className="text-3xl font-black text-white tracking-tighter">Lumina Engine v4.0</p>
            <p className="text-blue-400 text-[10px] font-bold uppercase tracking-[0.4em] animate-pulse">Gerando Múltiplas Perspectivas de Produto...</p>
          </div>
        </div>
      )}
    </div>
  );
};

export default BrandingGenerator;
