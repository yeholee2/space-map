
import React from 'react';
import { Home, Briefcase, Coins, Lightbulb, Heart, GraduationCap } from 'lucide-react';

interface VirtualPadProps {
  isVisible: boolean;
  onSelect: (category: string) => void;
}

const CATEGORIES = [
  { label: '주거', icon: Home, keyword: '주거' },
  { label: '취업', icon: Briefcase, keyword: '취업' },
  { label: '금융', icon: Coins, keyword: '금융' },
  { label: '창업', icon: Lightbulb, keyword: '창업' },
  { label: '복지', icon: Heart, keyword: '복지' },
  { label: '교육', icon: GraduationCap, keyword: '교육' },
];

export const VirtualPad: React.FC<VirtualPadProps> = ({ isVisible, onSelect }) => {
  return (
    <div 
      className={`
        absolute top-full mt-6 left-0 w-full flex justify-center
        transition-all duration-500 ease-[cubic-bezier(0.34,1.56,0.64,1)]
        z-50
        ${isVisible 
          ? 'opacity-100 translate-y-0 scale-100 pointer-events-auto' 
          : 'opacity-0 -translate-y-4 scale-95 pointer-events-none'
        }
      `}
    >
      <div className="
        grid grid-cols-3 gap-3 p-4
        bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl
        shadow-[0_10px_40px_rgba(0,0,0,0.3)]
      ">
        {CATEGORIES.map((cat) => (
          <button
            key={cat.label}
            onClick={(e) => {
              e.preventDefault();
              onSelect(cat.keyword);
            }}
            onMouseDown={(e) => e.preventDefault()} // Prevent input blur
            className="
              flex flex-col items-center justify-center gap-2 w-20 h-20 rounded-xl
              bg-white/5 border border-white/5 text-white/70
              transition-all duration-300
              hover:bg-[#33B2A0]/20 hover:border-[#33B2A0]/40 hover:text-white hover:scale-105
              active:scale-95
            "
          >
            <cat.icon size={20} />
            <span className="text-xs font-medium">{cat.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
};
