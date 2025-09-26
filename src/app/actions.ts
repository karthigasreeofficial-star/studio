'use server';

import { getPersonalizedWellnessTips } from '@/ai/flows/ai-powered-wellness-tips';
import { z } from 'zod';

const inputSchema = z.object({
  bmi: z.number(),
});

export async function getWellnessTipsAction(input: { bmi: number }): Promise<{ wellnessTips: string } | { error: string }> {
  const validatedInput = inputSchema.safeParse(input);
  if (!validatedInput.success) {
    return { error: 'Invalid input.' };
  }
  
  try {
    const result = await getPersonalizedWellnessTips(validatedInput.data);
    return result;
  } catch (error) {
    console.error('Error fetching wellness tips:', error);
    return { error: 'Failed to generate wellness tips. Please try again.' };
  }
}
