export interface Drug {
  name: string;
  brandNames?: string[];
  tags: string;
  indication: string;
  ci: string;
  ageLimit: number;
  avoid: string[];
  doseMgPerKg?: number;
  adultDose?: string;
  childDose?: string;
  tier?: string; // e.g. "First Line", "Second Line"
}

export interface ParseResult {
  text: string;
  confidence: number;
}

export type AgeProfile = 'adult' | 'child';

export type TagType = 'condition' | 'exclusion';