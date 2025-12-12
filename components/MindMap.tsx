import React from 'react';
import { MindMapNode } from '../types';
import { Network } from 'lucide-react';

interface MindMapProps {
  data: MindMapNode;
}

const Node: React.FC<{ node: MindMapNode; depth?: number; isLast?: boolean }> = ({ node, depth = 0, isLast = true }) => {
  const hasChildren = node.children && node.children.length > 0;
  
  // Dynamic coloring based on depth
  const getBgColor = (d: number) => {
    const colors = ['bg-indigo-600', 'bg-blue-500', 'bg-teal-500', 'bg-emerald-500', 'bg-slate-400'];
    return colors[Math.min(d, colors.length - 1)];
  };

  return (
    <div className="flex flex-col relative">
       {/* Node Content */}
      <div className="flex items-center">
         {/* Connecting Line from Parent (Horizontal) */}
        {depth > 0 && (
          <div className="w-8 h-px bg-slate-300 mr-2 flex-shrink-0"></div>
        )}
        
        <div className={`
          flex items-center px-4 py-2 rounded-lg shadow-sm border border-slate-200 
          ${depth === 0 ? 'bg-indigo-600 text-white' : 'bg-white text-slate-700'}
          transition-all hover:shadow-md hover:scale-[1.02]
          min-w-[150px] max-w-[300px] z-10
        `}>
          {depth === 0 && <Network size={16} className="mr-2 text-indigo-200" />}
          <span className={`font-medium ${depth === 0 ? 'text-lg' : 'text-sm'}`}>{node.name}</span>
        </div>
      </div>

      {/* Children Container */}
      {hasChildren && (
        <div className="flex flex-col ml-[20px] relative border-l border-slate-300 my-2">
          {node.children!.map((child, index) => (
             <div key={index} className="pl-8 py-2 relative">
                {/* Horizontal connector to child */}
                <div className="absolute left-0 top-1/2 w-8 h-px bg-slate-300 -translate-y-1/2"></div>
                <Node node={child} depth={depth + 1} isLast={index === node.children!.length - 1} />
             </div>
          ))}
        </div>
      )}
    </div>
  );
};

const MindMap: React.FC<MindMapProps> = ({ data }) => {
  return (
    <div className="w-full h-full bg-slate-50 p-8 rounded-xl border border-slate-200 overflow-auto min-h-[600px]">
      <div className="inline-block min-w-full">
         <Node node={data} />
      </div>
    </div>
  );
};

export default MindMap;