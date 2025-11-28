
import React, { useEffect, useState, useCallback } from 'react';
import { RotateCcw } from 'lucide-react';
import { GlassInput } from './components/GlassInput';
import { InteractiveCharacter } from './components/InteractiveCharacter';
import { SuggestionList } from './components/SuggestionList';
import { StarNode } from './components/StarNode';
import { PolicyModal } from './components/PolicyModal';
import { VirtualPad } from './components/VirtualPad';
import { VirtualKeyboard } from './components/VirtualKeyboard';

// --- Types ---
interface Policy {
  id: number;
  title: string;
  description: string;
  isBest?: boolean;
}

interface StarData {
  id: number;
  top: string;
  left: string;
  size: string;
  angle: number; // Angle in radians relative to center (0 to 2PI)
  delay: string;
  duration: string;
  policy?: Policy; // Assigned when search happens
  isActive: boolean; // True if it's a current search result
  isCollected: boolean; // True if clicked and sent to character
}

// --- Mock Data ---
const MOCK_POLICIES: Policy[] = [
  { id: 1, title: "청년내일채움공제", description: "중소기업 장기근속 청년을 위한 자산형성 지원 제도입니다.", isBest: true },
  { id: 2, title: "국민취업지원제도", description: "취업지원서비스와 생계지원을 함께 제공합니다." },
  { id: 3, title: "청년월세지원", description: "어려움을 겪는 청년에게 월세를 최대 20만원 지원합니다." },
  { id: 4, title: "행복주택", description: "청년, 신혼부부를 위해 직장과 학교가 가까운 곳에 짓는 임대료가 저렴한 공공임대주택입니다." },
  { id: 5, title: "청년도약계좌", description: "청년의 중장기 자산형성을 돕기 위한 정책금융상품입니다." },
  { id: 6, title: "K-패스", description: "대중교통비의 일정 비율을 환급해주는 교통카드입니다." },
  { id: 7, title: "청년창업지원금", description: "우수한 아이디어를 가진 청년 창업가에게 사업화 자금을 지원합니다." },
  { id: 8, title: "일자리도약장려금", description: "청년을 채용한 중소기업에게 인건비를 지원합니다." },
  { id: 9, title: "학자금대출 이자지원", description: "학자금 대출로 인한 이자 부담을 경감해줍니다." },
  { id: 10, title: "역세권 청년주택", description: "대중교통이 편리한 역세권에 공급하는 임대주택입니다." },
  { id: 11, title: "청년수당", description: "서울 거주 미취업 청년에게 활동지원금을 지급합니다." },
  { id: 12, title: "마음건강지원사업", description: "심리적 어려움을 겪는 청년에게 전문 심리상담을 지원합니다." },
  { id: 13, title: "청년 우대형 청약통장", description: "청년에게 우대 금리와 비과세 혜택을 제공하는 청약통장입니다." },
  { id: 14, title: "해외취업 정착지원금", description: "해외취업에 성공한 청년에게 정착지원금을 지급합니다." },
  { id: 15, title: "희망두배 청년통장", description: "저축액의 두 배를 돌려주는 자산형성 지원사업입니다." }
];

const MAX_CAPACITY = 8; // Max stars to orbit
const SCAN_DURATION = 2500; // 2.5 seconds for full scan

