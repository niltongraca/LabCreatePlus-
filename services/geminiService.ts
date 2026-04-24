
import { GoogleGenAI, Type, Modality, GenerateContentResponse } from "@google/genai";
import { BookCoverParams, LogoParams } from "../types";

export interface BrandMetadata {
  colors: { hex: string; name: string }[];
  typography: string;
  components: { part: string; description: string }[];
}

export interface LiteraryAnalysis {
  pontosFortes: string[];
  areasMelhoria: string[];
  sugestoesEspecificas: string[];
  analiseDetalhada: string;
  dicasContextuais: string[];
}

export class GeminiService {
  constructor() {}

  private getAI() {
    const apiKey = process.env.API_KEY;
    if (!apiKey) throw new Error("API Key não encontrada no ambiente.");
    return new GoogleGenAI({ apiKey });
  }

  private async handleRequest<T>(fn: (ai: any) => Promise<T>, retries = 3, delay = 2000): Promise<T> {
    try {
      const ai = this.getAI();
      return await fn(ai);
    } catch (error: any) {
      const errorStr = (error?.message || JSON.stringify(error)).toUpperCase();
      
      if ((errorStr.includes("RESOURCE_EXHAUSTED") || errorStr.includes("429")) && retries > 0) {
        console.warn(`Cota atingida. Tentando novamente em ${delay}ms... (${retries} tentativas restantes)`);
        await new Promise(resolve => setTimeout(resolve, delay));
        return this.handleRequest(fn, retries - 1, delay * 2);
      }

      if (errorStr.includes("PERMISSION_DENIED") || errorStr.includes("403") || errorStr.includes("UNAUTHORIZED") || errorStr.includes("401") || errorStr.includes("NOT FOUND")) {
        const aistudio = (window as any).aistudio;
        if (aistudio?.openSelectKey) {
          await aistudio.openSelectKey();
          const freshAi = this.getAI();
          return await fn(freshAi);
        }
      }
      
      throw error;
    }
  }

  private extractMimeType(base64: string): string {
    const match = base64.match(/^data:([^;]+);base64,/);
    return match ? match[1] : 'application/octet-stream';
  }

  private cleanBase64(base64: string): string {
    return base64.replace(/^data:[^;]+;base64,/, "");
  }

  private decode(base64: string) {
    const binaryString = atob(base64);
    const len = binaryString.length;
    const bytes = new Uint8Array(len);
    for (let i = 0; i < len; i++) {
      bytes[i] = binaryString.charCodeAt(i);
    }
    return bytes;
  }

  private async decodeAudioData(
    data: Uint8Array,
    ctx: AudioContext,
    sampleRate: number,
    numChannels: number,
  ): Promise<AudioBuffer> {
    const dataInt16 = new Int16Array(data.buffer);
    const frameCount = dataInt16.length / numChannels;
    const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);

