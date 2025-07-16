'use server';

/**
 * @fileOverview Provides personalized skincare advice based on AI analysis of a skin photo.
 *
 * - getPersonalizedAdvice - A function that generates personalized skincare advice.
 * - PersonalizedAdviceInput - The input type for the getPersonalizedAdvice function.
 * - PersonalizedAdviceOutput - The return type for the getPersonalizedAdvice function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const PersonalizedAdviceInputSchema = z.object({
  skinPhotoDataUri: z
    .string()
    .describe(
      "A photo of the user's skin, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
  skinAnalysis: z.string().describe('The AI analysis of the skin photo.'),
  skinType: z.string().describe('The user specified skin type.'),
});
export type PersonalizedAdviceInput = z.infer<typeof PersonalizedAdviceInputSchema>;

const PersonalizedAdviceOutputSchema = z.object({
  advice: z.string().describe('Personalized skincare advice based on the skin analysis. This should include product suggestions and a tailored skincare routine.'),
});
export type PersonalizedAdviceOutput = z.infer<typeof PersonalizedAdviceOutputSchema>;

export async function getPersonalizedAdvice(input: PersonalizedAdviceInput): Promise<PersonalizedAdviceOutput> {
  return personalizedAdviceFlow(input);
}

const prompt = ai.definePrompt({
  name: 'personalizedAdvicePrompt',
  input: {schema: PersonalizedAdviceInputSchema},
  output: {schema: PersonalizedAdviceOutputSchema},
  prompt: `You are a skincare expert providing personalized advice.

  Based on the analysis of the user's skin photo and their skin type, provide tailored skincare advice.

  Skin Analysis: {{{skinAnalysis}}}
  Skin Type: {{{skinType}}}
  Photo: {{media url=skinPhotoDataUri}}

  Provide specific and actionable recommendations. Your advice should include both product suggestions and a detailed, tailored skincare routine (e.g., morning and night steps).
  `,
});

const personalizedAdviceFlow = ai.defineFlow(
  {
    name: 'personalizedAdviceFlow',
    inputSchema: PersonalizedAdviceInputSchema,
    outputSchema: PersonalizedAdviceOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
