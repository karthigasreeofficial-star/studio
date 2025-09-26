'use server';

/**
 * @fileOverview Provides tailored health and wellness advice based on the user's BMI.
 *
 * - getPersonalizedWellnessTips - A function that generates personalized health and wellness tips based on the user's BMI.
 * - PersonalizedWellnessTipsInput - The input type for the getPersonalizedWellnessTips function.
 * - PersonalizedWellnessTipsOutput - The return type for the getPersonalizedWellnessTips function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const PersonalizedWellnessTipsInputSchema = z.object({
  bmi: z.number().describe('The user BMI.'),
});
export type PersonalizedWellnessTipsInput = z.infer<
  typeof PersonalizedWellnessTipsInputSchema
>;

const PersonalizedWellnessTipsOutputSchema = z.object({
  wellnessTips: z
    .string()
    .describe('Personalized health and wellness tips based on the BMI.'),
});
export type PersonalizedWellnessTipsOutput = z.infer<
  typeof PersonalizedWellnessTipsOutputSchema
>;

export async function getPersonalizedWellnessTips(
  input: PersonalizedWellnessTipsInput
): Promise<PersonalizedWellnessTipsOutput> {
  return personalizedWellnessTipsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'personalizedWellnessTipsPrompt',
  input: {schema: PersonalizedWellnessTipsInputSchema},
  output: {schema: PersonalizedWellnessTipsOutputSchema},
  prompt: `You are a wellness expert providing personalized health and wellness tips based on the user's BMI.

  Based on the following BMI:
  BMI: {{{bmi}}}

  Provide tailored advice. Focus on resources that would benefit the individual.
  Do not start by stating the BMI, instead just jump straight into the advice.
  Do not mention that you are a wellness expert or any similar introduction.
  Do not give advice that contradicts a doctor or medical expert.
  
  wellnessTips:`,
});

const personalizedWellnessTipsFlow = ai.defineFlow(
  {
    name: 'personalizedWellnessTipsFlow',
    inputSchema: PersonalizedWellnessTipsInputSchema,
    outputSchema: PersonalizedWellnessTipsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
