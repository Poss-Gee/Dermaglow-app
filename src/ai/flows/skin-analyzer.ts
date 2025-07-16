'use server';

/**
 * @fileOverview Skin analyzer AI agent.
 *
 * - analyzeSkin - A function that handles the skin analysis process.
 * - AnalyzeSkinInput - The input type for the analyzeSkin function.
 * - AnalyzeSkinOutput - The return type for the analyzeSkin function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AnalyzeSkinInputSchema = z.object({
  photoDataUri: z
    .string()
    .describe(
      "A photo of skin, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
  skinType: z.string().describe('The user specified skin type.'),
});
export type AnalyzeSkinInput = z.infer<typeof AnalyzeSkinInputSchema>;

const AnalyzeSkinOutputSchema = z.object({
  isSkin: z.boolean().describe("Whether or not the image appears to be of human skin."),
  issues: z
    .array(z.string())
    .describe('A list of potential skin issues identified in the photo, such as acne, wrinkles, and dark spots.'),
  confidenceLevels: z
    .array(z.number())
    .describe('A list of confidence levels for each identified issue.'),
  overallHealth: z.string().describe('An overall assessment of the skin health.'),
  advice: z.string().describe('Personalized skincare advice based on the skin analysis. This should include product suggestions and a tailored skincare routine.'),
});

export type AnalyzeSkinOutput = z.infer<typeof AnalyzeSkinOutputSchema>;

export async function analyzeSkin(input: AnalyzeSkinInput): Promise<AnalyzeSkinOutput> {
  return analyzeSkinFlow(input);
}

const prompt = ai.definePrompt({
  name: 'analyzeSkinPrompt',
  input: {schema: AnalyzeSkinInputSchema},
  output: {schema: AnalyzeSkinOutputSchema},
  prompt: `You are an AI skincare assistant. Your task is to analyze a user's skin from a photo and their self-reported skin type to provide a comprehensive analysis and personalized advice.
  
  0. **VALIDATION:** First, examine the photo to determine if it is a picture of human skin. If it is not, set 'isSkin' to false and do not proceed with the analysis; the other fields can be empty.

  1.  **Analyze the Photo:** If the image is valid, identify potential skin issues. Specifically look for acne, wrinkles, and dark spots. For each issue, provide a confidence level.
  2.  **Assess Overall Health:** Give a brief, overall assessment of the skin's health.
  3.  **Provide Personalized Advice:** Based on the analysis and the user's skin type, provide tailored skincare advice. This advice must include specific product suggestions and a detailed, tailored skincare routine (e.g., morning and night steps).

  User's Skin Type: {{{skinType}}}
  Photo for Analysis: {{media url=photoDataUri}}
  `,
});

const analyzeSkinFlow = ai.defineFlow(
  {
    name: 'analyzeSkinFlow',
    inputSchema: AnalyzeSkinInputSchema,
    outputSchema: AnalyzeSkinOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
