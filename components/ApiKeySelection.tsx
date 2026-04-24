
import React, { useEffect, useState } from 'react';

interface Props {
  onValidated: () => void;
}

const ApiKeySelection: React.FC<Props> = ({ onValidated }) => {
  const [checking, setChecking] = useState(true);

  const checkKey = async () => {
    try {
      // Access window.aistudio directly as it is provided by the execution context
      const hasKey = await (window as any).aistudio.hasSelectedApiKey();
      if (hasKey) {
        onValidated();
      } else {
        setChecking(false);
      }
    } catch (e) {
      setChecking(false);
    }
  };

  useEffect(() => {
    checkKey();
  }, []);

  const handleOpenSelect = async () => {
    // Open the key selection dialog provided by the platform
    await (window as any).aistudio.openSelectKey();
    // Assume success to avoid race conditions as per guidelines
    onValidated();
  };

  if (checking) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-md p-6">
      <div className="max-w-md w-full glass p-8 rounded-3xl text-center space-y-6">
        <div className="w-16 h-16 bg-violet-600/20 rounded-2xl flex items-center justify-center mx-auto mb-4">
          <svg className="w-8 h-8 text-violet-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z" />
          </svg>
        </div>
        <h2 className="text-2xl font-bold">Chave de API Necessária</h2>
        <p className="text-zinc-400">
          Para utilizar os modelos Gemini 3 Pro e geração de imagem avançada, você precisa selecionar uma chave de API de um projeto com faturamento ativo.
        </p>
        <div className="p-4 bg-zinc-900/50 rounded-xl text-sm text-left">
          <p className="font-semibold mb-1">Nota Importante:</p>
          <ul className="list-disc list-inside space-y-1 text-zinc-500">
            <li>Acesse a <a href="https://ai.google.dev/gemini-api/docs/billing" target="_blank" className="text-violet-400 underline" rel="noreferrer">documentação de faturamento</a></li>
            <li>O uso é faturado diretamente pelo Google Cloud</li>
          </ul>
        </div>
        <button
          onClick={handleOpenSelect}
          className="w-full py-4 bg-violet-600 hover:bg-violet-500 transition-colors rounded-xl font-semibold shadow-lg shadow-violet-500/20"
        >
          Selecionar Chave de API
        </button>
      </div>
    </div>
  );
};

export default ApiKeySelection;
