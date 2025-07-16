'use server';

/**
 * @fileOverview Generates a personalized daily skincare tip.
 *
 * - getDailyTip - A function that returns a skincare tip based on skin type.
 * - DailyTipInput - The input type for the getDailyTip function.
 * - DailyTipOutput - The return type for the getDailyTip function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const DailyTipInputSchema = z.object({
  skinType: z.string().describe('The user\'s skin type (e.g., Oily, Dry, Combination, Sensitive, Normal).'),
});
export type DailyTipInput = z.infer<typeof DailyTipInputSchema>;

const DailyTipOutputSchema = z.object({
    title: z.string().describe("A short, catchy title for the tip."),
    tip: z.string().describe('A personalized, actionable skincare tip for the user.'),
});
export type DailyTipOutput = z.infer<typeof DailyTipOutputSchema>;

export async function getDailyTip(input: DailyTipInput): Promise<DailyTipOutput> {
  return dailyTipFlow(input);
}

const prompt = ai.definePrompt({
  name: 'dailyTipPrompt',
  input: {schema: DailyTipInputSchema},
  output: {schema: DailyTipOutputSchema},
  prompt: `You are an AI Skincare Expert. Generate a single, concise, and helpful daily skincare tip for a user with "{{skinType}}" skin. The tip should be easy to understand and implement. Provide a short, catchy title for the tip.`,
});

const dailyTipFlow = ai.defineFlow(
  {
    name: 'dailyTipFlow',
    inputSchema: DailyTipInputSchema,
    outputSchema: DailyTipOutputSchema,
  },
  async (input) => {
    const {output} = await prompt(input);
    return output!;
  }
);
