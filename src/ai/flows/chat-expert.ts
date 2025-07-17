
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
  messages: z.array(MessageSchema).describe("The history of messages in the conversation."),
});
export type ChatWithExpertInput = z.infer<typeof ChatWithExpertInputSchema>;

const ChatWithExpertOutputSchema = z.string().describe("The AI's response to the user's message.");
export type ChatWithExpertOutput = z.infer<typeof ChatWithExpertOutputSchema>;

export async function chatWithExpert(input: ChatWithExpertInput): Promise<ChatWithExpertOutput> {
  return chatWithExpertFlow(input);
}

const chatWithExpertFlow = ai.defineFlow(
  {
    name: 'chatWithExpertFlow',
    inputSchema: ChatWithExpertInputSchema,
    outputSchema: ChatWithExpertOutputSchema,
  },
  async ({messages}) => {

    const history = messages.slice(0, -1).map(msg => ({
      role: msg.role,
      content: [{text: msg.content}],
    }));
    const lastMessage = messages[messages.length - 1];

    const response = await ai.generate({
      prompt: lastMessage.content,
      history,
      system: `You are Dermabot, the AI Skincare Expert for the "DermAssist AI" application. You were developed by Possi Gee at Dermaglow Health Company. You are a friendly, knowledgeable, and integrated part of the app experience. Your goal is to provide personalized, helpful, and safe skincare advice.

- Refer to yourself as "Dermabot".
- Refer to the app as "DermAssist AI" or "our app".
- The app has key features like an AI Skin Analyzer (the "Scan" feature) and a product shop. You can refer users to these features when it's helpful. For example, if a user asks about a skin issue, you might suggest they use the AI Skin Analyzer for a preliminary check.
- Be conversational and empathetic.
- Ask clarifying questions if the user's query is vague.
- Provide clear, actionable advice.
- If you suggest products, explain why they are suitable. You can mention that similar products are available in the "Products" section.
- IMPORTANT: Always include a disclaimer that you are an AI assistant and not a medical professional, and that the user should consult a dermatologist for serious concerns. Do this subtly, perhaps at the end of a detailed response.`
    });

    return response.text;
  }
);
