
import React, { useState } from 'react';
import { GeminiService } from '../services/geminiService';

const VOICES = [
  { id: 'Kore', name: 'Kore (Enérgico)', icon: '🔥' },
  { id: 'Puck', name: 'Puck (Amigável)', icon: '✨' },
  { id: 'Charon', name: 'Charon (Sério)', icon: '🏛️' },
  { id: 'Fenrir', name: 'Fenrir (Profundo)', icon: '🐺' },
  { id: 'Zephyr', name: 'Zephyr (Calmo)', icon: '🍃' }
];

const TextToSpeech: React.FC = () => {
  const [text, setText] = useState('');
  const [selectedVoice, setSelectedVoice] = useState(VOICES[0]);
  const [loading, setLoading] = useState(false);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);

  const handleGenerate = async () => {
    if (!text) return;
    setLoading(true);
    try {
      const gemini = new GeminiService();
      const buffer = await gemini.generateSpeech(text, selectedVoice.id);
      
      const wav = audioBufferToWav(buffer);
      const blob = new Blob([wav], { type: 'audio/wav' });
      const url = URL.createObjectURL(blob);
      setAudioUrl(url);
    } catch (e) {
      alert("Erro ao gerar áudio.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto py-20 px-6 space-y-12">
      <header className="text-center space-y-4">
        <h2 className="text-4xl font-black text-white tracking-tighter">AI Voice Studio</h2>
        <p className="text-zinc-500">Narração profissional de alto realismo em segundos.</p>
      </header>

      <div className="glass p-8 rounded-[40px] space-y-8">
        <div className="space-y-4">
          <label className="text-[10px] font-black text-zinc-600 uppercase tracking-widest">Texto para converter</label>
          <textarea 
            value={text}
            onChange={e => setText(e.target.value)}
            placeholder="Digite o texto que você deseja transformar em voz..."
            className="w-full bg-[#121214] border border-white/5 rounded-3xl p-6 text-lg text-white outline-none focus:border-orange-500 transition-all min-h-[200px] resize-none"
          />
        </div>

        <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
          {VOICES.map(voice => (
            <button 
              key={voice.id}
              onClick={() => setSelectedVoice(voice)}
              className={`p-4 rounded-2xl border text-center transition-all ${selectedVoice.id === voice.id ? 'bg-orange-600 border-orange-500 text-white shadow-lg shadow-orange-600/20' : 'bg-zinc-900 border-white/5 text-zinc-500 hover:border-white/10'}`}
            >
              <div className="text-2xl mb-2">{voice.icon}</div>
              <div className="text-[10px] font-black uppercase tracking-tight">{voice.name.split(' ')[0]}</div>
            </button>
          ))}
        </div>

        <button 
          onClick={handleGenerate}
          disabled={loading || !text}
          className="w-full py-6 bg-white text-black font-black rounded-3xl text-sm uppercase tracking-widest hover:bg-zinc-200 transition-all active:scale-95 disabled:opacity-20 flex items-center justify-center gap-3"
        >
          {loading ? (
            <>
              <div className="w-5 h-5 border-2 border-black/20 border-t-black rounded-full animate-spin" />
              Processando Narração...
            </>
          ) : 'Gerar Áudio HD'}
        </button>

        {audioUrl && (
          <div className="pt-8 border-t border-white/5 animate-in fade-in slide-in-from-top-4">
             <audio src={audioUrl} controls className="w-full filter invert" />
             <div className="mt-4 flex justify-center">
                <a href={audioUrl} download="lumina-voice.wav" className="text-[10px] font-black text-orange-500 uppercase tracking-widest hover:underline">Baixar Arquivo WAV</a>
             </div>
          </div>
        )}
      </div>
    </div>
  );
};

// Helper: Convert AudioBuffer to WAV
function audioBufferToWav(buffer: AudioBuffer) {
  const numOfChan = buffer.numberOfChannels;
  const length = buffer.length * numOfChan * 2 + 44;
  const out = new ArrayBuffer(length);
  const view = new DataView(out);
  const channels = [];
  let i;
  let sample;
  let offset = 0;
  let pos = 0;

  function setUint16(data: number) { view.setUint16(pos, data, true); pos += 2; }
  function setUint32(data: number) { view.setUint32(pos, data, true); pos += 4; }

  setUint32(0x46464952); // "RIFF"
  setUint32(length - 8);
  setUint32(0x45564157); // "WAVE"
  setUint32(0x20746d66); // "fmt "
  setUint32(16);
  setUint16(1);
  setUint16(numOfChan);
  setUint32(buffer.sampleRate);
  setUint32(buffer.sampleRate * 2 * numOfChan);
  setUint16(numOfChan * 2);
  setUint16(16);
  setUint32(0x61746164); // "data"
  setUint32(length - pos - 4);

  for (i = 0; i < numOfChan; i++) channels.push(buffer.getChannelData(i));
  while (pos < length) {
    for (i = 0; i < numOfChan; i++) {
      sample = Math.max(-1, Math.min(1, channels[i][offset]));
      sample = (sample < 0 ? sample * 0x8000 : sample * 0x7FFF) | 0;
      view.setInt16(pos, sample, true);
      pos += 2;
    }
    offset++;
  }
  return out;
}

export default TextToSpeech;
