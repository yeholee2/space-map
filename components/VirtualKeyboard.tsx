
import React, { useState } from 'react';
import { Delete, Space } from 'lucide-react';

interface VirtualKeyboardProps {
  isVisible: boolean;
  onKeyPress: (key: string) => void;
  onBackspace: () => void;
}

const ROWS = [
  ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'],
  ['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P'],
  ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L'],
  ['Z', 'X', 'C', 'V', 'B', 'N', 'M']
];

export const VirtualKeyboard: React.FC<VirtualKeyboardProps> = ({ isVisible, onKeyPress, onBackspace }) => {
  const [activeKey, setActiveKey] = useState<string | null>(null);

  const handleMouseDown = (e: React.MouseEvent, key: string) => {
    e.preventDefault(); // Prevent focus loss
    setActiveKey(key);
    if (key === 'BACKSPACE') {
      onBackspace();
    } else if (key === 'SPACE') {
      onKeyPress(' ');
    } else {
      onKeyPress(key);
    }
  };

  const handleMouseUp = () => {
    setActiveKey(null);
  };

  return (
    <div 
      className={`
        absolute top-full mt-6 left-1/2 -translate-x-1/2 w-[600px] flex justify-center
        transition-all duration-500 ease-[cubic-bezier(0.34,1.56,0.64,1)]
        z-[55]
        ${isVisible 
          ? 'opacity-100 translate-y-0 scale-100 pointer-events-auto' 
          : 'opacity-0 -translate-y-4 scale-95 pointer-events-none'
        }
      `}
    >
      <div className="
        w-full p-4 flex flex-col gap-2 items-center
        bg-[#1a1a2e]/80 backdrop-blur-2xl border border-white/10 rounded-2xl
        shadow-[0_10px_40px_rgba(0,0,0,0.5)]
      ">
        {ROWS.map((row, rowIndex) => (
          <div key={rowIndex} className="flex gap-1.5 justify-center w-full">
            {row.map((char) => (
              <button
                key={char}
                onMouseDown={(e) => handleMouseDown(e, char)}
                onMouseUp={handleMouseUp}
                onMouseLeave={handleMouseUp}
                className={`
                  h-10 min-w-[36px] flex-1 rounded-lg
                  flex items-center justify-center
                  text-white/90 font-medium text-sm
                  transition-all duration-150 select-none
                  border border-white/5
                  ${activeKey === char 
                    ? 'bg-[#33B2A0] border-[#33B2A0] shadow-[0_0_15px_rgba(51,178,160,0.5)] scale-95' 
                    : 'bg-white/5 hover:bg-white/10 hover:border-white/20'
                  }
                `}
              >
                {char}
              </button>
            ))}
          </div>
        ))}

        {/* Bottom Row */}
        <div className="flex gap-1.5 justify-center w-full mt-1">
          {/* Space Bar */}
          <button
             onMouseDown={(e) => handleMouseDown(e, 'SPACE')}
             onMouseUp={handleMouseUp}
             onMouseLeave={handleMouseUp}
             className={`
              h-10 grow rounded-lg flex items-center justify-center
              text-white/70 font-medium text-sm transition-all duration-150 select-none
              bg-white/5 border border-white/5
              ${activeKey === 'SPACE' 
                ? 'bg-[#33B2A0] border-[#33B2A0] scale-95' 
                : 'hover:bg-white/10'
              }
             `}
          >
            Space
          </button>

          {/* Backspace */}
          <button
             onMouseDown={(e) => handleMouseDown(e, 'BACKSPACE')}
             onMouseUp={handleMouseUp}
             onMouseLeave={handleMouseUp}
             className={`
              h-10 w-16 rounded-lg flex items-center justify-center
              text-white/70 transition-all duration-150 select-none
              bg-white/10 border border-white/5
              ${activeKey === 'BACKSPACE' 
                ? 'bg-red-500/50 border-red-400 scale-95 text-white' 
                : 'hover:bg-white/20 hover:text-white'
              }
             `}
          >
            <Delete size={18} />
          </button>
        </div>
      </div>
    </div>
  );
};
