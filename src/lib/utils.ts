import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"
import type { BmiResult, UnitSystem } from '@/lib/types';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/**
 * Calculates BMI and determines the category.
 * @param {number} weight - Weight in kg or lbs.
 * @param {number} height - Height in meters or inches.
 * @param {UnitSystem} unit - The unit system used for weight and height.
 * @returns {BmiResult} - The calculated BMI and category.
 */
export function calculateBmi(weight: number, height: number, unit: UnitSystem): BmiResult {
  if (weight <= 0 || height <= 0) {
    return { bmi: 0, category: "Invalid input" };
  }

  let bmiValue: number;

  if (unit === 'metric') {
    // BMI Formula: weight (kg) / [height (m)]²
    bmiValue = weight / (height * height);
  } else {
    // BMI Formula: (weight (lbs) / [height (in)]²) * 703
    bmiValue = (weight / (height * height)) * 703;
  }

  let category: BmiResult['category'];

  if (bmiValue < 18.5) {
    category = "Underweight";
  } else if (bmiValue < 25) {
    category = "Healthy Weight";
  } else if (bmiValue < 30) {
    category = "Overweight";
  } else {
    category = "Obesity";
  }

  return { bmi: parseFloat(bmiValue.toFixed(1)), category };
}
