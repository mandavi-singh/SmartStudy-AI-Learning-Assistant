
import React, { useState } from 'react';
import { Mic, Video, Loader, Download, FileText, Image as ImageIcon } from 'lucide-react';
import * as GeminiService from '../services/geminiService';
import { Language } from '../types';

interface MediaGeneratorProps {
  summary: string;
  topic: string;
  language: Language;
}

const MediaGenerator: React.FC<MediaGeneratorProps> = ({ summary, topic, language }) => {
  const [audioScript, setAudioScript] = useState<string | null>(null);
  const [videoScript, setVideoScript] = useState<string | null>(null);
  const [infographicImage, setInfographicImage] = useState<string | null>(null);

  const [loadingAudio, setLoadingAudio] = useState(false);
  const [loadingVideo, setLoadingVideo] = useState(false);
  const [loadingImage, setLoadingImage] = useState(false);

  const handleGenerateAudioScript = async () => {
    setLoadingAudio(true);
    try {
      const script = await GeminiService.generateAudioScript(summary, language);
      setAudioScript(script);
    } catch (e) {
      console.error(e);
      alert("Failed to generate audio script.");
    } finally {
      setLoadingAudio(false);
    }
  };

  const handleGenerateVideoScript = async () => {
    setLoadingVideo(true);
    try {
      const script = await GeminiService.generateVideoScript(topic, language);
      setVideoScript(script);
    } catch (e: any) {
      console.error(e);
      alert("Failed to generate video script.");
    } finally {
      setLoadingVideo(false);
    }
  };

  const handleGenerateImage = async () => {
    setLoadingImage(true);
    try {
      const base64Img = await GeminiService.generateInfographic(topic, language);
      setInfographicImage(base64Img);
    } catch (e) {
      console.error(e);
      alert("Failed to generate infographic image.");
    } finally {
      setLoadingImage(false);
    }
  };

  const downloadText = (content: string, filename: string) => {
    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const downloadImage = (base64: string, filename: string) => {
    const link = document.createElement('a');
    link.href = `data:image/png;base64,${base64}`;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-6">
      
      {/* Audio Script Section */}
      <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex flex-col h-[600px]">
        <div className="flex items-center gap-4 mb-4">
          <div className="w-12 h-12 bg-pink-100 text-pink-600 rounded-lg flex items-center justify-center">
            <Mic size={24} />
          </div>
          <div>
            <h3 className="text-lg font-bold text-slate-800">Audio Script</h3>
            <p className="text-slate-500 text-sm">Podcast style dialog.</p>
          </div>
        </div>
        
        <div className="flex-1 bg-slate-50 border border-slate-100 rounded-lg p-4 overflow-y-auto mb-4 font-mono text-sm text-slate-700 whitespace-pre-wrap">
          {audioScript ? audioScript : <span className="text-slate-400 italic">Script not generated yet...</span>}
        </div>

        {audioScript ? (
          <div className="flex gap-2">
            <button 
              onClick={() => downloadText(audioScript, `audio-script-${language}.txt`)}
              className="flex-1 flex items-center justify-center gap-2 py-2 bg-pink-600 text-white hover:bg-pink-700 rounded-lg text-sm font-medium transition-colors shadow-sm"
            >
              <Download size={14} /> Download (.txt)
            </button>
            <button 
              onClick={() => setAudioScript(null)} 
              className="px-3 py-2 text-slate-400 hover:text-slate-600 text-sm"
            >
              Reset
            </button>
          </div>
        ) : (
          <button
            onClick={handleGenerateAudioScript}
            disabled={loadingAudio}
            className="w-full py-3 bg-pink-600 text-white rounded-lg hover:bg-pink-700 disabled:opacity-50 flex items-center justify-center gap-2 font-medium shadow-sm"
          >
            {loadingAudio ? <Loader size={18} className="animate-spin" /> : <FileText size={18} />}
            Generate Script
          </button>
        )}
      </div>

      {/* Video Script Section */}
      <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex flex-col h-[600px]">
        <div className="flex items-center gap-4 mb-4">
          <div className="w-12 h-12 bg-purple-100 text-purple-600 rounded-lg flex items-center justify-center">
            <Video size={24} />
          </div>
          <div>
            <h3 className="text-lg font-bold text-slate-800">Video Storyboard</h3>
            <p className="text-slate-500 text-sm">Scene-by-scene outline.</p>
          </div>
        </div>

        <div className="flex-1 bg-slate-50 border border-slate-100 rounded-lg p-4 overflow-y-auto mb-4 font-mono text-sm text-slate-700 whitespace-pre-wrap">
          {videoScript ? videoScript : <span className="text-slate-400 italic">Script not generated yet...</span>}
        </div>
        
        {videoScript ? (
          <div className="flex gap-2">
            <button 
              onClick={() => downloadText(videoScript, `video-storyboard-${language}.txt`)}
              className="flex-1 flex items-center justify-center gap-2 py-2 bg-purple-600 text-white hover:bg-purple-700 rounded-lg text-sm font-medium transition-colors shadow-sm"
            >
              <Download size={14} /> Download (.txt)
            </button>
            <button 
              onClick={() => setVideoScript(null)} 
              className="px-3 py-2 text-slate-400 hover:text-slate-600 text-sm"
            >
              Reset
            </button>
          </div>
        ) : (
          <button
            onClick={handleGenerateVideoScript}
            disabled={loadingVideo}
            className="w-full py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 disabled:opacity-50 flex items-center justify-center gap-2 font-medium shadow-sm"
          >
             {loadingVideo ? <Loader size={18} className="animate-spin" /> : <FileText size={18} />}
             Generate Storyboard
          </button>
        )}
      </div>

      {/* AI Visual Section */}
      <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex flex-col h-[600px]">
        <div className="flex items-center gap-4 mb-4">
          <div className="w-12 h-12 bg-teal-100 text-teal-600 rounded-lg flex items-center justify-center">
            <ImageIcon size={24} />
          </div>
          <div>
            <h3 className="text-lg font-bold text-slate-800">AI Visual Infographic</h3>
            <p className="text-slate-500 text-sm">Generated by Imagen.</p>
          </div>
        </div>

        <div className="flex-1 bg-slate-50 border border-slate-100 rounded-lg overflow-hidden mb-4 relative flex items-center justify-center">
          {infographicImage ? (
            <img 
              src={`data:image/png;base64,${infographicImage}`} 
              alt="Generated Infographic" 
              className="w-full h-full object-contain"
            />
          ) : (
            <span className="text-slate-400 italic text-center p-4">
              {loadingImage ? "Generating visual..." : "Image not generated yet..."}
            </span>
          )}
        </div>
        
        {infographicImage ? (
          <div className="flex gap-2">
            <button 
              onClick={() => downloadImage(infographicImage, `infographic-visual.png`)}
              className="flex-1 flex items-center justify-center gap-2 py-2 bg-teal-600 text-white hover:bg-teal-700 rounded-lg text-sm font-medium transition-colors shadow-sm"
            >
              <Download size={14} /> Download (.png)
            </button>
            <button 
              onClick={() => setInfographicImage(null)} 
              className="px-3 py-2 text-slate-400 hover:text-slate-600 text-sm"
            >
              Reset
            </button>
          </div>
        ) : (
          <button
            onClick={handleGenerateImage}
            disabled={loadingImage}
            className="w-full py-3 bg-teal-600 text-white rounded-lg hover:bg-teal-700 disabled:opacity-50 flex items-center justify-center gap-2 font-medium shadow-sm"
          >
             {loadingImage ? <Loader size={18} className="animate-spin" /> : <ImageIcon size={18} />}
             Generate Visual
          </button>
        )}
      </div>

    </div>
  );
};

export default MediaGenerator;
