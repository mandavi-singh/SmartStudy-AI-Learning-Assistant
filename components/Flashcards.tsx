import React, { useState } from 'react';
import { Flashcard } from '../types';
import { RotateCcw, ChevronLeft, ChevronRight } from 'lucide-react';

interface FlashcardsProps {
  cards: Flashcard[];
}

const Flashcards: React.FC<FlashcardsProps> = ({ cards }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);

  const handleNext = () => {
    setIsFlipped(false);
    setCurrentIndex((prev) => (prev + 1) % cards.length);
  };

  const handlePrev = () => {
    setIsFlipped(false);
    setCurrentIndex((prev) => (prev - 1 + cards.length) % cards.length);
  };

  return (
    <div className="max-w-2xl mx-auto flex flex-col items-center">
      <div className="mb-6 flex justify-between w-full items-center">
        <h2 className="text-2xl font-bold text-slate-800">Flashcards</h2>
        <span className="text-slate-500 font-medium">
          {currentIndex + 1} / {cards.length}
        </span>
      </div>

      <div 
        className="relative w-full aspect-[3/2] cursor-pointer perspective-1000"
        onClick={() => setIsFlipped(!isFlipped)}
      >
        <div className={`w-full h-full transition-all duration-500 transform-style-3d relative ${isFlipped ? 'rotate-y-180' : ''}`} style={{ transformStyle: 'preserve-3d', transform: isFlipped ? 'rotateY(180deg)' : 'rotateY(0deg)' }}>
          
          {/* Front */}
          <div className="absolute inset-0 backface-hidden bg-white border-2 border-indigo-100 rounded-2xl shadow-lg flex flex-col items-center justify-center p-8 text-center" style={{ backfaceVisibility: 'hidden' }}>
            <span className="absolute top-4 left-4 text-xs font-bold text-indigo-400 uppercase tracking-wider">Question</span>
            <p className="text-xl md:text-2xl font-semibold text-slate-800">{cards[currentIndex].front}</p>
            <p className="absolute bottom-4 text-xs text-slate-400">Click to flip</p>
          </div>

          {/* Back */}
          <div className="absolute inset-0 backface-hidden bg-indigo-600 text-white rounded-2xl shadow-lg flex flex-col items-center justify-center p-8 text-center" style={{ backfaceVisibility: 'hidden', transform: 'rotateY(180deg)' }}>
            <span className="absolute top-4 left-4 text-xs font-bold text-indigo-200 uppercase tracking-wider">Answer</span>
            <p className="text-lg md:text-xl font-medium leading-relaxed">{cards[currentIndex].back}</p>
          </div>

        </div>
      </div>

      <div className="flex items-center gap-6 mt-8">
        <button 
          onClick={handlePrev}
          className="p-3 rounded-full bg-white border border-slate-200 text-slate-600 hover:bg-slate-50 transition-colors shadow-sm"
        >
          <ChevronLeft size={24} />
        </button>
        
        <button 
          onClick={() => setIsFlipped(!isFlipped)}
          className="flex items-center gap-2 px-6 py-3 bg-indigo-100 text-indigo-700 rounded-full font-medium hover:bg-indigo-200 transition-colors"
        >
          <RotateCcw size={18} />
          Flip Card
        </button>

        <button 
          onClick={handleNext}
          className="p-3 rounded-full bg-white border border-slate-200 text-slate-600 hover:bg-slate-50 transition-colors shadow-sm"
        >
          <ChevronRight size={24} />
        </button>
      </div>
    </div>
  );
};

export default Flashcards;
