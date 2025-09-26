export type UnitSystem = 'metric' | 'imperial';

export type BmiResult = {
  bmi: number;
  category: 'Underweight' | 'Healthy Weight' | 'Overweight' | 'Obesity' | 'Invalid input';
};

export type HistoryEntry = BmiResult & {
  id: string;
  weight: number;
  height: number;
  unit: UnitSystem;
  date: string;
};
