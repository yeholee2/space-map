
import React, { useRef, useState } from 'react';
import { Search } from 'lucide-react';

// Predefined list of Youth Policy related keywords in Korean
const POLICY_KEYWORDS = [
  "청년내일채움공제",
  "국민취업지원제도",
  "청년월세지원",
  "행복주택",
  "청년도약계좌",
  "학자금대출 이자지원",
  "청년창업지원금",
  "중소기업 청년 전세자금대출",
  "일자리도약장려금",
  "K-패스 (교통비 지원)",
  "역세권 청년주택",
  "청년우대형 주택청약",
  "마음건강지원사업",
  "취업성공패키지",
  "청년수당"
];

interface SuggestionListProps {
  inputValue: string;
  onSelect: (value: string) => void;
  isVisible: boolean;
}

export const SuggestionList: React.FC<SuggestionListProps> = ({ inputValue, onSelect, isVisible }) => {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [isDown, setIsDown] = useState(false);
  const [startX, setStartX] = useState(0);
  const [scrollLeft, setScrollLeft] = useState(0);
  const [isDragging, setIsDragging] = useState(false);

  // Filter keywords
  const filtered = POLICY_KEYWORDS.filter(keyword => 
    keyword.includes(inputValue) && keyword !== inputValue
  );
  
  // Logic to determine if we should show the list visuals
  // It must be visible (prop), have matches, and input must not be empty
  const show = isVisible && filtered.length > 0 && inputValue.trim() !== "";

  // Mouse Down: Start dragging
  const handleMouseDown = (e: React.MouseEvent) => {
    if (!scrollRef.current) return;
    setIsDown(true);
    setIsDragging(false); // Reset drag state
    setStartX(e.pageX - scrollRef.current.offsetLeft);
    setScrollLeft(scrollRef.current.scrollLeft);
  };

  // Mouse Leave: Stop dragging
  const handleMouseLeave = () => {
    setIsDown(false);
  };

  // Mouse Up: Stop dragging
  const handleMouseUp = () => {
    setIsDown(false);
    // Short timeout to ensure click handler can check isDragging state correctly
    // before it resets, though logic is handled in button click
    setTimeout(() => setIsDragging(false), 0);
  };

  // Mouse Move: Scroll content
  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDown || !scrollRef.current) return;
    e.preventDefault();
    const x = e.pageX - scrollRef.current.offsetLeft;
    // Multiplier set to 1 for natural 1:1 movement (was 2)
    const walk = (x - startX) * 1; 
    
    // Determine if it's a drag or just a sloppy click
    if (Math.abs(walk) > 5) {
      setIsDragging(true);
    }
    
    scrollRef.current.scrollLeft = scrollLeft - walk;
  };

  // Mouse Wheel: Horizontal scroll
  const handleWheel = (e: React.WheelEvent) => {
    if (scrollRef.current) {
      // Translate vertical scroll (deltaY) to horizontal scroll
      // Multiplier 0.7 for comfortable scroll speed
      scrollRef.current.scrollLeft += e.deltaY * 0.7;
    }
  };

  // Button Click Wrapper
  const handleButtonClick = (keyword: string) => {
    // Only select if we weren't dragging
    if (!isDragging) {
      onSelect(keyword);
    }
  };

  return (
    <div 
      className={`
        absolute bottom-full mb-6 left-0 w-full flex justify-center 
        transition-all duration-500 ease-[cubic-bezier(0.34,1.56,0.64,1)]
        z-[60]
        ${show 
          ? 'opacity-100 translate-y-0 scale-100 pointer-events-auto' 
          : 'opacity-0 translate-y-4 scale-95 pointer-events-none'
        }
      `}
    >
      {/* 
        Scrollable Container
        - Drag functionality added
        - Wheel functionality added
        - Gradient Mask for fading edges
      */}
      <div 
        ref={scrollRef}
        onMouseDown={handleMouseDown}
        onMouseLeave={handleMouseLeave}
        onMouseUp={handleMouseUp}
        onMouseMove={handleMouseMove}
        onWheel={handleWheel}
        className="
          flex gap-3 overflow-x-auto py-4 px-12 max-w-full no-scrollbar
          items-center
          cursor-grab active:cursor-grabbing
          select-none
        "
        style={{
          // Creates the fade-out effect on left and right edges
          maskImage: 'linear-gradient(to right, transparent, black 10%, black 90%, transparent)',
          WebkitMaskImage: 'linear-gradient(to right, transparent, black 10%, black 90%, transparent)',
          // Ensure instant feedback during drag/scroll without CSS smoothing lag
          scrollBehavior: 'auto'
        }}
      >
        {filtered.map((keyword) => (
          <button
            key={keyword}
            type="button"
            // CRITICAL: Prevent default on MouseDown to stop input blur!
            // This ensures focus stays on the input so the SuggestionList doesn't hide before the click registers.
            onMouseDown={(e) => e.preventDefault()}
            onClick={(e) => {
              if (isDragging) {
                e.preventDefault();
                e.stopPropagation();
              } else {
                handleButtonClick(keyword);
              }
            }}
            className="
              shrink-0 flex items-center gap-2 px-5 py-2.5 rounded-full
              text-sm text-white/80 whitespace-nowrap
              bg-white/5 backdrop-blur-md border border-white/10
              shadow-[0_4px_20px_rgba(0,0,0,0.2)]
              hover:bg-[#33B2A0]/20 hover:border-[#33B2A0]/40 hover:text-white
              hover:scale-105 hover:shadow-[0_4px_25px_rgba(51,178,160,0.3)]
              active:scale-95
              transition-all duration-300 ease-out
              group
            "
            tabIndex={show ? 0 : -1}
          >
            <Search size={14} className="opacity-50 group-hover:opacity-100 transition-opacity" />
            <span className="font-medium tracking-wide">{keyword}</span>
          </button>
        ))}
      </div>
      
      <style>{`
        /* Hide scrollbar for Chrome, Safari and Opera */
        .no-scrollbar::-webkit-scrollbar {
          display: none;
        }
        /* Hide scrollbar for IE, Edge and Firefox */
        .no-scrollbar {
          -ms-overflow-style: none;  /* IE and Edge */
          scrollbar-width: none;  /* Firefox */
        }
      `}</style>
    </div>
  );
};
