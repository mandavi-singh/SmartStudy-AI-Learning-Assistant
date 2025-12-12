
import React, { useState, useEffect, useRef } from 'react';
import { QuizQuestion } from '../types';
import { CheckCircle, XCircle, HelpCircle, ArrowRight, RefreshCcw } from 'lucide-react';
import { formatRichText } from './SmartNotes';

interface QuizProps {
  questions: QuizQuestion[];
}

const Quiz: React.FC<QuizProps> = ({ questions }) => {
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [showResult, setShowResult] = useState(false);
  const [score, setScore] = useState(0);
  const [completed, setCompleted] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const currentQuestion = questions[currentQuestionIndex];

  // Render LaTeX math when question changes or results are shown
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
          strict: false, // Set to false to disable Quirks Mode check
          trust: true,
          errorCallback: () => {} // Suppress errors
        });
      } catch (e) {
        console.error("KaTeX error:", e);
      }
    }
  }, [currentQuestionIndex, showResult]);

  const handleOptionClick = (index: number) => {
    if (showResult) return;
    setSelectedOption(index);
  };

  const handleSubmit = () => {
    if (selectedOption === null) return;
    
    const isCorrect = selectedOption === currentQuestion.correctAnswer;
    if (isCorrect) {
      setScore(s => s + 1);
    }
    setShowResult(true);
  };

  const handleNext = () => {
    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex(prev => prev + 1);
      setSelectedOption(null);
      setShowResult(false);
    } else {
      setCompleted(true);
    }
  };

  const handleRestart = () => {
    setCurrentQuestionIndex(0);
    setSelectedOption(null);
    setShowResult(false);
    setScore(0);
    setCompleted(false);
  };

  if (completed) {
    return (
      <div className="flex flex-col items-center justify-center p-12 bg-white rounded-xl shadow-sm border border-slate-200 text-center">
        <div className="w-24 h-24 bg-indigo-100 rounded-full flex items-center justify-center mb-6">
          <span className="text-4xl font-bold text-indigo-600">{Math.round((score / questions.length) * 100)}%</span>
        </div>
        <h2 className="text-2xl font-bold text-slate-800 mb-2">Quiz Completed!</h2>
        <p className="text-slate-500 mb-8">You answered {score} out of {questions.length} questions correctly.</p>
        <button 
          onClick={handleRestart}
          className="flex items-center gap-2 px-6 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors font-medium"
        >
          <RefreshCcw size={20} />
          Retake Quiz
        </button>
      </div>
    );
  }

  if (!currentQuestion) return <div>No questions available.</div>;

  return (
    <div className="max-w-2xl mx-auto" ref={containerRef}>
      {/* Progress Bar */}
      <div className="w-full bg-slate-200 h-2 rounded-full mb-8">
        <div 
          className="bg-indigo-600 h-2 rounded-full transition-all duration-300" 
          style={{ width: `${((currentQuestionIndex) / questions.length) * 100}%` }}
        ></div>
      </div>

      <div className="bg-white p-8 rounded-xl shadow-sm border border-slate-200">
        <div className="flex justify-between items-start mb-6">
          <h3 className="text-xl font-bold text-slate-800">Question {currentQuestionIndex + 1}</h3>
          <span className="text-sm font-medium text-slate-400 bg-slate-100 px-3 py-1 rounded-full">
            {currentQuestionIndex + 1}/{questions.length}
          </span>
        </div>
        
        <div className="text-lg text-slate-700 mb-8 font-medium leading-relaxed">
          {formatRichText(currentQuestion.question)}
        </div>

        <div className="space-y-3">
          {currentQuestion.options.map((option, idx) => {
            let itemClass = "w-full p-4 text-left rounded-lg border-2 transition-all flex justify-between items-center ";
            
            if (showResult) {
              if (idx === currentQuestion.correctAnswer) {
                itemClass += "border-emerald-500 bg-emerald-50 text-emerald-800";
              } else if (idx === selectedOption) {
                itemClass += "border-red-500 bg-red-50 text-red-800";
              } else {
                itemClass += "border-slate-100 bg-slate-50 opacity-50";
              }
            } else {
              if (idx === selectedOption) {
                itemClass += "border-indigo-600 bg-indigo-50 text-indigo-900 shadow-sm";
              } else {
                itemClass += "border-slate-100 hover:border-indigo-200 hover:bg-slate-50 text-slate-600";
              }
            }

            return (
              <button 
                key={idx}
                onClick={() => handleOptionClick(idx)}
                disabled={showResult}
                className={itemClass}
              >
                <span className="font-medium">{formatRichText(option)}</span>
                {showResult && idx === currentQuestion.correctAnswer && <CheckCircle size={20} className="text-emerald-500 flex-shrink-0 ml-2" />}
                {showResult && idx === selectedOption && idx !== currentQuestion.correctAnswer && <XCircle size={20} className="text-red-500 flex-shrink-0 ml-2" />}
              </button>
            );
          })}
        </div>

        {/* Explanation & Action Buttons */}
        <div className="mt-8 pt-6 border-t border-slate-100 flex flex-col sm:flex-row justify-between items-center gap-4">
          <div className="flex-1 w-full">
             {showResult && (
               <div className="text-sm text-slate-600 bg-blue-50 p-4 rounded-lg border border-blue-100 animate-fadeIn">
                 <div className="flex items-center gap-2 mb-2 text-blue-700 font-semibold">
                   <HelpCircle size={16} /> Explanation
                 </div>
                 <div className="leading-relaxed">
                   {formatRichText(currentQuestion.explanation)}
                 </div>
               </div>
             )}
          </div>
          
          <div className="shrink-0 w-full sm:w-auto">
            {!showResult ? (
              <button 
                onClick={handleSubmit}
                disabled={selectedOption === null}
                className="w-full sm:w-auto px-6 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed font-medium transition-colors"
              >
                Submit Answer
              </button>
            ) : (
              <button 
                onClick={handleNext}
                className="w-full sm:w-auto flex items-center justify-center gap-2 px-6 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 font-medium transition-colors"
              >
                {currentQuestionIndex === questions.length - 1 ? "Finish Quiz" : "Next Question"}
                <ArrowRight size={18} />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Quiz;
