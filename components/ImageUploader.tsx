
import React from 'react';

interface Props {
  onImageSelected: (base64: string) => void;
  currentImage?: string;
  label?: string;
}

const ImageUploader: React.FC<Props> = ({ onImageSelected, currentImage, label }) => {
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onloadend = () => {
      onImageSelected(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="w-full">
      <label className="block text-sm font-medium text-zinc-400 mb-2">{label || 'Upload Image'}</label>
      <div 
        className={`relative border-2 border-dashed rounded-2xl overflow-hidden transition-all h-64 flex flex-col items-center justify-center ${
          currentImage ? 'border-violet-500/50' : 'border-zinc-800 hover:border-zinc-700'
        }`}
      >
        {currentImage ? (
          <div className="absolute inset-0 w-full h-full">
            <img src={currentImage} className="w-full h-full object-contain bg-zinc-900" alt="Preview" />
            <div className="absolute inset-0 bg-black/40 opacity-0 hover:opacity-100 transition-opacity flex items-center justify-center">
              <button 
                onClick={() => onImageSelected('')}
                className="p-2 bg-red-500 rounded-full text-white"
              >
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
              </button>
            </div>
          </div>
        ) : (
          <div className="text-center p-6 pointer-events-none">
            <svg className="w-12 h-12 text-zinc-600 mx-auto mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
            <p className="text-zinc-400 font-medium">Arraste ou clique para enviar</p>
            <p className="text-zinc-600 text-xs mt-1">PNG, JPG até 10MB</p>
          </div>
        )}
        <input 
          type="file" 
          accept="image/*" 
          onChange={handleFileChange} 
          className="absolute inset-0 opacity-0 cursor-pointer" 
        />
      </div>
    </div>
  );
};

export default ImageUploader;
