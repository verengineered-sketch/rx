import React, { useRef, useEffect, useState } from 'react';
import { TagType } from '../types';
import { X } from 'lucide-react';

interface TagInputProps {
  label: string;
  placeholder: string;
  tags: string[];
  onAddTag: (tag: string) => void;
  onRemoveTag: (tag: string) => void;
  suggestions: string[];
  type: TagType;
  // Controlled props
  inputValue: string;
  onInputChange: (value: string) => void;
}

const TagInput: React.FC<TagInputProps> = ({ 
  label, 
  placeholder, 
  tags, 
  onAddTag, 
  onRemoveTag, 
  suggestions, 
  type,
  inputValue,
  onInputChange
}) => {
  const [showSuggestions, setShowSuggestions] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);

  const filteredSuggestions = suggestions
    .filter(s => s.toLowerCase().includes(inputValue.toLowerCase()) && !tags.includes(s.toLowerCase()))
    .slice(0, 8);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && inputValue.trim()) {
      onAddTag(inputValue.trim().toLowerCase());
      setShowSuggestions(false);
    }
  };

  const handleSuggestionClick = (suggestion: string) => {
    onAddTag(suggestion);
    setShowSuggestions(false);
  };

  // Click outside to close suggestions
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) {
        setShowSuggestions(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [wrapperRef]);

  return (
    <div className="relative w-full" ref={wrapperRef}>
       <label className="block text-[10px] uppercase font-bold mb-4 opacity-30 tracking-widest">{label}</label>
       <div className="flex flex-wrap gap-2 border-b-2 border-black pb-2 min-h-[45px] items-center">
         {tags.map(tag => (
           <span 
            key={tag} 
            className={`flex items-center gap-2 px-3 py-1 text-[10px] font-bold uppercase text-white rounded-sm cursor-default ${type === 'exclusion' ? 'bg-alert-red' : 'bg-black'}`}
           >
             {tag}
             <button onClick={() => onRemoveTag(tag)} className="hover:text-gray-300">
               <X size={10} />
             </button>
           </span>
         ))}
         <div className="relative flex-grow min-w-[150px]">
            <input
              type="text"
              value={inputValue}
              onChange={(e) => {
                onInputChange(e.target.value);
                setShowSuggestions(true);
              }}
              onFocus={() => setShowSuggestions(true)}
              onKeyDown={handleKeyDown}
              placeholder={tags.length === 0 ? placeholder : ''}
              className={`w-full bg-transparent focus:outline-none uppercase ${type === 'condition' ? 'text-2xl font-light' : 'text-sm font-bold'}`}
            />
            {showSuggestions && inputValue && filteredSuggestions.length > 0 && (
              <div className="absolute top-full left-0 w-full bg-white border border-gray-200 shadow-xl z-50 max-h-48 overflow-y-auto mt-1">
                {filteredSuggestions.map((suggestion, idx) => (
                  <div 
                    key={idx}
                    onClick={() => handleSuggestionClick(suggestion)}
                    className="px-4 py-3 text-xs font-bold uppercase hover:bg-gray-100 cursor-pointer border-b border-gray-50 last:border-0"
                  >
                    {suggestion}
                  </div>
                ))}
              </div>
            )}
         </div>
       </div>
    </div>
  );
};

export default TagInput;