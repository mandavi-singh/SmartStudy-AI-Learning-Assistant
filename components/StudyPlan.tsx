import React from 'react';
import { StudyPlanItem } from '../types';
import { Calendar, Clock, CheckSquare } from 'lucide-react';

interface StudyPlanProps {
  plan: StudyPlanItem[];
}

const StudyPlan: React.FC<StudyPlanProps> = ({ plan }) => {
  return (
    <div className="max-w-4xl mx-auto">
      <div className="bg-indigo-900 text-white p-8 rounded-2xl shadow-lg mb-8 overflow-hidden relative">
        <div className="absolute top-0 right-0 p-12 opacity-10 transform translate-x-1/4 -translate-y-1/4">
           <Calendar size={200} />
        </div>
        <h2 className="text-3xl font-bold mb-4 relative z-10">Your Personalized Study Plan</h2>
        <p className="text-indigo-200 text-lg max-w-2xl relative z-10">
          A structured roadmap to help you master the material effectively. 
          Follow this schedule to retain information better.
        </p>
      </div>

      <div className="relative pl-8 border-l-2 border-slate-200 space-y-12 ml-4">
        {plan.map((item, index) => (
          <div key={index} className="relative group">
            {/* Timeline Dot */}
            <div className="absolute -left-[41px] top-6 w-5 h-5 rounded-full border-4 border-white bg-indigo-600 shadow-md group-hover:scale-125 transition-transform duration-300"></div>
            
            <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 hover:shadow-md transition-shadow">
              <div className="flex flex-col md:flex-row md:items-center justify-between mb-4 gap-4">
                <div>
                   <span className="text-sm font-bold tracking-wider text-indigo-600 uppercase mb-1 block">{item.day}</span>
                   <h3 className="text-xl font-bold text-slate-800">{item.topic}</h3>
                </div>
                <div className="flex items-center gap-2 text-slate-500 bg-slate-50 px-3 py-1.5 rounded-full text-sm font-medium w-fit">
                  <Clock size={16} />
                  <span>{item.duration}</span>
                </div>
              </div>

              <div className="space-y-3">
                {item.activities.map((activity, actIdx) => (
                  <div key={actIdx} className="flex items-start gap-3 p-3 rounded-lg hover:bg-slate-50 transition-colors">
                    <CheckSquare size={18} className="text-emerald-500 mt-0.5 shrink-0" />
                    <span className="text-slate-700">{activity}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default StudyPlan;