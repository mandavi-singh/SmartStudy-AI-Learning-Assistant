import React, { useState } from 'react';
import { BookText, BrainCircuit, LayoutDashboard, PenTool, UploadCloud, ChevronRight, GraduationCap, Layers, Image as ImageIcon, FileText, MonitorPlay, Layout } from 'lucide-react';
import { UploadedFile, GeneratedContent, ProcessingStatus, TabView, Language } from './types';
import * as GeminiService from './services/geminiService';
import FileUpload from './components/FileUpload';
import SmartNotes from './components/SmartNotes';
import MindMap from './components/MindMap';
import Quiz from './components/Quiz';
import StudyPlan from './components/StudyPlan';
import Flashcards from './components/Flashcards';
import Slides from './components/Slides';
import Infographic from './components/Infographic';
import MediaGenerator from './components/MediaGenerator';

const App: React.FC = () => {
  const [currentTab, setCurrentTab] = useState<TabView>('upload');
  const [status, setStatus] = useState<ProcessingStatus>('idle');
  const [progressMessage, setProgressMessage] = useState('');
  const [uploadedFile, setUploadedFile] = useState<UploadedFile | null>(null);
  const [content, setContent] = useState<GeneratedContent | null>(null);
  const [selectedLanguage, setSelectedLanguage] = useState<Language>('English');

  const handleFileSelect = async (file: UploadedFile, language: Language) => {
    setUploadedFile(file);
    setSelectedLanguage(language);
    setStatus('analyzing');
    setProgressMessage('Initializing analysis...');
    
    try {
      const result = await GeminiService.analyzeDocument(file.data, file.type, language, (msg) => {
        setProgressMessage(msg);
      });
      setContent(result);
      setStatus('complete');
      setCurrentTab('notes');
    } catch (error) {
      console.error(error);
      setStatus('error');
      setProgressMessage('Failed to analyze content. Please try again or use a smaller file.');
    }
  };

  const NavButton = ({ tab, icon: Icon, label }: { tab: TabView; icon: any; label: string }) => (
    <button
      onClick={() => content && setCurrentTab(tab)}
      disabled={!content}
      className={`
        flex items-center gap-3 px-4 py-3 w-full rounded-xl transition-all duration-200
        ${currentTab === tab 
          ? 'bg-indigo-600 text-white shadow-md shadow-indigo-200' 
          : 'text-slate-600 hover:bg-slate-100'}
        ${!content ? 'opacity-50 cursor-not-allowed' : ''}
      `}
    >
      <Icon size={20} />
      <span className="font-medium">{label}</span>
      {currentTab === tab && <ChevronRight size={16} className="ml-auto opacity-80" />}
    </button>
  );

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col md:flex-row">
      {/* Sidebar */}
      <aside className="w-full md:w-72 bg-white border-r border-slate-200 flex flex-col h-auto md:h-screen sticky top-0 z-20">
        <div className="p-6 border-b border-slate-100">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center text-white shadow-lg shadow-indigo-200">
              <GraduationCap size={24} />
            </div>
            <div>
              <h1 className="text-xl font-bold text-slate-900 tracking-tight">SmartStudy</h1>
              <p className="text-xs text-indigo-600 font-medium">AI Learning Assistant</p>
            </div>
          </div>
        </div>

        <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
          <div className="mb-6 px-4">
             <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Menu</p>
             <button
                onClick={() => {
                  setCurrentTab('upload');
                  setContent(null);
                  setUploadedFile(null);
                  setStatus('idle');
                }}
                className={`
                  flex items-center gap-3 px-4 py-3 w-full rounded-xl transition-all duration-200 mb-2
                  ${currentTab === 'upload' 
                    ? 'bg-indigo-50 text-indigo-700 border border-indigo-100' 
                    : 'text-slate-600 hover:bg-slate-100'}
                `}
              >
                <UploadCloud size={20} />
                <span className="font-medium">New Upload</span>
              </button>
          </div>

          <div className="px-4">
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Study Materials</p>
            <NavButton tab="notes" icon={BookText} label="Smart Notes" />
            <NavButton tab="flashcards" icon={Layers} label="Flashcards" />
            <NavButton tab="mindmap" icon={BrainCircuit} label="Mind Map" />
            <NavButton tab="slides" icon={MonitorPlay} label="Slide Deck" />
            <NavButton tab="infographic" icon={Layout} label="Infographic" />
            <NavButton tab="quiz" icon={PenTool} label="Quiz" />
          </div>

          <div className="px-4 mt-6">
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Exports & Media</p>
            <NavButton tab="plan" icon={LayoutDashboard} label="Study Plan" />
            <NavButton tab="report" icon={FileText} label="Detailed Report" />
            <NavButton tab="media" icon={FileText} label="Scripts & Storyboards" />
          </div>
        </nav>

        {uploadedFile && (
           <div className="p-4 border-t border-slate-100 bg-slate-50">
             <div className="flex items-center gap-3 p-3 bg-white border border-slate-200 rounded-lg shadow-sm">
               <div className="w-8 h-8 rounded bg-indigo-100 flex items-center justify-center text-indigo-600 font-bold text-xs uppercase">
                 {uploadedFile.type.split('/')[1]?.slice(0, 3) || 'FIL'}
               </div>
               <div className="overflow-hidden">
                 <p className="text-sm font-medium text-slate-700 truncate">{uploadedFile.name}</p>
                 <p className="text-xs text-slate-400">{selectedLanguage}</p>
               </div>
             </div>
           </div>
        )}
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto h-screen bg-slate-50 relative">
        <header className="sticky top-0 z-10 bg-white/80 backdrop-blur-md border-b border-slate-200 px-8 py-4 flex items-center justify-between">
          <h2 className="text-xl font-semibold text-slate-800">
            {currentTab === 'upload' && 'Upload Material'}
            {currentTab === 'notes' && 'Smart Notes'}
            {currentTab === 'mindmap' && 'Interactive Mind Map'}
            {currentTab === 'quiz' && 'Assessment Quiz'}
            {currentTab === 'plan' && 'Personalized Study Plan'}
            {currentTab === 'flashcards' && 'Study Flashcards'}
            {currentTab === 'slides' && 'Presentation Deck'}
            {currentTab === 'infographic' && 'Infographic Designer'}
            {currentTab === 'report' && 'Detailed Report'}
            {currentTab === 'media' && 'Scripts & Storyboards'}
          </h2>
          {status === 'complete' && content && (
             <span className="text-xs font-medium bg-emerald-100 text-emerald-700 px-3 py-1 rounded-full border border-emerald-200 flex items-center gap-1">
               <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
               Analysis Complete
             </span>
          )}
        </header>

        <div className="p-8 pb-20 max-w-7xl mx-auto">
          {status === 'idle' && currentTab === 'upload' && (
            <div className="animate-fadeIn">
               <div className="text-center mb-10">
                 <h2 className="text-3xl font-bold text-slate-900 mb-4">Turn your study materials into mastery</h2>
                 <p className="text-lg text-slate-600 max-w-2xl mx-auto">
                   Upload any lecture video, PDF, or image. Our AI will instantly extract the text and concepts to generate multilingual notes, flashcards, slide outlines, and scripts.
                 </p>
               </div>
               <FileUpload onFileSelect={handleFileSelect} isLoading={false} />
            </div>
          )}

          {status === 'analyzing' && (
            <div className="flex flex-col items-center justify-center h-[60vh] animate-pulse">
              <div className="relative w-24 h-24 mb-8">
                <div className="absolute inset-0 border-4 border-slate-200 rounded-full"></div>
                <div className="absolute inset-0 border-4 border-indigo-600 rounded-full border-t-transparent animate-spin"></div>
                <BrainCircuit className="absolute inset-0 m-auto text-indigo-600" size={32} />
              </div>
              <h3 className="text-2xl font-bold text-slate-800 mb-2">Analyzing your content</h3>
              <p className="text-slate-500">{progressMessage}</p>
              <div className="mt-8 flex gap-2">
                 <span className="w-2 h-2 bg-indigo-600 rounded-full animate-bounce"></span>
                 <span className="w-2 h-2 bg-indigo-600 rounded-full animate-bounce delay-100"></span>
                 <span className="w-2 h-2 bg-indigo-600 rounded-full animate-bounce delay-200"></span>
              </div>
            </div>
          )}

          {status === 'error' && (
             <div className="flex flex-col items-center justify-center h-[50vh] text-center">
               <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center text-red-600 mb-4">
                 <span className="text-2xl font-bold">!</span>
               </div>
               <h3 className="text-xl font-bold text-slate-800">Something went wrong</h3>
               <p className="text-slate-600 mt-2 mb-6">{progressMessage}</p>
               <button 
                 onClick={() => setStatus('idle')}
                 className="px-6 py-2 bg-slate-800 text-white rounded-lg hover:bg-slate-900"
               >
                 Try Again
               </button>
             </div>
          )}

          {status === 'complete' && content && (
            <div className="animate-fadeIn">
              {currentTab === 'notes' && <SmartNotes content={content.notes} />}
              {currentTab === 'report' && <SmartNotes content={content.report} />} 
              {currentTab === 'mindmap' && <MindMap data={content.mindMap} />}
              {currentTab === 'quiz' && <Quiz questions={content.quiz} />}
              {currentTab === 'plan' && <StudyPlan plan={content.studyPlan} />}
              {currentTab === 'flashcards' && <Flashcards cards={content.flashcards} />}
              {currentTab === 'slides' && <Slides slides={content.slides} />}
              {currentTab === 'infographic' && (
                <Infographic 
                  topic={content.mindMap.name} 
                  language={selectedLanguage}
                />
              )}
              {currentTab === 'media' && (
                <MediaGenerator 
                  summary={content.summary} 
                  topic={content.mindMap.name} 
                  language={selectedLanguage}
                />
              )}
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default App;