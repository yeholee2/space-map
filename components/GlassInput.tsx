
import React, { useState } from 'react';
import { ArrowRight, Search, Mic, RefreshCw, Keyboard, ArrowLeft } from 'lucide-react';

interface GlassInputProps {
  isFocused: boolean;
  onFocusChange: (focused: boolean) => void;
  value: string;
  onChange: (value: string) => void;
  onSubmit?: () => void;
  hasSearchResults?: boolean;
  onRetry?: () => void;
  onToggleKeyboard?: () => void;
  isKeyboardOpen?: boolean;
}

export const GlassInput: React.FC<GlassInputProps> = ({ 
  isFocused, 
  onFocusChange, 
  value, 
  onChange,
  onSubmit,
  hasSearchResults,
  onRetry,
  onToggleKeyboard,
  isKeyboardOpen
}) => {
  const [isHovered, setIsHovered] = useState(false);
  
  // Logic: Active if focused, hovered, or has text. 
  const isActive = (isFocused || isHovered || value.length > 0) && !hasSearchResults;

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && value.length > 0 && onSubmit) {
      onSubmit();
    }
  };

  const handleRetryClick = (e: React.MouseEvent) => {
    if (hasSearchResults && onRetry) {
      e.stopPropagation();
      onRetry();
    }
  };

  return (
    <div 
      className={`
        relative flex items-center justify-center w-full max-w-2xl
        transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)]
      `}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      
      {/* Ambient Glow Layer */}
      <div 
        className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full blur-[80px] pointer-events-none transition-all duration-1000 ease-in-out
          ${(isActive || hasSearchResults) ? 'w-[110%] h-[200%] opacity-60' : 'w-[80%] h-[120%] opacity-20'}
        `}
        style={{
          background: 'radial-gradient(circle, rgba(51, 178, 160, 0.25) 0%, rgba(51, 178, 160, 0.05) 50%, transparent 70%)'
        }}
      />

      {/* Main Glass Container */}
      <div 
        onClick={hasSearchResults ? handleRetryClick : undefined}
        className={`
          relative flex items-center px-6 rounded-full overflow-hidden
          backdrop-blur-3xl backdrop-saturate-150
          transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)]
          ${hasSearchResults ? 'cursor-pointer bg-white/10 hover:bg-white/15 hover:scale-105 active:scale-95' : ''}
          ${
            hasSearchResults
              ? 'w-[180px] h-14 border border-white/20 shadow-[0_10px_30px_rgba(0,0,0,0.3)]'
              : isActive 
                ? 'w-full h-20 bg-gradient-to-br from-white/15 via-white/5 to-transparent border border-white/30 shadow-[0_15px_45px_rgba(0,0,0,0.4),inset_0_0_20px_rgba(255,255,255,0.05)]' 
                : 'w-[420px] h-16 bg-white/5 border border-white/10 shadow-lg opacity-90'
          }
        `}
      >
        
        {/* --- INPUT MODE CONTENT --- */}
        <div className={`
          absolute inset-0 flex items-center px-6 
          transition-all ease-[cubic-bezier(0.16,1,0.3,1)]
          ${hasSearchResults 
            ? 'opacity-0 scale-95 pointer-events-none duration-300 delay-0' 
            : 'opacity-100 scale-100 duration-500 delay-200' 
          }
        `}>
          <Search 
            className={`mr-3 transition-colors duration-300 ${isActive ? 'text-white/80' : 'text-white/40'}`} 
            size={isActive ? 24 : 20} 
          />

          <input
            type="text"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            onFocus={() => onFocusChange(true)}
            onBlur={() => onFocusChange(false)}
            onKeyDown={handleKeyDown}
            placeholder="정책 관련 키워드를 입력해보세요"
            disabled={hasSearchResults}
            className={`
              flex-1 bg-transparent border-none outline-none
              text-white font-light tracking-wide
              selection:bg-[#33B2A0]/40 selection:text-white
              transition-all duration-300
              text-left pl-2
              ${isActive ? 'text-xl placeholder-white/40' : 'text-lg placeholder-white/50 cursor-pointer'}
            `}
          />

          {/* Action Buttons Container */}
          <div className={`flex items-center gap-2 transition-all duration-500 ${isActive ? 'opacity-100 translate-x-0' : 'opacity-0 translate-x-4 pointer-events-none w-0'}`}>
            
            {/* Keyboard Toggle Button */}
            <button
              onClick={onToggleKeyboard}
              onMouseDown={(e) => e.preventDefault()} // Prevent focus loss
              className={`
                p-2 rounded-full transition-all duration-300
                ${isKeyboardOpen ? 'text-[#33B2A0] bg-white/10' : 'text-white/50 hover:text-white hover:bg-white/10'}
              `}
              aria-label="Virtual Keyboard"
            >
              <Keyboard size={20} />
            </button>

            {/* Microphone Button */}
            <button
              className={`
                p-2 rounded-full text-white/50 hover:text-white hover:bg-white/10
                transition-all duration-300
              `}
              aria-label="Voice Input"
            >
              <Mic size={20} />
            </button>

            {/* Submit Button */}
            <button
              onClick={onSubmit}
              className={`
                flex items-center justify-center
                rounded-full
                bg-gradient-to-tr from-[#2da191] to-[#33B2A0]
                text-white
                shadow-[0_4px_15px_rgba(51,178,160,0.4)]
                border border-white/10
                transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]
                hover:shadow-[0_6px_20px_rgba(51,178,160,0.6)] hover:scale-105 active:scale-95
                ${value.length > 0 ? 'w-12 h-12 opacity-100 scale-100 cursor-pointer pointer-events-auto animate-button-pulse' : 'w-0 h-0 opacity-0 scale-0 overflow-hidden pointer-events-none'}
              `}
              aria-label="Submit"
            >
              <ArrowRight size={20} strokeWidth={2.5} />
            </button>
          </div>
        </div>

        {/* --- RETRY MODE CONTENT --- */}
        <div className={`
          absolute inset-0 flex items-center justify-center gap-2 text-white
          transition-all ease-[cubic-bezier(0.16,1,0.3,1)]
          ${hasSearchResults 
            ? 'opacity-60 hover:opacity-100 scale-100 duration-500 delay-200' 
            : 'opacity-0 scale-90 pointer-events-none duration-200 delay-0' 
          }
        `}>
          <RefreshCw size={18} className="text-[#33B2A0]" />
          <span className="font-medium tracking-wide text-sm">다시 검색하기</span>
        </div>

      </div>
      
      <style>{`
        @keyframes button-pulse {
          0%, 100% { box-shadow: 0 4px 15px rgba(51,178,160,0.4); }
          50% { box-shadow: 0 0 25px rgba(51,178,160,0.8); }
        }
        .animate-button-pulse {
          animation: button-pulse 2s infinite ease-in-out;
        }
        .animate-button-pulse:hover {
          animation-play-state: paused;
        }
      `}</style>
    </div>
  );
};