const App: React.FC = () => {
  // --- State ---
  const [stars, setStars] = useState<StarData[]>([]);
  const [isInputFocused, setIsInputFocused] = useState(false);
  const [inputValue, setInputValue] = useState("");
  const [starDensity] = useState(140); // Fixed high density as requested
  
  // Game States
  const [isScanning, setIsScanning] = useState(false);
  const [orbitingPolicies, setOrbitingPolicies] = useState<Policy[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [hasSearchResults, setHasSearchResults] = useState(false);
  
  // UI States
  const [showKeyboard, setShowKeyboard] = useState(false);

  // Initialize Stars (Background)
  useEffect(() => {
    const starCount = starDensity;
    const newStars: StarData[] = [];
    
    // Safety check counter to prevent infinite loops in bad configs
    let safetyCounter = 0;
    while (newStars.length < starCount && safetyCounter < starCount * 10) {
      safetyCounter++;
      
      const topVal = Math.random() * 100;
      const leftVal = Math.random() * 100;
      
      // EXCLUSION ZONE LOGIC:
      // Prevent stars from spawning in the bottom-center area where the character and input are.
      // Top > 60% and Left between 25% and 75%
      const inExclusionZone = topVal > 60 && leftVal > 25 && leftVal < 75;
      
      if (inExclusionZone) continue;

      // Calculate angle relative to center (50, 50)
      const dy = topVal - 50;
      const dx = leftVal - 50;
      let angle = Math.atan2(dy, dx); 
      if (angle < 0) angle += Math.PI * 2;

      newStars.push({
        id: newStars.length,
        top: `${topVal}%`,
        left: `${leftVal}%`,
        size: `${Math.random() * 2 + 1}px`,
        angle: angle,
        delay: `${Math.random() * 5}s`,
        duration: `${Math.random() * 3 + 2}s`,
        isActive: false,
        isCollected: false
      });
    }

    setStars(newStars);
  }, [starDensity]);

  // --- Reset Logic ---
  const handleReset = () => {
    setOrbitingPolicies([]);
    setStars(prev => prev.map(s => ({ 
      ...s, 
      isActive: false, 
      isCollected: false, 
      policy: undefined 
    })));
    setInputValue("");
    setIsScanning(false);
    setIsModalOpen(false);
    setHasSearchResults(false);
    setShowKeyboard(false);
  };

  // --- Clear Search Results (Search Again) ---
  const handleRetrySearch = useCallback(() => {
    setHasSearchResults(false);
    setStars(prev => prev.map(s => ({ 
      ...s, 
      isActive: false, 
      policy: undefined 
    })));
    // Return to default state: Clear input and remove focus to shrink the bar
    setInputValue("");
    setIsInputFocused(false);
    setShowKeyboard(false);
  }, []);

  // --- Background Click Handler ---
  const handleBackgroundClick = () => {
    // If we have active search results, clicking the background should "reset" to default input
    if (hasSearchResults) {
      handleRetrySearch();
    }
  };

  // --- Search Logic ---
  const handleSearch = useCallback(() => {
    if (!inputValue.trim()) return;

    // Close inputs
    setIsInputFocused(false);
    setShowKeyboard(false);

    // 1. Determine number of results (8-12)
    const resultCount = Math.floor(Math.random() * 5) + 8;
    
    // 2. Select Random Policies to display
    const shuffledPolicies = [...MOCK_POLICIES].sort(() => 0.5 - Math.random());
    const selectedPolicies = shuffledPolicies.slice(0, resultCount);

    // 3. Assign policies to stars
    setStars(prevStars => {
      const nextStars = [...prevStars];
      
      // Reset previous active search results
      nextStars.forEach(s => { 
        if (!s.isCollected) {
          s.isActive = false; 
          s.policy = undefined;
        }
      });

      // Pick random star indices that are NOT collected
      const availableStarIndices = nextStars
        .map((s, i) => (!s.isCollected ? i : -1))
        .filter(i => i !== -1)
        .sort(() => 0.5 - Math.random())
        .slice(0, resultCount);

      // Assign new policies
      availableStarIndices.forEach((starIndex, i) => {
        if (nextStars[starIndex]) {
          nextStars[starIndex].isActive = true;
          nextStars[starIndex].policy = selectedPolicies[i];
        }
      });
      return nextStars;
    });

    // 4. Start Scanning Animation
    setIsScanning(true);
    setHasSearchResults(true);
    
    // 5. End Scan
    setTimeout(() => {
      setIsScanning(false);
    }, SCAN_DURATION);

  }, [inputValue]);

  // --- Collection Logic ---
  const handleStartCollect = (collectingId: number) => {
    // When collection starts, we return to the input mode for the next search
    setHasSearchResults(false);
    setInputValue("");
    setIsInputFocused(false);
    setShowKeyboard(false);

    setStars(prev => prev.map(s => {
      if (s.id === collectingId) return s;
      if (s.isActive) {
        return { ...s, isActive: false, policy: undefined };
      }
      return s;
    }));
  };

  const handleCollectStar = (id: number) => {
    const starIndex = stars.findIndex(s => s.id === id);
    if (starIndex === -1) return;
    
    const star = stars[starIndex];
    if (!star.policy) return;

    if (orbitingPolicies.length >= MAX_CAPACITY) return;

    setOrbitingPolicies(prev => [...prev, star.policy!]);

    setStars(prev => prev.map(s => {
      if (s.id === id) {
        return { ...s, isCollected: true, isActive: false };
      }
      return s;
    }));
  };

  const handleCharacterClick = () => {
    if (orbitingPolicies.length > 0) {
      setIsModalOpen(true);
    }
  };

  const handleSuggestionSelect = (value: string) => {
    setInputValue(value);
    setIsInputFocused(true);
  };

  // Virtual Keyboard Handlers
  const handleKeyboardPress = (key: string) => {
    setInputValue(prev => prev + key);
    setIsInputFocused(true);
  };

  const handleBackspace = () => {
    setInputValue(prev => prev.slice(0, -1));
    setIsInputFocused(true);
  };

  const toggleKeyboard = () => {
    setShowKeyboard(prev => !prev);
    // If opening keyboard, ensure input is expanded/focused
    if (!showKeyboard) {
      setIsInputFocused(true);
    }
  };

  const isFullCapacity = orbitingPolicies.length >= MAX_CAPACITY;

  return (
    <div 
      className={`
        relative w-full h-full min-h-screen bg-[#050505] overflow-hidden flex items-center justify-center font-sans text-white
        ${hasSearchResults ? 'cursor-pointer' : ''}
      `}
      onClick={handleBackgroundClick}
    >
      
      {/* Reset Button */}
      <button 
        onClick={(e) => { e.stopPropagation(); handleReset(); }}
        className="
          absolute top-6 right-6 z-50 p-3 rounded-full 
          bg-white/5 border border-white/10 backdrop-blur-md
          text-white/50 hover:text-white hover:bg-white/10 hover:rotate-180
          transition-all duration-500
          shadow-lg
        "
        title="Reset"
      >
        <RotateCcw size={20} />
      </button>

      {/* Deep Space Background Gradients */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-[#1a1a2e] via-[#000000] to-[#000000] opacity-80 pointer-events-none"></div>
      
      <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(circle_at_20%_30%,rgba(76,29,149,0.15),transparent_50%)] pointer-events-none"></div>
      <div className="absolute bottom-0 right-0 w-full h-full bg-[radial-gradient(circle_at_80%_80%,rgba(56,189,248,0.1),transparent_50%)] pointer-events-none"></div>

      {/* Stars (Interactive) */}
      <div onClick={(e) => e.stopPropagation()}>
        {stars.map((star) => !star.isCollected && (
          <StarNode
            key={star.id}
            {...star}
            isScanning={isScanning}
            scanDuration={SCAN_DURATION}
            onStartCollect={handleStartCollect}
            onCollect={handleCollectStar}
          />
        ))}
      </div>

      {/* Main Content Area */}
      <div 
        className="relative z-10 w-full max-w-2xl px-4 flex flex-col items-center justify-center transition-all duration-500"
        onClick={(e) => e.stopPropagation()} 
      >
        
        {/* Character Section */}
        <div className="mb-20 transition-all duration-300">
          <InteractiveCharacter 
            isFocused={isInputFocused} 
            inputValue={inputValue}
            isScanning={isScanning}
            showCheckPolicy={isFullCapacity}
            orbitingPolicies={orbitingPolicies}
            onCharacterClick={handleCharacterClick}
            maxCapacity={MAX_CAPACITY}
          />
        </div>

        {/* Input Wrapper */}
        <div className="relative w-full flex justify-center">
          
          <SuggestionList 
            inputValue={inputValue} 
            onSelect={handleSuggestionSelect} 
            isVisible={isInputFocused && !isScanning && !hasSearchResults && !showKeyboard}
          />

          <GlassInput 
            isFocused={isInputFocused}
            onFocusChange={setIsInputFocused}
            value={inputValue}
            onChange={setInputValue}
            onSubmit={handleSearch}
            hasSearchResults={hasSearchResults}
            onRetry={handleRetrySearch}
            onToggleKeyboard={toggleKeyboard}
            isKeyboardOpen={showKeyboard}
          />

          {/* Virtual Pad (Categories): Shows when focused but NO keyboard */}
          <VirtualPad 
            isVisible={isInputFocused && !isScanning && !hasSearchResults && !showKeyboard}
            onSelect={handleSuggestionSelect}
          />

          {/* Virtual Keyboard: Shows when explicitly toggled */}
          <VirtualKeyboard 
             isVisible={showKeyboard && !isScanning && !hasSearchResults}
             onKeyPress={handleKeyboardPress}
             onBackspace={handleBackspace}
          />
        </div>

      </div>

      {/* Modal */}
      <div onClick={(e) => e.stopPropagation()}>
        <PolicyModal 
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          policies={orbitingPolicies}
        />
      </div>
      
      {/* Global Styles */}
      <style>{`
        @keyframes twinkle {
          0%, 100% { opacity: 0.2; transform: scale(0.8); }
          50% { opacity: 1; transform: scale(1.2); }
        }
        .no-scrollbar::-webkit-scrollbar {
          display: none;
        }
        .no-scrollbar {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
      `}</style>
    </div>
  );
};

export default App;