    for (let channel = 0; channel < numChannels; channel++) {
      const channelData = buffer.getChannelData(channel);
      for (let i = 0; i < frameCount; i++) {
        channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
      }
    }
    return buffer;
  }

  async generateImage(prompt: string, config: any): Promise<{imageUrl: string, analysis: string}> {
    return await this.handleRequest(async (ai) => {
      const isEditorial = prompt.toLowerCase().includes('book cover') || prompt.toLowerCase().includes('editorial');
      const enhancedPrompt = isEditorial 
        ? `${prompt}. High quality graphic design, elegant typography integration, professional publishing quality.` 
        : `${prompt}. Pure artistic background, absolutely NO text, NO titles, NO labels. Professional high fidelity 8k digital art.`;
      
      const response = await ai.models.generateContent({
        model: config.model || 'gemini-2.5-flash-image',
        contents: { parts: [{ text: enhancedPrompt }] },
        config: {
          imageConfig: {
            aspectRatio: config.aspectRatio || '1:1'
          }
        }
      });

      let imageUrl = '';
      let analysis = '';
      
      const candidate = response.candidates?.[0];
      if (candidate?.content?.parts) {
        for (const part of candidate.content.parts) {
          if (part.inlineData) {
            imageUrl = `data:image/png;base64,${part.inlineData.data}`;
          } else if (part.text) {
            analysis += part.text;
          }
        }
      }
      
      if (!imageUrl) throw new Error("O modelo não retornou uma imagem.");
      return { imageUrl, analysis: analysis || response.text || '' };
    });
  }

  async upscaleImage(base64: string, type: 'PHOTO' | 'LOGO' | 'AUTO' = 'AUTO') {
    const mimeType = this.extractMimeType(base64);
    const data = this.cleanBase64(base64);
    
    let reconstructionRules = "";
    if (type === 'LOGO') {
      reconstructionRules = `
        - RECONSTRUCT GEOMETRIC EDGES: All lines and curves must be perfectly sharp and smooth.
        - ELIMINATE PIXELATION: Remove all staircase effects and jagged edges.
        - SOLID COLORS: Ensure uniform color fills and crisp boundaries between different colors.
        - VECTOR QUALITY: The output must look like a high-resolution professional vector graphic.
      `;
    } else {
      reconstructionRules = `
        - EXTREME SHARPNESS: Eliminate all blur, motion blur, and out-of-focus softness.
        - TEXTURE SINTESIS: Rebuild micro-details like skin pores, hair strands, fabric weaves, and material grains.
        - ARTIFACT CLEANUP: Remove JPEG compression noise, blocking, and color fringing.
      `;
    }

    const instruction = `ACT AS AN ADVANCED NEURAL MASTERING ENGINE. 
      Your mission is to perform a high-fidelity 8K RECONSTRUCTION of this image.
      
      CORE REQUIREMENTS:
      1. NITIDEZ EXTREMA: The image must be perfectly sharp. No blur allowed.
      2. 100% FIDELITY: Maintain exact shapes, colors, and identity of the original subject. Do NOT change composition.
      ${reconstructionRules}
      3. PERCEPTUAL UPSCALING: Rebuild pixels to match a professional high-definition original file.
      
      OUTPUT: A masterpiece of clarity and definition.`;

    return await this.handleRequest(async (ai) => {
      const response = await ai.models.generateContent({ 
        model: 'gemini-2.5-flash-image', 
        contents: { 
          parts: [
            { inlineData: { data, mimeType } }, 
            { text: instruction }
          ] 
        } 
      });
      const part = response.candidates?.[0]?.content?.parts?.find((p: any) => p.inlineData);
      return part?.inlineData ? `data:image/png;base64,${part.inlineData.data}` : base64;
    });
  }

  async editImage(base64: string, instruction: string): Promise<string> {
    const mimeType = this.extractMimeType(base64);
    const data = this.cleanBase64(base64);
    return await this.handleRequest(async (ai) => {
      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash-image',
        contents: {
          parts: [
            { inlineData: { data, mimeType } },
            { text: instruction }
          ]
        }
      });
      const part = response.candidates?.[0]?.content?.parts?.find((p: any) => p.inlineData);
      return part?.inlineData ? `data:image/png;base64,${part.inlineData.data}` : base64;
    });
  }

  // Fix: Added generateVariation to satisfy ImageEditor call on line 124
  async generateVariation(base64: string, prompt: string): Promise<string> {
    return this.editImage(base64, `Create a visual variation of this image based on: ${prompt}. Keep the main subject and composition but explore different lighting, colors, or artistic styles.`);
  }

  // Fix: Added reimagineImage to satisfy ImageEditor call on line 132
  async reimagineImage(base64: string, prompt: string): Promise<string> {
    return this.editImage(base64, `Reimagine this image with a completely new aesthetic. Style: ${prompt}. Maintain the core structural identity but transform the visual language into a professional high-fidelity piece.`);
  }

  // Fix: Added refineLogo to satisfy LogoCreator call on line 86
  async refineLogo(base64: string, instruction: string): Promise<string> {
    return this.editImage(base64, `Refine and modernize this logo design. Instructions: ${instruction}. Ensure professional high-end quality, clean geometric lines, and professional branding aesthetic.`);
  }

  // Fix: Added generateBackground to satisfy BackgroundGenerator call on line 21
  async generateBackground(prompt: string, style: string): Promise<string> {
    const fullPrompt = `Professional high-quality background scene. No main subjects, no text. Scene: ${prompt}. Style: ${style}. High resolution 8k atmospheric photography.`;
    const res = await this.generateImage(fullPrompt, { aspectRatio: '16:9', model: 'gemini-2.5-flash-image' });
    return res.imageUrl;
  }

  async removeBackground(base64: string): Promise<string> {
    return this.editImage(base64, "Remove the background of this image and replace it with a solid transparent-looking white or clean background. focus on the main subject.");
  }

  async colorizeImage(base64: string): Promise<string> {
    return this.editImage(base64, "Colorize this black and white image with realistic and vibrant colors.");
  }

  async outpaintImage(base64: string, direction: string): Promise<string> {
    return this.editImage(base64, `Expand and outpaint this image towards ${direction}, maintaining the original style and content consistency.`);
  }

  async analyzeDesign(base64: string): Promise<string> {
    const mimeType = this.extractMimeType(base64);
    const data = this.cleanBase64(base64);
    return await this.handleRequest(async (ai) => {
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: {
          parts: [
            { inlineData: { data, mimeType } },
            { text: "Analyze this design. Provide feedback on composition and colors." }
          ]
        }
      });
      return response.text || '';
    });
  }

  async generateLogo(params: LogoParams): Promise<{imageUrl: string, analysis: string}> {
    const prompt = `Professional logo for ${params.brandName}. Style: ${params.style}. Color: ${params.colorPalette}. Vector style, clean.`;
    return this.generateImage(prompt, params.config);
  }

  async generateMockup(logoBase64: string, industry: string, brandName: string): Promise<string> {
    return this.editImage(logoBase64, `Professional mockup for ${brandName} in the ${industry} context.`);
  }

  async extractBrandMetadata(base64: string): Promise<BrandMetadata> {
    const mimeType = this.extractMimeType(base64);
    const data = this.cleanBase64(base64);
    return await this.handleRequest(async (ai) => {
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: {
          parts: [
            { inlineData: { data, mimeType } },
            { text: "Extract hex colors and typography from this brand." }
          ]
        },
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              colors: { type: Type.ARRAY, items: { type: Type.OBJECT, properties: { hex: { type: Type.STRING }, name: { type: Type.STRING } }, required: ["hex", "name"] } },
              typography: { type: Type.STRING },
              components: { type: Type.ARRAY, items: { type: Type.OBJECT, properties: { part: { type: Type.STRING }, description: { type: Type.STRING } }, required: ["part", "description"] } }
            },
            required: ["colors", "typography", "components"]
          }
        }
      });
      return JSON.parse(response.text || "{}");
    });
  }

  async generatePromoVideo(prompt: string): Promise<string> {
    return await this.handleRequest(async (ai) => {
      let operation = await ai.models.generateVideos({
        model: 'veo-3.1-fast-generate-preview',
        prompt: `Cinematic promo: ${prompt}`,
        config: { numberOfVideos: 1, resolution: '720p', aspectRatio: '16:9' }
      });
      while (!operation.done) {
        await new Promise(resolve => setTimeout(resolve, 10000));
        operation = await ai.operations.getVideosOperation({ operation: operation });
      }
      return `${operation.response?.generatedVideos?.[0]?.video?.uri}&key=${process.env.API_KEY}`;
    });
  }

  async generateMockupSet(logoBase64: string, industry: string): Promise<{type: string, url: string}[]> {
    const types = ["Stationery", "Social Media"];
    return await Promise.all(types.map(async (type) => ({ type, url: await this.generateMockup(logoBase64, industry, type) })));
  }

  async analyzeLiterature(content: string, mode: string, fileData?: any) {
    return await this.handleRequest(async (ai) => {
      const systemInstruction = `Você é um editor literário sênior e revisor de elite. 
      Sua tarefa é analisar o manuscrito ou texto fornecido com base no modo: ${mode}.
      REGRAS PARA O CAMPO 'sugestoesEspecificas': 
      Cada item deve obrigatoriamente seguir o formato: 'DE: [trecho com erro] -> PARA: [trecho corrigido] | MOTIVO: [breve explicação]'.
      Forneça análises técnicas sobre estrutura narrativa, gramática, tom e potencial de mercado.`;

      const parts: any[] = [{ text: `Analise literária (${mode}):\n${content}` }];
      if (fileData) parts.push({ inlineData: { data: this.cleanBase64(fileData.data), mimeType: fileData.mimeType } });
      
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: { parts },
        config: { 
          systemInstruction,
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              pontosFortes: { type: Type.ARRAY, items: { type: Type.STRING } },
              areasMelhoria: { type: Type.ARRAY, items: { type: Type.STRING } },
              sugestoesEspecificas: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Lista de correções no formato DE -> PARA" },
              analiseDetalhada: { type: Type.STRING },
              dicasContextuais: { type: Type.ARRAY, items: { type: Type.STRING } }
            },
            required: ["pontosFortes", "areasMelhoria", "sugestoesEspecificas", "analiseDetalhada", "dicasContextuais"]
          }
        }
      });
      return JSON.parse(response.text || "{}");
    });
  }

  async audioToText(base64: string): Promise<string> {
    const mimeType = this.extractMimeType(base64);
    const data = this.cleanBase64(base64);
    return await this.handleRequest(async (ai) => {
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: {
          parts: [
            { inlineData: { data, mimeType } },
            { text: "Transcribe this audio accurately. If it is music, describe the style and instruments." }
          ]
        }
      });
      return response.text || '';
    });
  }

  async generateMarketingCopy(context: string): Promise<string> {
    return await this.handleRequest(async (ai) => {
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: `Create compelling marketing copy for: ${context}. Include a catchy headline and a few benefit-driven paragraphs.`
      });
      return response.text || '';
    });
  }

  async chatAssistant(messages: any[], userMsg: string): Promise<string> {
    return await this.handleRequest(async (ai) => {
      const chat = ai.chats.create({ model: 'gemini-3-flash-preview' });
      const response = await chat.sendMessage({ message: userMsg });
      return response.text || "";
    });
  }

  async generateSpeech(text: string, voiceName: string): Promise<AudioBuffer> {
    return await this.handleRequest(async (ai) => {
      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash-preview-tts",
        contents: [{ parts: [{ text }] }],
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName } } },
        },
      });
      const data = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
      if (!data) throw new Error("Erro no TTS.");
      const ctx = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
      return await this.decodeAudioData(this.decode(data), ctx, 24000, 1);
    });
  }
}
