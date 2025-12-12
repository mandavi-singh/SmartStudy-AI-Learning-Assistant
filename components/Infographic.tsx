
import React, { useState, useRef } from 'react';
import { Download, Loader, Image as ImageIcon, Layout, ZoomIn, ZoomOut, RefreshCcw } from 'lucide-react';
import { InfographicData, Language } from '../types';
import * as GeminiService from '../services/geminiService';
// @ts-ignore
import html2canvas from 'html2canvas';

interface InfographicProps {
  topic: string;
  language: Language;
}

// NotebookLM-inspired pastel palette
const PALETTE = [
  { bg: '#E8F0FE', border: '#D2E3FC', text: '#1967D2' }, // Blue
  { bg: '#E6F4EA', border: '#CEEAD6', text: '#137333' }, // Green
  { bg: '#FEF7E0', border: '#FEEFC3', text: '#EA8600' }, // Yellow
  { bg: '#FCE8E6', border: '#FAD2CF', text: '#C5221F' }, // Red
  { bg: '#F3E8FD', border: '#E9D2FD', text: '#9334E6' }, // Purple
  { bg: '#E4F7FB', border: '#CCF0F5', text: '#007B83' }, // Teal
];

const Infographic: React.FC<InfographicProps> = ({ topic, language }) => {
  const [data, setData] = useState<InfographicData | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [scale, setScale] = useState(0.9);
  const printRef = useRef<HTMLDivElement>(null);

  const handleGenerate = async () => {
    setIsLoading(true);
    try {
      const jsonStr = await GeminiService.generateInfographicData(topic, language);
      const cleaned = jsonStr.replace(/```json\n?|\n?```/g, '').trim();
      const parsedData = JSON.parse(cleaned);
      setData(parsedData);
    } catch (error) {
      console.error("Failed to generate infographic:", error);
      alert("Failed to generate infographic map. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleDownload = async () => {
    if (!printRef.current) return;
    
    // Temporarily reset transform scale for clean capture
    const originalTransform = printRef.current.style.transform;
    printRef.current.style.transform = 'scale(1)';
    
    try {
      const canvas = await html2canvas(printRef.current, {
        scale: 3, // Higher resolution
        useCORS: true,
        backgroundColor: '#ffffff',
        logging: false
      });
      
      const link = document.createElement('a');
      link.download = `notebook-mindmap-${topic.slice(0, 20).replace(/[^a-z0-9]/gi, '_')}.png`;
      link.href = canvas.toDataURL('image/png');
      link.click();
    } catch (err) {
      console.error("Download failed:", err);
      alert("Failed to create image.");
    } finally {
      printRef.current.style.transform = originalTransform;
    }
  };

  // --- Layout Calculations ---
  // Using a larger canvas for better spacing
  const CENTER_X = 600;
  const CENTER_Y = 450;
  const RADIUS_L1 = 280; // Distance to main branches
  const RADIUS_L2 = 140; // Distance from L1 to L2

  const getNodePositions = (data: InfographicData) => {
    const branches = data.branches || [];
    const totalBranches = branches.length;
    
    return branches.map((branch, i) => {
      // Angle for the main branch (distribute evenly)
      const angle = (i / totalBranches) * 2 * Math.PI;
      const bx = CENTER_X + Math.cos(angle) * RADIUS_L1;
      const by = CENTER_Y + Math.sin(angle) * RADIUS_L1;
      
      const theme = PALETTE[i % PALETTE.length];

      // Calculate children (L2) positions
      const children = (branch.children || []).map((child, j) => {
        const totalChildren = branch.children?.length || 1;
        // Spread children in a wider arc around the main branch angle
        const spread = 0.7; // Radians
        const offsetAngle = angle - (spread/2) + (j / Math.max(1, totalChildren - 1)) * spread;
        
        // If only 1 child, use main angle
        const finalAngle = totalChildren === 1 ? angle : offsetAngle;
        
        const cx = bx + Math.cos(finalAngle) * RADIUS_L2;
        const cy = by + Math.sin(finalAngle) * RADIUS_L2;
        
        return { ...child, x: cx, y: cy };
      });

      return { ...branch, x: bx, y: by, childrenNodes: children, theme };
    });
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      
      {/* Controls Header */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
            <Layout className="text-indigo-600" size={24} />
            NotebookLM Style Mindmap
          </h2>
          <p className="text-slate-500 text-sm">Generate a clean, auto-organized concept diagram.</p>
        </div>
        
        <div className="flex gap-2">
           {data && (
            <div className="flex items-center gap-2 mr-4 bg-slate-100 rounded-lg px-2">
               <button onClick={() => setScale(s => Math.max(0.4, s - 0.1))} className="p-2 text-slate-500 hover:text-slate-700"><ZoomOut size={16} /></button>
               <span className="text-xs font-mono w-8 text-center">{Math.round(scale * 100)}%</span>
               <button onClick={() => setScale(s => Math.min(1.5, s + 0.1))} className="p-2 text-slate-500 hover:text-slate-700"><ZoomIn size={16} /></button>
            </div>
           )}

          {!data ? (
            <button
              onClick={handleGenerate}
              disabled={isLoading}
              className="px-6 py-2.5 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:opacity-50 flex items-center gap-2 font-medium shadow-sm transition-colors"
            >
              {isLoading ? <Loader size={18} className="animate-spin" /> : <ImageIcon size={18} />}
              Generate Mindmap
            </button>
          ) : (
            <>
              <button
                onClick={handleGenerate}
                disabled={isLoading}
                className="px-4 py-2 bg-slate-100 text-slate-700 rounded-lg hover:bg-slate-200 font-medium transition-colors"
                title="Regenerate"
              >
                <RefreshCcw size={18} />
              </button>
              <button
                onClick={handleDownload}
                className="px-6 py-2.5 bg-slate-900 text-white rounded-lg hover:bg-slate-800 flex items-center gap-2 font-medium shadow-sm transition-colors"
              >
                <Download size={18} />
                Download Mindmap (.png)
              </button>
            </>
          )}
        </div>
      </div>

      {/* Canvas Area */}
      <div className="w-full bg-slate-50 rounded-xl border border-slate-200 overflow-hidden relative flex items-center justify-center min-h-[600px] shadow-inner">
        
        {isLoading && !data && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-white/50 backdrop-blur-sm z-10">
            <Loader size={48} className="text-indigo-600 animate-spin mb-4" />
            <p className="text-indigo-800 font-medium animate-pulse">Organizing concepts...</p>
          </div>
        )}

        {!data && !isLoading && (
           <div className="text-center text-slate-400">
             <Layout size={64} className="mx-auto mb-4 opacity-20" />
             <p>Click "Generate Mindmap" to create a visual diagram.</p>
           </div>
        )}

        {/* The Actual Diagram Container */}
        {data && (
          <div 
            style={{ 
              width: '1200px', 
              height: '900px', 
              transform: `scale(${scale})`,
              transformOrigin: 'center center',
              transition: 'transform 0.2s ease-out'
            }}
            className="shadow-xl relative shrink-0 bg-white"
          >
            <div 
              ref={printRef}
              className="w-full h-full relative overflow-hidden bg-white"
            >
              {/* Subtle Dot Background */}
              <div className="absolute inset-0 opacity-40" 
                  style={{ backgroundImage: 'radial-gradient(#e2e8f0 1.5px, transparent 1.5px)', backgroundSize: '20px 20px' }}>
              </div>

              {/* SVG Connectors Layer */}
              <svg className="absolute inset-0 w-full h-full pointer-events-none" style={{ zIndex: 0 }}>
                {getNodePositions(data).map((branch, i) => (
                  <g key={`lines-${i}`}>
                    {/* Curve from Center to L1 */}
                    <path 
                      d={`M ${CENTER_X} ${CENTER_Y} Q ${(CENTER_X + branch.x)/2} ${branch.y} ${branch.x} ${branch.y}`}
                      fill="none"
                      stroke="#cbd5e1" // Slate-300
                      strokeWidth="1.5"
                      strokeLinecap="round"
                    />
                    
                    {/* Curves from L1 to L2 */}
                    {branch.childrenNodes.map((child, j) => (
                      <path 
                        key={`line-${i}-${j}`}
                        d={`M ${branch.x} ${branch.y} Q ${branch.x} ${(branch.y + child.y)/2} ${child.x} ${child.y}`}
                        fill="none"
                        stroke="#cbd5e1"
                        strokeWidth="1"
                      />
                    ))}
                  </g>
                ))}
              </svg>

              {/* Central Topic Node */}
              <div 
                className="absolute flex items-center justify-center text-center px-8 py-6 rounded-full shadow-sm z-20 border border-slate-200 bg-white"
                style={{ 
                  left: CENTER_X, 
                  top: CENTER_Y, 
                  minWidth: '200px',
                  maxWidth: '300px',
                  transform: 'translate(-50%, -50%)' 
                }}
              >
                <span className="text-slate-900 font-bold text-xl leading-tight">
                  {data.centralTopic}
                </span>
              </div>

              {/* Branch Nodes */}
              {getNodePositions(data).map((branch, i) => (
                <React.Fragment key={`group-${i}`}>
                  
                  {/* Level 1 Nodes (Pills) */}
                  <div 
                    className="absolute flex flex-col items-center justify-center text-center px-6 py-3 rounded-full shadow-sm z-10 transition-transform hover:scale-105 duration-200"
                    style={{ 
                      left: branch.x, 
                      top: branch.y, 
                      backgroundColor: branch.theme.bg,
                      border: `1px solid ${branch.theme.border}`,
                      transform: 'translate(-50%, -50%)',
                      minWidth: '140px',
                      maxWidth: '220px'
                    }}
                  >
                    <span className="font-semibold text-sm leading-tight" style={{ color: branch.theme.text }}>
                      {branch.label}
                    </span>
                  </div>

                  {/* Level 2 Nodes (Small Cards) */}
                  {branch.childrenNodes.map((child, j) => (
                     <div 
                        key={`node-${i}-${j}`}
                        className="absolute flex flex-col items-center justify-center text-center px-3 py-2 rounded-lg z-10 bg-white border border-slate-200 shadow-[0_2px_8px_rgba(0,0,0,0.04)]"
                        style={{ 
                          left: child.x, 
                          top: child.y, 
                          transform: 'translate(-50%, -50%)',
                          minWidth: '100px',
                          maxWidth: '160px'
                        }}
                     >
                       <span className="font-medium text-slate-700 text-xs mb-1 block">
                         {child.label}
                       </span>
                       
                       {/* Level 3 (Keywords) Tags - minimal style */}
                       {child.children && child.children.length > 0 && (
                         <div className="flex flex-wrap justify-center gap-1 mt-1">
                           {child.children.slice(0, 2).map((tag, k) => (
                             <span key={k} className="text-[9px] text-slate-400">
                               • {tag}
                             </span>
                           ))}
                         </div>
                       )}
                     </div>
                  ))}

                </React.Fragment>
              ))}

              {/* Minimal Footer */}
              <div className="absolute bottom-6 right-8 text-slate-300 text-[10px] font-medium tracking-widest uppercase">
                Generated by SmartStudy AI
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Infographic;
