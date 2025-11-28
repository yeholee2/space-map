
import React, { useEffect, useState, useRef } from 'react';

interface Policy {
  id: number;
  title: string;
  description: string;
  isBest?: boolean;
}

interface StarNodeProps {
  id: number;
  top: string;
  left: string;
  size: string;
  angle: number; // 0 to 2PI
  delay: string;
  duration: string;
  policy?: Policy;
  isActive: boolean;
  isScanning: boolean;
  scanDuration: number;
  onStartCollect: (id: number) => void;
  onCollect: (id: number) => void;
}

export const StarNode: React.FC<StarNodeProps> = ({
  id,
  top,
  left,
  size,
  angle,
  delay,
  duration,
  policy,
  isActive,
  isScanning,
  scanDuration,
  onStartCollect,
  onCollect
}) => {
  // Visual state controls
  const [hasScanned, setHasScanned] = useState(false);
  const [isCollecting, setIsCollecting] = useState(false);
  
  // Refs to manage timeouts securely across renders
  const revealTimerRef = useRef<ReturnType<typeof setTimeout>>(null);
  const fadeTimerRef = useRef<ReturnType<typeof setTimeout>>(null);

  // Handle Scan Timing
  useEffect(() => {
    // Clear previous timers if any
    if (revealTimerRef.current) clearTimeout(revealTimerRef.current);
    if (fadeTimerRef.current) clearTimeout(fadeTimerRef.current);

    if (isScanning) {
      // 1. Reset state at start of scan
      setHasScanned(false);
      
      // 2. Calculate when the "eye" passes this star's angle
      const orbitDuration = scanDuration * 0.8;
      const startOffset = scanDuration * 0.1;
      
      // Normalize angle (0-2PI) to 0-1
      const angleFraction = angle / (Math.PI * 2);
      
      // Time to light up
      const lightingTime = startOffset + (angleFraction * orbitDuration);
      
      revealTimerRef.current = setTimeout(() => {
        setHasScanned(true);

        // 3. If NOT a match, fade out after a short delay (Wave Effect)
        if (!isActive) {
          fadeTimerRef.current = setTimeout(() => {
            setHasScanned(false);
          }, 600); // 600ms flash duration
        }
      }, lightingTime);

    } else {
      // 4. Scan ended: Settle state based on isActive
      // This ensures matched stars stay lit, others ensure they are off
      setHasScanned(isActive);
    }

    return () => {
      if (revealTimerRef.current) clearTimeout(revealTimerRef.current);
      if (fadeTimerRef.current) clearTimeout(fadeTimerRef.current);
    };
  }, [isScanning, angle, scanDuration, isActive]);

  const handleClick = () => {
    if (policy && isActive) {
      onStartCollect(id);
      setIsCollecting(true);
      setTimeout(() => {
        onCollect(id);
      }, 700); // Matches animation duration
    }
  };

  // Calculate rotation for the trail (pointing away from center) during collection
  const rotationDeg = (angle * 180) / Math.PI;

  // Calculate tangential rotation for scanning streak (perpendicular to radius)
  // Scan moves clockwise, so we angle the trail to look like speed lines
  const tangentRotationDeg = rotationDeg + 90;

  // 1. Being Collected (Suck in animation)
  if (isCollecting) {
    return (
      <div 
        className="absolute z-50 transition-all duration-700 ease-in-out"
        style={{ 
          top: '50%',
          left: '50%',
          opacity: 0,
          transform: 'translate(-50%, -50%) scale(0.2)', 
        }}
      >
        {/* Motion Trail (Comet Tail) - Faint */}
        <div 
          className="absolute top-1/2 left-1/2 h-[2px] w-40 origin-left blur-[1px] opacity-50"
          style={{
            backgroundColor: policy?.isBest ? '#71D3CC' : '#FDE047',
            transform: `translateY(-50%) rotate(${rotationDeg}deg)`, // Point outward
            maskImage: 'linear-gradient(to right, black, transparent)',
            WebkitMaskImage: 'linear-gradient(to right, black, transparent)'
          }}
        />

        <div className={`
          w-4 h-4 rounded-full shadow-[0_0_20px]
          ${policy?.isBest ? 'bg-[#71D3CC] shadow-[#71D3CC]' : 'bg-yellow-300 shadow-yellow-300'}
        `} />
      </div>
    );
  }

  // 2. Default Background Star (No Policy assigned)
  if (!policy) {
    return (
      <div
        className={`absolute rounded-full transition-all duration-700 ease-in-out pointer-events-none
          ${(isScanning && hasScanned) ? 'bg-white opacity-60 scale-150' : 'bg-white opacity-20'}
        `}
        style={{
          top,
          left,
          width: size,
          height: size,
          transition: isScanning ? 'all 0.3s ease-out' : 'opacity 0.7s, transform 0.7s',
          animation: (!isScanning) ? `twinkle ${duration} ease-in-out infinite` : 'none',
          animationDelay: delay
        }}
      />
    );
  }

  // 3. Matched Policy Star (Assigned Policy)
  const isRevealed = hasScanned;

  return (
    <div
      className={`
        absolute z-0 group cursor-pointer
        transition-all duration-700 ease-[cubic-bezier(0.34,1.56,0.64,1)]
        ${isRevealed ? 'opacity-100 scale-100 hover:scale-115 hover:brightness-110 pointer-events-auto' : 'opacity-20 scale-50 pointer-events-none'}
      `}
      style={{ top, left }}
      onClick={handleClick}
    >
      {/* Scanning Streak Trail (Tangential Speed Line) */}
      {isRevealed && isScanning && (
        <div 
          className="absolute top-1/2 left-1/2 h-[1px] w-24 origin-center blur-[1px] opacity-0 animate-scan-trail"
          style={{
            background: `linear-gradient(90deg, transparent, ${policy.isBest ? '#71D3CC' : '#FDE047'}, transparent)`,
            transform: `translate(-50%, -50%) rotate(${tangentRotationDeg}deg)`
          }}
        />
      )}

      {/* Ripple/Echo Effect */}
      {isRevealed && isScanning && (
        <div 
          className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full border opacity-0 animate-ripple`}
          style={{
            borderColor: policy.isBest ? '#71D3CC' : '#FDE047',
            width: '100%',
            height: '100%'
          }}
        />
      )}

      {/* Glow Effect */}
      <div className={`
        absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full blur-md transition-all duration-500
        ${policy.isBest 
          ? 'bg-[#71D3CC] w-12 h-12 animate-pulse group-hover:scale-110' 
          : 'bg-yellow-300 w-10 h-10 opacity-60 group-hover:opacity-80 group-hover:w-14 group-hover:h-14 group-hover:animate-pulse'}
      `} />

      {/* Core Star */}
      <div className={`
        relative rounded-full transition-all duration-300
        ${policy.isBest 
          ? 'bg-white w-3 h-3 shadow-[0_0_15px_#71D3CC]' 
          : 'bg-white w-2 h-2 shadow-[0_0_10px_rgba(253,224,71,1)] group-hover:scale-150'}
      `} />

      {/* Tooltip */}
      {isRevealed && (
        <div className="
          absolute top-full left-1/2 -translate-x-1/2 mt-3
          opacity-0 group-hover:opacity-100 transition-opacity duration-300
          pointer-events-none whitespace-nowrap z-50
          translate-y-2 group-hover:translate-y-0
        ">
          <div className="bg-black/60 backdrop-blur-md text-white text-xs px-3 py-1.5 rounded-lg border border-white/10 shadow-xl">
            <p className={`font-semibold mb-0.5 ${policy.isBest ? 'text-[#71D3CC]' : 'text-yellow-300'}`}>
              {policy.isBest ? '★ 버디픽' : '정책 발견'}
            </p>
            <p className="text-white/90">{policy.title}</p>
          </div>
        </div>
      )}
      
      <style>{`
        @keyframes ripple {
          0% { transform: translate(-50%, -50%) scale(1); opacity: 0.8; border-width: 2px; }
          100% { transform: translate(-50%, -50%) scale(3); opacity: 0; border-width: 0px; }
        }
        @keyframes scan-trail {
          0% { transform: translate(-50%, -50%) rotate(var(--tw-rotate)) scaleX(0.5); opacity: 0; }
          20% { opacity: 0.6; }
          100% { transform: translate(-50%, -50%) rotate(var(--tw-rotate)) scaleX(1.5); opacity: 0; }
        }
        .animate-ripple {
          animation: ripple 1s ease-out forwards;
        }
        .animate-scan-trail {
          animation: scan-trail 0.8s ease-out forwards;
        }
      `}</style>
    </div>
  );
};
