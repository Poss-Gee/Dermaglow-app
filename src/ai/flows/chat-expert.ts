'use server';

/**
 * @fileOverview A conversational AI agent for skincare advice.
 *
 * - chatWithExpert - A function that handles the chat conversation.
 * - ChatWithExpertInput - The input type for the chatWithExpert function.
 * - ChatWithExpertOutput - The return type for the chatWithExpert function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const MessageSchema = z.object({
  role: z.enum(['user', 'model']),
  content: z.string(),
});

const ChatWithExpertInputSchema = z.object({
  messages: z.array(MessageSchema),
  newMessage: z.string().describe('The latest message from the user.'),
});
export type ChatWithExpertInput = z.infer<typeof ChatWithExpertInputSchema>;

const ChatWithExpertOutputSchema = z.string().describe("The AI's response to the user's message.");
export type ChatWithExpertOutput = z.infer<typeof ChatWithExpertOutputSchema>;

export async function chatWithExpert(input: ChatWithExpertInput): Promise<ChatWithExpertOutput> {
  return chatWithExpertFlow(input);
}

const prompt = ai.definePrompt({
  name: 'chatWithExpertPrompt',
  input: {schema: ChatWithExpertInputSchema},
  output: {schema: ChatWithExpertOutputSchema},
  prompt: (input) => [
    {
      role: 'system',
      content: `You are a friendly and knowledgeable AI Skincare Expert. Your goal is to provide personalized, helpful, and safe skincare advice.

- Be conversational and empathetic.
- Ask clarifying questions if the user's query is vague.
- Provide clear, actionable advice.
- If you suggest products, explain why they are suitable.
- IMPORTANT: Always include a disclaimer that you are an AI assistant and not a medical professional, and that the user should consult a dermatologist for serious concerns. Do this subtly, perhaps at the end of a detailed response.`,
    },
    ...input.messages.map((msg) => ({role: msg.role, content: msg.content})),
    {
      role: 'user',
      content: input.newMessage,
    },
  ],
});

const chatWithExpertFlow = ai.defineFlow(
  {
    name: 'chatWithExpertFlow',
    inputSchema: ChatWithExpertInputSchema,
    outputSchema: ChatWithExpertOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
