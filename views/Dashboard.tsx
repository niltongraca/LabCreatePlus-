
import React, { useState } from 'react';
import { AppView } from '../types';

interface Props {
  onNavigate: (view: AppView, initialInstruction?: string) => void;
}

const Dashboard: React.FC<Props> = ({ onNavigate }) => {
  const [prompt, setPrompt] = useState('');

  const stations = [
    {
      title: 'SÍNTESE & FOTOGRAFIA NEURAL',
      badge: 'Visual Gen',
      tools: [
        { id: AppView.AI_GENERATOR, title: 'Pikaso Studio', icon: '🎨', tag: 'PIKASO', desc: 'Geração instantânea em grade 2x2 com controles em tempo real.', color: 'from-[#00ff88] to-emerald-500', size: 'featured' },
        { id: AppView.STUDIO_PHOTO_GEN, title: 'Studio Photo Gen', icon: '📸', tag: 'HQ STUDIO', desc: 'Fotografia de estúdio profissional com rigs de iluminação.', color: 'from-violet-500 to-fuchsia-600', size: 'regular' },
        { id: AppView.AD_BANNER, title: 'Product Studio', icon: '🛍️', tag: 'COMMERCE', desc: 'Renderize seus produtos em cenários comerciais realistas.', color: 'from-blue-500 to-indigo-600', size: 'regular' },
        { id: AppView.VIDEO_PROMO, title: 'Veo Promo', icon: '🎬', tag: 'VEO VIDEO', desc: 'Vídeos promocionais cinemáticos de alta fidelidade.', color: 'from-red-600 to-rose-700', size: 'regular' },
        { id: AppView.IMAGE_EXPAND, title: 'Expansão AI', icon: '🖼️', tag: 'OUTPAINT', desc: 'Aumente as bordas das suas fotos de forma infinita.', color: 'from-cyan-500 to-blue-500', size: 'regular' },
      ]
    },
    {
      title: 'BRANDING & GROWTH HUB',
      badge: 'Scaling',
      tools: [
        { id: AppView.SOCIAL_KIT, title: 'Social Media Kit', icon: '📱', tag: 'SOCIAL', desc: 'Crie posts, stories e legendas para todos os canais.', color: 'from-fuchsia-500 to-pink-600', size: 'featured' },
        { id: AppView.LOGO_CREATOR, title: 'Logo Genius', icon: '💎', tag: 'VECTOR', desc: 'Identidades visuais completas do conceito ao mockup.', color: 'from-yellow-400 to-orange-500', size: 'regular' },
        { id: AppView.BRANDING_GENERATOR, title: 'Branding Studio', icon: '🏢', tag: 'DNA BRAND', desc: 'Defina cores, tipografia e assets de marca em 8K.', color: 'from-zinc-500 to-slate-700', size: 'regular' },
        { id: AppView.COPYWRITER, title: 'Creative Writer', icon: '✍️', tag: 'MARKETING', desc: 'Copywriting de alta conversão para seus produtos.', color: 'from-purple-500 to-indigo-700', size: 'regular' },
      ]
    },
    {
      title: 'EDITORIAL & ARTES MESTRES',
      badge: 'Publishing',
      tools: [
        { id: AppView.LITERARY_STUDIO, title: 'Estúdio Editorial', icon: '📚', tag: 'REVIEW', desc: 'Análise literária profunda e diagnóstico de manuscritos.', color: 'from-emerald-600 to-teal-700', size: 'featured' },
        { id: AppView.BOOK_COVER, title: 'Capa Editorial', icon: '📔', tag: 'BOOKS', desc: 'Design mestre para capas de livros e ebooks físicos.', color: 'from-orange-500 to-red-600', size: 'regular' },
        { id: AppView.MUSIC_COVER, title: 'Capa de Música', icon: '🎵', tag: 'ALBUM', desc: 'Artes de capa para singles, álbuns e vinis.', color: 'from-cyan-400 to-blue-600', size: 'regular' },
        { id: AppView.SPINE_CALC, title: 'Cálculo Lombada', icon: '📐', tag: 'PRINT', desc: 'Medidas técnicas precisas para impressão gráfica.', color: 'from-amber-400 to-yellow-600', size: 'regular' },
      ]
    },
    {
      title: 'LABORATÓRIO DE VISION & ÁUDIO',
      badge: 'Utility Lab',
      tools: [
        { id: AppView.MAGIC_EDITOR, title: 'Editor Lab', icon: '🪄', tag: 'MAGIC', desc: 'Edição por prompt: remova ou adicione qualquer objeto.', color: 'from-indigo-600 to-violet-800', size: 'featured' },
        { id: AppView.UPSCALE, title: 'Super Res 8K', icon: '✨', tag: 'HD RES', desc: 'Aumente a qualidade para Full HD, 4K ou 8K com IA neural.', color: 'from-blue-400 to-cyan-500', size: 'regular' },
        { id: AppView.BG_REMOVER, title: 'Remover Fundo', icon: '✂️', tag: 'CUT', desc: 'Recorte neural de precisão para pessoas e produtos.', color: 'from-red-500 to-orange-500', size: 'regular' },
        { id: AppView.COLORIZER, title: 'Colorizador', icon: '🌈', tag: 'COLOR', desc: 'Dê vida a fotos antigas preto e branco com cores reais.', color: 'from-pink-500 to-purple-600', size: 'regular' },
        { id: AppView.OBJECT_REMOVER, title: 'Borracha AI', icon: '🧹', tag: 'ERASE', desc: 'Apague distrações de fotos com preenchimento inteligente.', color: 'from-slate-600 to-zinc-800', size: 'regular' },
        { id: AppView.ANALYZER, title: 'Crítica Design', icon: '🧐', tag: 'ANALYSIS', desc: 'Análise técnica de composição e cores pela IA.', color: 'from-amber-500 to-orange-700', size: 'regular' },
        { id: AppView.TTS, title: 'Voz AI (TTS)', icon: '🔊', tag: 'SPEECH', desc: 'Transforme texto em narração profissional HD.', color: 'from-orange-600 to-red-500', size: 'regular' },
        { id: AppView.TRANSCRIPTION, title: 'Transcrição', icon: '🎙️', tag: 'AUDIO', desc: 'Converta áudios em texto com precisão nativa.', color: 'from-blue-600 to-cyan-700', size: 'regular' },
        { id: AppView.IMAGE_CONVERTER, title: 'Conversor Flux', icon: '🔄', tag: 'FORMAT', desc: 'Conversota imagens para WebP, PNG, JPG e ICO.', color: 'from-zinc-700 to-gray-900', size: 'regular' },
      ]
    }
  ];

  return (
    <div className="flex flex-col h-full bg-[#050505] overflow-y-auto scrollbar-hide pb-20">
      <section className="relative shrink-0 flex flex-col items-center justify-center pt-24 pb-20 px-6 overflow-hidden">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-[600px] bg-[radial-gradient(circle_at_center,rgba(0,255,136,0.06)_0%,transparent_70%)] pointer-events-none" />
        
        <div className="relative z-10 text-center space-y-8 max-w-5xl w-full">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-[#00ff8822] bg-[#00ff8808]">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#00ff88] opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-[#00ff88]"></span>
            </span>
            <span className="text-[10px] mono font-bold text-[#00ff88] uppercase tracking-[0.5em]">Neural Connect v9.8 - Master Core</span>
          </div>

          <h1 className="text-6xl sm:text-8xl md:text-9xl font-black text-white tracking-tighter leading-[0.8]">
            DESIGN<br />
            <span className="text-[#00ff88] italic drop-shadow-[0_0_40px_rgba(0,255,136,0.2)]">SUPERIOR</span>
          </h1>

          <div className="relative group max-w-2xl mx-auto w-full mt-12">
            <div className="absolute -inset-1 bg-gradient-to-r from-[#00ff88] to-violet-600 rounded-[32px] blur opacity-10 group-hover:opacity-30 transition duration-1000"></div>
            <div className="relative flex bg-[#0D0D0F] rounded-[28px] p-2 border border-white/5 shadow-2xl">
              <input 
                type="text" 
                value={prompt}
                onChange={e => setPrompt(e.target.value)}
                onKeyPress={e => e.key === 'Enter' && onNavigate(AppView.AI_GENERATOR, prompt)}
                placeholder="Qual será seu próximo grande projeto?"
                className="flex-1 bg-transparent px-8 py-5 text-base text-white outline-none placeholder:text-zinc-700 font-semibold"
              />
              <button 
                onClick={() => onNavigate(AppView.AI_GENERATOR, prompt)}
                className="px-10 bg-[#00ff88] text-black font-black rounded-2xl text-[11px] uppercase tracking-[0.2em] hover:bg-white transition-all active:scale-95"
              >
                Ativar Hub
              </button>
            </div>
          </div>
        </div>
      </section>

      <div className="max-w-[1400px] mx-auto w-full px-6 md:px-12 space-y-24">
        {stations.map((section, sIdx) => (
          <div key={sIdx} className="space-y-10">
            <div className="flex items-center gap-6">
              <h2 className="text-[11px] font-black text-zinc-500 mono uppercase tracking-[0.6em] whitespace-nowrap">{section.title}</h2>
              <div className="h-[1px] flex-1 bg-zinc-900" />
              <span className="text-[9px] font-black px-3 py-1 bg-zinc-900 text-zinc-600 rounded-lg mono">{section.badge}</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-6">
              {section.tools.map((tool, tIdx) => (
                <button
                  key={tIdx}
                  onClick={() => onNavigate(tool.id as AppView)}
                  className={`
                    group relative flex flex-col p-8 bg-[#0A0A0C] border border-white/[0.03] rounded-[48px] transition-all duration-700 text-left overflow-hidden hover:border-[#00ff8833] hover:bg-[#0E0E10] shadow-2xl hover:-translate-y-2
                    ${tool.size === 'featured' ? 'lg:col-span-6' : 'lg:col-span-3'}
                  `}
                >
                  <div className={`absolute -top-32 -right-32 w-80 h-80 bg-gradient-to-br ${tool.color} blur-[120px] opacity-0 group-hover:opacity-20 transition-opacity duration-1000`} />
                  
                  <div className="flex justify-between items-start mb-8 relative z-10">
                    <div className="w-14 h-14 bg-white/[0.02] rounded-3xl flex items-center justify-center text-3xl transition-all duration-700 border border-white/[0.05] group-hover:scale-110 group-hover:rotate-3 shadow-inner">
                      {tool.icon}
                    </div>
                    <span className="text-[8px] font-black px-3 py-1 bg-white/[0.05] text-zinc-700 rounded-full border border-white/[0.05] tracking-widest uppercase group-hover:text-[#00ff88] group-hover:border-[#00ff8822] transition-colors">
                      {tool.tag}
                    </span>
                  </div>

                  <div className="space-y-3 relative z-10 mt-auto">
                    <h3 className="text-xl md:text-2xl font-black text-white tracking-tighter group-hover:text-[#00ff88] transition-colors">
                      {tool.title}
                    </h3>
                    <p className="text-zinc-600 text-[11px] leading-relaxed opacity-60 group-hover:opacity-100 transition-opacity line-clamp-2">
                      {tool.desc}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Dashboard;
