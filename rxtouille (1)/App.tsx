import React, { useState, useMemo, useRef } from 'react';
import { Camera, Upload, Trash2, Loader2, Rat } from 'lucide-react';
import { DRUG_DATABASE } from './constants';
import { AgeProfile } from './types';
import TagInput from './components/TagInput';
import DrugList from './components/DrugList';
import CameraModal from './components/CameraModal';
import PatientToggle from './components/PatientToggle';
import { extractTextFromImage } from './services/ocrService';

function App() {
  const [activeConditions, setActiveConditions] = useState<string[]>([]);
  const [activeExclusions, setActiveExclusions] = useState<string[]>([]);
  const [ageProfile, setAgeProfile] = useState<AgeProfile>('adult');
  const [patientWeight, setPatientWeight] = useState<string>('');
  
  // Input states for controlled components
  const [conditionInput, setConditionInput] = useState('');
  const [exclusionInput, setExclusionInput] = useState('');
  
  const [isCameraOpen, setIsCameraOpen] = useState(false);
  const [ocrStatus, setOcrStatus] = useState<string>('');
  const [isProcessing, setIsProcessing] = useState(false);
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Derive unique suggestions from DB (Drugs + Tags + Brand Names)
  const allKeywords = useMemo(() => {
      const keywords = new Set<string>();
      DRUG_DATABASE.forEach(d => {
          keywords.add(d.name.toLowerCase());
          // Add brands
          d.brandNames?.forEach(b => keywords.add(b.toLowerCase()));
          // Split tags by space and add them
          d.tags.split(' ').forEach(tag => {
              if (tag.length > 2) keywords.add(tag.toLowerCase());
          });
      });
      return Array.from(keywords).sort();
  }, []);

  const allAvoidTags = useMemo(() => Array.from(new Set(DRUG_DATABASE.flatMap(d => d.avoid))), []);
  
  // Smart Parse Logic
  const handleOcrResult = (text: string) => {
    const cleanText = text.toLowerCase().replace(/[^a-z0-9\s]/g, " ");
    const words = cleanText.split(/\s+/).filter(w => w.length > 2);
    
    const foundTerms = new Set<string>();
    
    words.forEach(word => {
        // Check if word exists in our known keywords (Drugs OR Conditions)
        if (allKeywords.includes(word)) {
            foundTerms.add(word);
        }
        // Also check direct drug name/brand matches
        const exactDrug = DRUG_DATABASE.find(d => 
            d.name.toLowerCase() === word || 
            d.brandNames?.some(b => b.toLowerCase() === word)
        );
        if (exactDrug) foundTerms.add(exactDrug.name.toLowerCase());
    });

    if (foundTerms.size > 0) {
        setActiveConditions(prev => Array.from(new Set([...prev, ...foundTerms])));
        setOcrStatus(`Found: ${Array.from(foundTerms).join(', ')}`);
    } else {
        setOcrStatus('No relevant medications or conditions found.');
    }
    
    setTimeout(() => setOcrStatus(''), 5000);
    setIsProcessing(false);
  };

  const processImage = async (source: string | Blob) => {
    setIsProcessing(true);
    setOcrStatus('Initializing vision engine...');
    try {
        const text = await extractTextFromImage(source, (m) => {
            if (m.status === 'recognizing text') {
                setOcrStatus(`Scanning... ${Math.floor(m.progress * 100)}%`);
            }
        });
        handleOcrResult(text);
    } catch (e) {
        console.error(e);
        setOcrStatus('Error reading image.');
        setIsProcessing(false);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
        processImage(e.target.files[0]);
    }
  };

  const clearAll = () => {
    setActiveConditions([]);
    setActiveExclusions([]);
    setConditionInput('');
    setExclusionInput('');
    setPatientWeight('');
    setOcrStatus('');
  };

  // Filter Logic
  const filteredDrugs = useMemo(() => {
    // We filter if there are active conditions OR if the user is typing something (live search)
    const isSearching = activeConditions.length > 0 || conditionInput.trim().length > 1;
    const isExcluding = activeExclusions.length > 0;
    
    // If nothing is active and nothing is being typed, return EMPTY
    if (!isSearching && !isExcluding) return [];
    
    return DRUG_DATABASE.filter(drug => {
        const drugName = drug.name.toLowerCase();
        const drugTags = drug.tags.toLowerCase();
        const brands = drug.brandNames?.map(b => b.toLowerCase()).join(' ') || '';
        
        let isMatch = true;

        if (isSearching) {
            // Combine active tags and current typing
            const searchTerms = [...activeConditions];
            if (conditionInput.trim().length > 1) {
                searchTerms.push(conditionInput.trim().toLowerCase());
            }

            // Must match AT LEAST ONE of the search terms
            // A search term matches if it appears in Name OR Tags OR BrandNames
            isMatch = searchTerms.some(term => 
                drugName.includes(term) || drugTags.includes(term) || brands.includes(term)
            );
        }

        // 2. Exclusion Logic
        const isExcluded = activeExclusions.some(ex => 
            drugName.includes(ex) || drug.avoid.some(a => a.includes(ex))
        );

        // 3. Age Safety
        const ageSafe = ageProfile === 'child' ? drug.ageLimit < 12 : true;

        return isMatch && !isExcluded && ageSafe;
    });
  }, [activeConditions, activeExclusions, ageProfile, conditionInput]);


  return (
    <div className="min-h-screen bg-white text-black p-6 md:p-16">
      <header className="max-w-6xl mx-auto mb-16">
        <div className="flex flex-col md:flex-row md:items-center justify-between border-b border-gray-100 pb-6 gap-6 mb-12">
            <div>
                <div className="flex items-center gap-3">
                   <Rat size={24} className="text-black" />
                   <h1 className="text-2xl font-bold tracking-tight uppercase">
                       Rxtouille
                   </h1>
                </div>
                <p className="text-[10px] font-bold uppercase text-gray-400 tracking-widest mt-1 ml-9">
                    Smart Dental Prescriber Assistant
                </p>
            </div>
            
            <div className="flex items-center gap-3">
                <button 
                    onClick={() => setIsCameraOpen(true)}
                    disabled={isProcessing}
                    className="flex items-center gap-2 px-4 py-2 border border-black text-[10px] font-bold uppercase hover:bg-black hover:text-white transition-colors disabled:opacity-50"
                >
                    <Camera size={14} /> Take Photo
                </button>
                
                <button 
                    onClick={() => fileInputRef.current?.click()}
                    disabled={isProcessing}
                    className="flex items-center gap-2 px-4 py-2 border border-black text-[10px] font-bold uppercase hover:bg-black hover:text-white transition-colors cursor-pointer disabled:opacity-50"
                >
                    <Upload size={14} /> Upload File
                </button>
                <input 
                    type="file" 
                    ref={fileInputRef} 
                    className="hidden" 
                    accept="image/*" 
                    onChange={handleFileUpload}
                />
                
                <button 
                    onClick={clearAll}
                    className="flex items-center gap-2 px-4 py-2 border border-alert-red text-alert-red text-[10px] font-bold uppercase hover:bg-alert-red hover:text-white transition-colors"
                >
                    <Trash2 size={14} /> Clear
                </button>
            </div>
        </div>

        {/* Status Bar */}
        <div className="h-6 mb-8 flex items-center gap-2">
            {isProcessing && <Loader2 size={14} className="animate-spin text-blue-600"/>}
            <span className="text-[10px] font-bold uppercase text-blue-600 tracking-wider">
                {ocrStatus || "System Ready"}
            </span>
        </div>

        {/* Input Grid */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
            <div className="md:col-span-4">
                <TagInput 
                    label="1. Drugs / Conditions (OCR/Type)" 
                    placeholder="Search Rxtouille..." 
                    tags={activeConditions}
                    onAddTag={(t) => {
                        setActiveConditions(prev => [...prev, t]);
                        setConditionInput(''); // Clear input on add
                    }}
                    onRemoveTag={(t) => setActiveConditions(prev => prev.filter(p => p !== t))}
                    suggestions={allKeywords}
                    type="condition"
                    inputValue={conditionInput}
                    onInputChange={setConditionInput}
                />
            </div>
            
            <div className="md:col-span-3">
                <PatientToggle 
                    label="2. Patient Profile"
                    value={ageProfile}
                    onChange={setAgeProfile}
                />
            </div>

            <div className="md:col-span-2">
                 <div className="animate-fade-in">
                    <label className="block text-[10px] uppercase font-bold mb-4 opacity-30 tracking-widest">
                        {ageProfile === 'child' ? 'Weight (Child)' : 'Weight (Max)'}
                    </label>
                    <div className="flex items-end gap-2 border-b-2 border-black pb-1 h-[45px]">
                        <input 
                            type="number" 
                            placeholder={ageProfile === 'child' ? "0" : "OPT"}
                            value={patientWeight}
                            onChange={(e) => setPatientWeight(e.target.value)}
                            className="w-full bg-transparent text-2xl font-light focus:outline-none placeholder-gray-300"
                        />
                        <span className="text-xs font-bold mb-2">KG</span>
                    </div>
                </div>
            </div>

            <div className="md:col-span-3">
                <TagInput 
                    label="3. Allergies / Exclusions" 
                    placeholder="ADD ALLERGY..." 
                    tags={activeExclusions}
                    onAddTag={(t) => {
                        setActiveExclusions(prev => [...prev, t]);
                        setExclusionInput('');
                    }}
                    onRemoveTag={(t) => setActiveExclusions(prev => prev.filter(p => p !== t))}
                    suggestions={allAvoidTags}
                    type="exclusion"
                    inputValue={exclusionInput}
                    onInputChange={setExclusionInput}
                />
            </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto min-h-[400px]">
          <DrugList drugs={filteredDrugs} ageProfile={ageProfile} weight={patientWeight} />
      </main>

      <CameraModal 
        isOpen={isCameraOpen} 
        onClose={() => setIsCameraOpen(false)} 
        onCapture={processImage} 
      />
    </div>
  );
}

export default App;