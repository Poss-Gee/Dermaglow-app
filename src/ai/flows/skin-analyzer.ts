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
});
export type AnalyzeSkinInput = z.infer<typeof AnalyzeSkinInputSchema>;

const AnalyzeSkinOutputSchema = z.object({
  issues: z
    .array(z.string())
    .describe('A list of potential skin issues identified in the photo, such as acne, wrinkles, and dark spots.'),
  confidenceLevels: z
    .array(z.number())
    .describe('A list of confidence levels for each identified issue.'),
  overallHealth: z.string().describe('An overall assessment of the skin health.'),
});

export type AnalyzeSkinOutput = z.infer<typeof AnalyzeSkinOutputSchema>;

export async function analyzeSkin(input: AnalyzeSkinInput): Promise<AnalyzeSkinOutput> {
  return analyzeSkinFlow(input);
}

const prompt = ai.definePrompt({
  name: 'analyzeSkinPrompt',
  input: {schema: AnalyzeSkinInputSchema},
  output: {schema: AnalyzeSkinOutputSchema},
  prompt: `You are an AI skincare assistant that can analyze a photo of skin and identify potential skin issues.

  Analyze the following photo and provide a list of potential skin issues (specifically look for acne, wrinkles, and dark spots), a confidence level for each issue, and an overall assessment of the skin health.

  Photo: {{media url=photoDataUri}}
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
