import React, { useRef } from 'react';
import { AgeProfile } from '../types';

interface PatientToggleProps {
  label: string;
  value: AgeProfile;
  onChange: (val: AgeProfile) => void;
}

const PatientToggle: React.FC<PatientToggleProps> = ({ label, value, onChange }) => {
  const isAdult = value === 'adult';
  const startX = useRef<number | null>(null);
  
  const handlePointerDown = (e: React.PointerEvent) => {
    startX.current = e.clientX;
    (e.target as Element).setPointerCapture(e.pointerId);
  };

  const handlePointerUp = (e: React.PointerEvent) => {
    if (startX.current === null) return;
    
    const diff = e.clientX - startX.current;
    const threshold = 10; // Threshold to distinguish click from drag

    if (Math.abs(diff) < threshold) {
        // Click behavior: toggle
        onChange(value === 'adult' ? 'child' : 'adult');
    } else {
        // Drag behavior: directional
        if (diff > 0) onChange('child'); // Drag right
        else onChange('adult'); // Drag left
    }

    startX.current = null;
    (e.target as Element).releasePointerCapture(e.pointerId);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === ' ' || e.key === 'Enter') {
      e.preventDefault();
      onChange(value === 'adult' ? 'child' : 'adult');
    }
    if (e.key === 'ArrowLeft') onChange('adult');
    if (e.key === 'ArrowRight') onChange('child');
  };

  return (
    <div className="w-full">
        <label className="block text-[10px] uppercase font-bold mb-4 opacity-30 tracking-widest">{label}</label>
        
        <div 
            role="switch"
            aria-checked={isAdult}
            tabIndex={0}
            onKeyDown={handleKeyDown}
            className="relative h-[45px] border-2 border-black cursor-pointer select-none overflow-hidden group touch-none focus:outline-none focus:ring-2 focus:ring-black focus:ring-offset-2"
            onPointerDown={handlePointerDown}
            onPointerUp={handlePointerUp}
        >
            {/* Labels Layer */}
            <div className="absolute inset-0 flex z-10 pointer-events-none">
                <div className={`flex-1 flex items-center justify-center text-xs font-bold uppercase transition-colors duration-300 ${isAdult ? 'text-white' : 'text-black/40'}`}>
                    Adult (18+)
                </div>
                <div className={`flex-1 flex items-center justify-center text-xs font-bold uppercase transition-colors duration-300 ${!isAdult ? 'text-white' : 'text-black/40'}`}>
                    Child (&lt;18)
                </div>
            </div>

            {/* Sliding Background Block */}
            <div 
                className={`absolute top-0 bottom-0 w-1/2 bg-black transition-transform duration-300 ease-[cubic-bezier(0.23,1,0.32,1)] ${isAdult ? 'translate-x-0' : 'translate-x-full'}`}
            />
        </div>
        
        {/* Helper Text */}
        <div className="mt-3 flex justify-between text-[9px] uppercase tracking-widest font-semibold text-gray-400">
             <span>{isAdult ? 'Standard Dosage' : 'Pediatric Limits'}</span>
             <span className="opacity-50">Drag / Click</span>
        </div>
    </div>
  );
};

export default PatientToggle;