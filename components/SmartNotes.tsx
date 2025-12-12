
import React, { useEffect, useRef } from 'react';
import { BookOpen } from 'lucide-react';

interface SmartNotesProps {
  content: string;
}

// Helper to format text segments (Bold, Italic) while preserving Math delimiters
export const formatRichText = (text: string): React.ReactNode[] => {
  // 1. Split by LaTeX delimiters: \[ ... \] or \( ... \) or $$ ... $$
  const parts = text.split(/(\$\$[\s\S]*?\$\$|\\\[[\s\S]*?\\\]|\\\([\s\S]*?\\\))/g);

  return parts.map((part, index) => {
    // Check if this part is LaTeX
    if (part.startsWith('$$') || part.startsWith('\\[') || part.startsWith('\\(')) {
      return <span key={index} className="latex-math">{part}</span>;
    }

    // Process Bold (**text**) within text segments
    const subParts = part.split(/(\*\*.*?\*\*)/g);
    return (
      <span key={index}>
        {subParts.map((sub, i) => {
          if (sub.startsWith('**') && sub.endsWith('**')) {
            return <strong key={i} className="font-bold text-indigo-900 bg-indigo-50/50 px-0.5 rounded">{sub.slice(2, -2)}</strong>;
          }
          return sub;
        })}
      </span>
    );
  });
};

const SmartNotes: React.FC<SmartNotesProps> = ({ content }) => {
  const containerRef = useRef<HTMLDivElement>(null);

  // Trigger KaTeX auto-render after content updates
  useEffect(() => {
    if (containerRef.current && (window as any).renderMathInElement) {
      try {
        (window as any).renderMathInElement(containerRef.current, {
          delimiters: [
            { left: '$$', right: '$$', display: true },
            { left: '\\[', right: '\\]', display: true },
            { left: '\\(', right: '\\)', display: false }
          ],
          throwOnError: false,
          strict: false, // Set to false to disable Quirks Mode check and warnings
          trust: true,
          errorCallback: (msg: string, err: any) => {
             // Suppress console errors
          }
        });
      } catch (e) {
        console.error("KaTeX rendering failed:", e);
      }
    }
  }, [content]);

  const parseMarkdown = (text: string) => {
    return text.split('\n').map((line, index) => {
      // Headers
      if (line.startsWith('### ')) return <h3 key={index} className="text-xl font-bold text-slate-800 mt-6 mb-3 flex items-center gap-2">{formatRichText(line.replace('### ', ''))}</h3>;
      if (line.startsWith('## ')) return <h2 key={index} className="text-2xl font-bold text-slate-800 mt-8 mb-4 border-b pb-2 border-slate-200">{formatRichText(line.replace('## ', ''))}</h2>;
      if (line.startsWith('# ')) return <h1 key={index} className="text-3xl font-extrabold text-slate-900 mt-2 mb-6">{formatRichText(line.replace('# ', ''))}</h1>;
      
      // List items
      if (line.startsWith('- ') || line.startsWith('* ')) {
        return <li key={index} className="ml-4 mb-2 pl-2 border-l-2 border-indigo-200 text-slate-700 leading-relaxed">{formatRichText(line.replace(/^[-*] /, ''))}</li>;
      }
      
      // Numbered lists
      if (line.match(/^\d+\. /)) {
        return <div key={index} className="ml-4 mb-2 font-medium text-slate-800">{formatRichText(line)}</div>;
      }
      
      // Horizontal Rule
      if (line.trim() === '---') return <hr key={index} className="my-6 border-slate-200" />;

      // Empty lines
      if (line.trim() === '') return <div key={index} className="h-2"></div>;

      // Regular Paragraphs
      return (
        <p key={index} className="mb-3 leading-relaxed text-slate-700">
          {formatRichText(line)}
        </p>
      );
    });
  };

  return (
    <div className="max-w-4xl mx-auto bg-white p-8 rounded-xl shadow-sm border border-slate-200">
      <div className="flex items-center gap-3 mb-8 pb-4 border-b border-slate-100">
        <div className="p-2 bg-indigo-100 text-indigo-600 rounded-lg">
          <BookOpen size={24} />
        </div>
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Smart Notes</h2>
          <p className="text-slate-500 text-sm">AI-generated summary and key concepts</p>
        </div>
      </div>
      <article ref={containerRef} className="prose prose-slate max-w-none prose-headings:font-bold prose-p:text-slate-600">
        {parseMarkdown(content)}
      </article>
    </div>
  );
};

export default SmartNotes;
