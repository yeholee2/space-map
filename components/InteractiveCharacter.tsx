
import React, { useEffect, useRef, useState } from 'react';
import { ChevronRight, ChevronLeft } from 'lucide-react';

interface Policy {
  id: number;
  title: string;
  description: string;
  isBest?: boolean;
}

interface InteractiveCharacterProps {
  isFocused: boolean;
  inputValue: string;
  isScanning: boolean;
  showCheckPolicy: boolean; // Triggers the "Check Policy" overlay
  orbitingPolicies: Policy[]; // List of policies currently orbiting
  onCharacterClick: () => void;
  maxCapacity: number;
}

export const InteractiveCharacter: React.FC<InteractiveCharacterProps> = ({ 
  isFocused, 
  inputValue,
  isScanning,
  showCheckPolicy,
  orbitingPolicies,
  onCharacterClick,
  maxCapacity
}) => {
  const [eyePosition, setEyePosition] = useState({ x: 0, y: 0 });
  const [isBlinking, setIsBlinking] = useState(false);
  const [isWinking, setIsWinking] = useState(false);
  const [transitionDuration, setTransitionDuration] = useState(200); // Dynamic duration for eye movement
  const characterRef = useRef<HTMLDivElement>(null);

  // Mouse tracking logic
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (isFocused || isScanning || showCheckPolicy) return;

      let charCenterX = window.innerWidth / 2;
      let charCenterY = window.innerHeight / 2 - 100;

      if (characterRef.current) {
        const rect = characterRef.current.getBoundingClientRect();
        charCenterX = rect.left + rect.width / 2;
        charCenterY = rect.top + rect.height / 2;
      }

      const dx = e.clientX - charCenterX;
      const dy = e.clientY - charCenterY;

      const angle = Math.atan2(dy, dx);
      const maxDistance = 8; 
      const distance = Math.min(maxDistance, Math.hypot(dx, dy) / 20);

      const moveX = Math.cos(angle) * distance;
      const moveY = Math.sin(angle) * distance;

      setEyePosition({ x: moveX, y: moveY });
    };

    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, [isFocused, isScanning, showCheckPolicy]);

  // Text Tracking Logic
  useEffect(() => {
    if (isFocused && !isScanning && !showCheckPolicy) {
      const y = 8; 
      const maxChars = 30;
      const clampedLength = Math.min(inputValue.length, maxChars);
      const x = ((clampedLength / maxChars) * 12) - 6;
      setEyePosition({ x, y });
    }
  }, [isFocused, inputValue, isScanning, showCheckPolicy]);

  // Eye Transition Logic: Smooth recovery after scanning
  useEffect(() => {
    if (!isScanning) {
      // When scan ends, set a slow duration for a natural return to mouse position
      setTransitionDuration(1000);
      const timer = setTimeout(() => {
        // Revert to snappy response for normal tracking
        setTransitionDuration(200);
      }, 1000);
      return () => clearTimeout(timer);
    }
  }, [isScanning]);

  // Blinking Logic
  useEffect(() => {
    let timeoutId: ReturnType<typeof setTimeout>;

    const triggerBlink = () => {
      setIsBlinking(true);
      setTimeout(() => setIsBlinking(false), 150);
    };

    const blinkLoop = () => {
      if (!isWinking && !isScanning && !showCheckPolicy) {
        // Perform standard blink
        triggerBlink();

        // 30% Chance for a double blink
        if (Math.random() < 0.3) {
          setTimeout(() => {
            if (!isWinking && !isScanning && !showCheckPolicy) {
              triggerBlink();
            }
          }, 250); // Gap between blinks
        }
      }
      
      // Random interval between 4s and 5s
      const nextBlink = Math.random() * 1000 + 4000;
      timeoutId = setTimeout(blinkLoop, nextBlink);
    };
    
    timeoutId = setTimeout(blinkLoop, 4000);
    return () => clearTimeout(timeoutId);
  }, [isWinking, isScanning, showCheckPolicy]);

  // Winking Logic
  useEffect(() => {
    const winkLoop = () => {
      if (!isFocused && !isBlinking && !isScanning && !showCheckPolicy) {
        setIsWinking(true);
        setTimeout(() => setIsWinking(false), 300);
      }
      const nextWink = Math.random() * 4000 + 8000; 
      setTimeout(winkLoop, nextWink);
    };
    
    const timeoutId = setTimeout(winkLoop, 8000);
    return () => clearTimeout(timeoutId);
  }, [isFocused, isBlinking, isScanning, showCheckPolicy]);

  const eyeOffset = 15;
  // Adjusted growth factor: 0.08 -> 0.12 (Larger growth as requested)
  const baseScale = 1 + (orbitingPolicies.length * 0.12);
  
  // Scale up slightly more when focused for emphasis
  // Adjusted: 1.12 is subtler than 1.15 but still distinct
  const scaleFactor = isFocused ? baseScale * 1.12 : baseScale;
  
  // Calculate dynamic translateY for the focus movement
  // Adjusted: Move down 32px for a smoother feel
  const translateY = isFocused ? 32 : 0;

  return (
    <div ref={characterRef} className="relative w-48 h-48 flex items-center justify-center select-none z-20">
      
      {/* Orbiting Stars Layer */}
      <div className={`absolute inset-0 pointer-events-none ${showCheckPolicy ? 'animate-spin-slow-paused' : 'animate-spin-slow'}`}>
        {orbitingPolicies.map((policy, index) => {
          const total = orbitingPolicies.length;
          const angle = (360 / total) * index;
          // Radius: 90px base + some growth
          const radius = 90 + (orbitingPolicies.length * 2); 
          
          return (
            <div
              key={policy.id}
              className="absolute top-1/2 left-1/2 w-4 h-4 -ml-2 -mt-2"
              style={{
                // Removed the counter-rotation (rotate(-${angle}deg)) to simplify tail alignment
                // Now the local X axis points outward from the planet center
                transform: `rotate(${angle}deg) translate(${radius}px)`
              }}
            >
              {/* Comet Tail */}
              <div 
                className="absolute top-1/2 left-1/2 h-[3px] w-16 origin-right -translate-y-1/2 -translate-x-full rounded-full"
                style={{
                  background: `linear-gradient(to left, ${policy.isBest ? '#71D3CC' : '#FDE047'}, transparent)`,
                  // Rotate 90deg clockwise relative to the outward X-axis to point tangent backwards (Up)
                  // Assuming clockwise orbit, motion is Down (90deg). Tail points Up (-90 or 270 or 90 with inverted origin).
                  // Origin right + translate-x-full places it to the 'left'. 
                  // Rotate 90 deg makes 'left' point 'up'. Correct.
                  transform: 'rotate(90deg)',
                  opacity: 0.6
                }}
              />

              {/* Star Body */}
              <div className={`
                w-full h-full rounded-full relative z-10
                ${policy.isBest ? 'bg-[#71D3CC] shadow-[0_0_10px_#71D3CC]' : 'bg-yellow-300 shadow-[0_0_10px_rgba(253,224,71,0.8)]'}
              `}>
                {policy.isBest && (
                   <div className="absolute inset-0 bg-[#71D3CC] animate-ping opacity-75 rounded-full" />
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* 
        Main Transformation Wrapper 
        Handles the Focus Movement (TranslateY) and Scaling smoothly together.
      */}
      <div 
        className="relative w-24 h-24 cursor-pointer transition-transform duration-700 ease-[cubic-bezier(0.34,1.56,0.64,1)]"
        style={{ transform: `translateY(${translateY}px) scale(${scaleFactor})` }}
        onClick={onCharacterClick}
      >
        
        {/* 
          Float Animation Wrapper 
          Separated so it doesn't conflict with the parent's transform style.
          Conditionally applies float animation.
        */}
        <div className={`w-full h-full ${(!isFocused && !showCheckPolicy) ? 'animate-float' : ''}`}>
          
          {/* Shadow */}
          <div className={`
            absolute -bottom-6 left-1/2 -translate-x-1/2 w-16 h-4 bg-[#33B2A0] blur-xl rounded-full transition-all duration-500
            ${isFocused ? 'opacity-60 scale-x-100' : 'opacity-40 scale-x-125 animate-shadow-pulse'}
          `} />

          {/* Body */}
          <div className={`
            relative w-full h-full rounded-full 
            bg-gradient-to-tr from-[#06b6d4] to-[#33B2A0]
            shadow-[inset_-8px_-8px_20px_rgba(0,0,0,0.2),0_0_30px_rgba(51,178,160,0.5)]
            transition-all duration-500 overflow-hidden
            animate-breathe
            ${showCheckPolicy ? 'brightness-75' : ''}
          `}>
            
            {/* Check Policy Overlay */}
            <div className={`
              absolute inset-0 flex items-center justify-center z-20 bg-black/20 backdrop-blur-[2px] rounded-full
              transition-opacity duration-300
              ${showCheckPolicy ? 'opacity-100' : 'opacity-0 pointer-events-none'}
            `}>
               <span className="text-white font-bold text-xs tracking-wider border border-white/50 px-2 py-1 rounded-full bg-white/10">
                 정책확인
               </span>
            </div>

            {/* Eyes Container */}
            <div 
              className={`
                absolute top-0 left-0 w-full h-full transition-transform ease-out z-10
                ${isScanning ? 'animate-scan-circular' : ''}
                ${showCheckPolicy ? 'opacity-20 blur-sm' : 'opacity-100'}
              `}
              style={{ 
                transform: isScanning ? 'none' : `translate(${eyePosition.x}px, ${eyePosition.y}px)`,
                transitionDuration: `${transitionDuration}ms`
              }}
            >
              
              {/* LEFT EYE */}
              <div 
                className="absolute top-1/2 left-1/2 flex items-center justify-center"
                style={{ transform: `translate(calc(-50% - ${eyeOffset}px), -50%)` }}
              >
                {isBlinking ? (
                  <ChevronRight strokeWidth={5} className="w-8 h-8 text-white drop-shadow-[0_0_4px_rgba(255,255,255,0.9)]" />
                ) : (
                  <div className={`
                    w-3 bg-white rounded-full shadow-[0_0_8px_rgba(255,255,255,0.9)]
                    transition-all duration-150
                    h-6
                  `} />
                )}
              </div>

              {/* RIGHT EYE */}
              <div 
                className="absolute top-1/2 left-1/2 flex items-center justify-center"
                style={{ transform: `translate(calc(-50% + ${eyeOffset}px), -50%)` }}
              >
                {isBlinking || isWinking ? (
                  <ChevronLeft strokeWidth={5} className="w-8 h-8 text-white drop-shadow-[0_0_4px_rgba(255,255,255,0.9)]" />
                ) : (
                  <div className={`
                    w-3 bg-white rounded-full shadow-[0_0_8px_rgba(255,255,255,0.9)]
                    transition-all duration-150
                    h-6
                  `} />
                )}
              </div>

            </div>
          </div>
        </div>
      </div>

      <style>{`
        @keyframes float {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-10px); }
        }
        @keyframes breathe {
          0%, 100% { transform: scale(1); }
          50% { transform: scale(1.03); }
        }
        @keyframes shadow-pulse {
          0%, 100% { transform: translateX(-50%) scale(1); opacity: 0.4; }
          50% { transform: translateX(-50%) scale(0.8); opacity: 0.2; }
        }
        /* Circular Scan Animation: Orbiting Eyes */
        @keyframes scan-circular {
          0% {
             transform: rotate(0deg) translateX(0px) rotate(0deg);
          }
          10% {
            /* Move out to start scanning radius */
            transform: rotate(0deg) translateX(12px) rotate(0deg);
          }
          90% {
            /* Complete a 360 loop */
            transform: rotate(360deg) translateX(12px) rotate(-360deg);
          }
          100% {
            /* Return to center */
            transform: rotate(360deg) translateX(0px) rotate(-360deg);
          }
        }
        @keyframes spin-slow {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        .animate-float { animation: float 4s ease-in-out infinite; }
        .animate-breathe { animation: breathe 3s ease-in-out infinite; }
        .animate-shadow-pulse { animation: shadow-pulse 4s ease-in-out infinite; }
        .animate-scan-circular { animation: scan-circular 2.5s ease-in-out forwards; }
        .animate-spin-slow { animation: spin-slow 20s linear infinite; }
        .animate-spin-slow-paused { animation: spin-slow 20s linear infinite paused; }
      `}</style>
    </div>
  );
};
