import React from 'react';
import { Drug, AgeProfile } from '../types';

interface DrugListProps {
  drugs: Drug[];
  ageProfile: AgeProfile;
  weight?: string;
}

const DrugList: React.FC<DrugListProps> = ({ drugs, ageProfile, weight }) => {
  if (drugs.length === 0) return null;

  const getDoseDisplay = (drug: Drug) => {
    const weightNum = parseFloat(weight || '0');
    
    // 1. Calculate safe pediatric dose
    if (ageProfile === 'child' && drug.doseMgPerKg && !isNaN(weightNum) && weightNum > 0) {
      const dose = Math.floor(weightNum * drug.doseMgPerKg);
      return (
        <div className="mt-3 py-2 px-3 bg-blue-50 border border-blue-100 inline-block rounded-sm">
           <span className="block text-[9px] font-bold uppercase text-blue-400 tracking-wider mb-1">Calculated Pediatric Dose</span>
           <span className="text-xl font-bold text-blue-600 leading-none">{dose} mg <span className="text-sm font-normal text-blue-400">/ dose</span></span>
        </div>
      );
    }
    
    // 2. Calculate MAX adult dose for LA (Local Anaesthetic) in CARTRIDGES
    if (ageProfile === 'adult' && drug.tags.includes('la') && drug.doseMgPerKg && !isNaN(weightNum) && weightNum > 0) {
       // Determine mg per 2.2ml cartridge based on drug name (standard dental concentrations)
       let mgPerCartridge = 0;
       const volume = 2.2; // User specified capsule size

       if (drug.name.toLowerCase().includes('articaine')) {
           mgPerCartridge = 40 * volume; // 4% = 40mg/ml
       } else if (drug.name.toLowerCase().includes('lidocaine')) {
           mgPerCartridge = 20 * volume; // 2% = 20mg/ml
       } else if (drug.name.toLowerCase().includes('mepivacaine')) {
           mgPerCartridge = 30 * volume; // 3% = 30mg/ml (Using 3% as conservative standard for Scandonest Plain)
       } else if (drug.name.toLowerCase().includes('prilocaine')) {
           mgPerCartridge = 30 * volume; // 3% = 30mg/ml
       } else if (drug.name.toLowerCase().includes('bupivacaine')) {
           mgPerCartridge = 5 * volume; // 0.5% = 5mg/ml
       }

       if (mgPerCartridge > 0) {
           const maxTotalMg = weightNum * drug.doseMgPerKg;
           // Round down to nearest 0.5 for safety, or 1 decimal
           const maxCartridges = Math.floor((maxTotalMg / mgPerCartridge) * 10) / 10;
           
           return (
            <div className="mt-3 py-2 px-3 bg-gray-50 border border-gray-200 inline-block rounded-sm">
               <span className="block text-[9px] font-bold uppercase text-gray-500 tracking-wider mb-1">Max Safe Dose</span>
               <span className="text-xl font-bold text-black leading-none">{maxCartridges} <span className="text-sm font-normal text-gray-400">cartridges (2.2ml)</span></span>
               <span className="block text-[9px] mt-1 text-gray-400">Based on {mgPerCartridge}mg/carpule</span>
            </div>
          );
       }
    }

    return null;
  };

  const getDoseText = (drug: Drug) => {
    if (ageProfile === 'adult') return drug.adultDose;
    return drug.childDose;
  };

  return (
    <div className="animate-fade-in">
       <div className="flex justify-between items-baseline border-b-2 border-black pb-4 mb-8">
          <div className="text-[10px] font-bold uppercase tracking-widest">{drugs.length} Medications Identified</div>
       </div>
       <div className="space-y-12">
        {drugs.map((drug) => (
          <div key={drug.name} className="flex flex-col md:flex-row gap-8 pb-12 border-b border-gray-100 last:border-0">
             <div className="md:w-1/3">
                <div className="flex items-start gap-3">
                    <h2 className="text-3xl font-semibold uppercase leading-tight tracking-tight">{drug.name}</h2>
                    {drug.tier && (
                        <span className="bg-black text-white text-[8px] px-2 py-1 uppercase tracking-widest font-bold rounded-sm mt-1 whitespace-nowrap">
                            {drug.tier}
                        </span>
                    )}
                </div>
                
                {drug.brandNames && drug.brandNames.length > 0 && (
                    <p className="text-xs text-gray-400 font-medium mt-1 mb-2 italic">
                        Brands: {drug.brandNames.join(', ')}
                    </p>
                )}

                <div className="mt-4 flex flex-wrap gap-2 mb-4">
                  {drug.tags.split(' ').slice(0, 5).map((t, i) => (
                    <span key={i} className="bg-gray-100 text-[9px] px-2 py-1 uppercase tracking-wider font-semibold text-gray-500">{t}</span>
                  ))}
                </div>
                
                {/* Dosage Text Section */}
                <div className="border-l-2 border-blue-500 pl-4 py-1 mb-4">
                    <span className="block text-[9px] font-bold uppercase text-gray-400 tracking-widest mb-1">
                        {ageProfile === 'adult' ? 'Standard Adult Dose' : 'Pediatric Guideline'}
                    </span>
                    <p className="text-sm font-medium leading-relaxed">
                        {getDoseText(drug) || "Refer to specialist guidelines."}
                    </p>
                </div>

                {getDoseDisplay(drug)}
             </div>
             
             <div className="md:w-1/3 text-sm">
               <span className="block text-[10px] font-bold opacity-30 mb-2 uppercase tracking-widest">Indication</span>
               <p className={`leading-relaxed font-medium ${drug.indication.toLowerCase().includes('mronj') ? 'text-alert-red font-bold' : ''}`}>
                   {drug.indication}
               </p>
             </div>

             <div className="md:w-1/3 text-sm">
               <span className="block text-[10px] font-bold opacity-30 mb-2 uppercase tracking-widest">Contraindication</span>
               <p className={`leading-relaxed font-medium ${drug.ci.toLowerCase().includes('allergy') || drug.ci.toLowerCase().includes('mronj') ? 'text-alert-red' : ''}`}>
                 {drug.ci}
               </p>
             </div>
          </div>
        ))}
       </div>
    </div>
  );
};

export default DrugList;