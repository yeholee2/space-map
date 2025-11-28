
import React from 'react';
import { X, ExternalLink, Star } from 'lucide-react';

interface Policy {
  id: number;
  title: string;
  description: string;
  isBest?: boolean;
}

interface PolicyModalProps {
  isOpen: boolean;
  onClose: () => void;
  policies: Policy[];
}

export const PolicyModal: React.FC<PolicyModalProps> = ({ isOpen, onClose, policies }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity duration-300"
        onClick={onClose}
      />

      {/* Modal Content */}
      <div className="
        relative w-full max-w-lg bg-[#1a1a2e]/90 backdrop-blur-2xl
        border border-white/10 rounded-3xl shadow-[0_0_50px_rgba(51,178,160,0.3)]
        overflow-hidden flex flex-col max-h-[80vh]
        animate-in fade-in zoom-in-95 duration-300
      ">
        {/* Header */}
        <div className="p-6 border-b border-white/10 flex justify-between items-center bg-white/5">
          <div>
            <h2 className="text-2xl font-bold text-white flex items-center gap-2">
              <span className="text-[#71D3CC]">★</span> 수집된 정책
            </h2>
            <p className="text-white/40 text-sm mt-1">총 {policies.length}개의 정책을 발견했습니다.</p>
          </div>
          <button onClick={onClose} className="p-2 text-white/50 hover:text-white hover:bg-white/10 rounded-full transition-colors">
            <X size={24} />
          </button>
        </div>

        {/* Scrollable List */}
        <div className="p-6 overflow-y-auto space-y-4 no-scrollbar">
          {policies.map((policy) => (
            <div 
              key={policy.id}
              className={`
                group relative p-4 rounded-xl border transition-all duration-300
                ${policy.isBest 
                  ? 'bg-[#71D3CC]/10 border-[#71D3CC]/40 shadow-[0_0_15px_rgba(113,211,204,0.1)]' 
                  : 'bg-white/5 border-white/5 hover:bg-white/10 hover:border-white/20'
                }
              `}
            >
              {policy.isBest && (
                <div className="absolute -top-2 -right-2 bg-[#71D3CC] text-black text-[10px] font-bold px-2 py-0.5 rounded-full shadow-lg">
                  버디픽
                </div>
              )}
              
              <div className="flex justify-between items-start mb-2">
                <h3 className={`text-lg font-medium transition-colors ${policy.isBest ? 'text-[#71D3CC]' : 'text-white group-hover:text-yellow-200'}`}>
                  {policy.title}
                </h3>
                <ExternalLink size={16} className="text-white/20 group-hover:text-white/60" />
              </div>
              
              <p className="text-sm text-white/60 leading-relaxed">
                {policy.description}
              </p>
            </div>
          ))}
        </div>

        {/* Footer */}
        <div className="p-4 bg-black/20 border-t border-white/5 text-center">
          <button 
            onClick={onClose}
            className="text-sm text-[#71D3CC] hover:text-[#5bc1b9] font-medium tracking-wide transition-colors"
          >
            닫기
          </button>
        </div>
      </div>
    </div>
  );
};
