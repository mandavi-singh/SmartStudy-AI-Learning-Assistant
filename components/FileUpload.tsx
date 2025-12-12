import React, { useCallback, useState } from 'react';
import { Upload, FileType, AlertCircle, Video } from 'lucide-react';
import { UploadedFile, Language } from '../types';

interface FileUploadProps {
  onFileSelect: (file: UploadedFile, language: Language) => void;
  isLoading: boolean;
}

const LANGUAGES: Language[] = ['English', 'Spanish', 'French', 'German', 'Chinese', 'Japanese', 'Portuguese', 'Hindi', 'Arabic'];

const FileUpload: React.FC<FileUploadProps> = ({ onFileSelect, isLoading }) => {
  const [selectedLanguage, setSelectedLanguage] = useState<Language>('English');

  const handleFileChange = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // Size check (20MB limit for Gemini API inline data)
    if (file.size > 20 * 1024 * 1024) {
      alert("File too large. Please upload files under 20MB for this web demo.");
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      const result = e.target?.result as string;
      const base64Data = result.split(',')[1];
      
      onFileSelect({
        name: file.name,
        type: file.type,
        data: base64Data
      }, selectedLanguage);
    };
    reader.readAsDataURL(file);
  }, [onFileSelect, selectedLanguage]);

  return (
    <div className="flex flex-col items-center w-full max-w-xl mx-auto mt-10">
      
      <div className="w-full mb-6 flex items-center justify-between bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
        <span className="text-slate-700 font-medium">Output Language:</span>
        <select 
          value={selectedLanguage}
          onChange={(e) => setSelectedLanguage(e.target.value as Language)}
          className="bg-slate-50 border border-slate-200 rounded-lg px-4 py-2 text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          disabled={isLoading}
        >
          {LANGUAGES.map(lang => (
            <option key={lang} value={lang}>{lang}</option>
          ))}
        </select>
      </div>

      <div className="flex flex-col items-center justify-center p-12 border-2 border-dashed border-slate-300 rounded-2xl bg-white hover:bg-slate-50 transition-colors shadow-sm w-full">
        <div className="relative group cursor-pointer w-full flex flex-col items-center">
          <input 
            type="file" 
            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer disabled:cursor-not-allowed"
            onChange={handleFileChange}
            accept="image/*,application/pdf,video/mp4,video/mpeg,video/webm,video/quicktime"
            disabled={isLoading}
          />
          <div className="flex flex-col items-center gap-4">
            <div className="p-4 bg-indigo-50 text-indigo-600 rounded-full group-hover:bg-indigo-100 transition-colors">
              <Upload size={48} />
            </div>
            <div className="text-center">
              <h3 className="text-lg font-semibold text-slate-700">
                {isLoading ? "Processing..." : "Click to upload or drag and drop"}
              </h3>
              <p className="text-slate-500 mt-2 text-sm">
                Supports Video (mp4, mov), PDF, and Images
              </p>
              <p className="text-xs text-slate-400 mt-1">Max file size: 20MB (Gemini Limit)</p>
            </div>
          </div>
        </div>
        
        <div className="mt-8 grid grid-cols-3 gap-4 w-full">
          <div className="flex flex-col items-center gap-2 p-3 bg-slate-50 rounded-lg">
            <FileType className="text-orange-500" size={24} />
            <span className="text-xs font-medium text-slate-600">PDF Docs</span>
          </div>
          <div className="flex flex-col items-center gap-2 p-3 bg-slate-50 rounded-lg">
            <FileType className="text-blue-500" size={24} />
            <span className="text-xs font-medium text-slate-600">Images</span>
          </div>
          <div className="flex flex-col items-center gap-2 p-3 bg-slate-50 rounded-lg">
            <Video className="text-purple-500" size={24} />
            <span className="text-xs font-medium text-slate-600">Lecture Videos</span>
          </div>
        </div>

        <div className="mt-6 flex items-start gap-2 text-slate-400 bg-yellow-50 p-3 rounded text-xs border border-yellow-100 max-w-md text-left">
          <AlertCircle size={14} className="mt-0.5 text-yellow-600 shrink-0" />
          <span className="text-yellow-700">
            The AI will extract text/video context and generate study materials in {selectedLanguage}.
          </span>
        </div>
      </div>
    </div>
  );
};

export default FileUpload;
