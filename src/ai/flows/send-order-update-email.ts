'use server';

/**
 * @fileOverview A flow to simulate sending an order update email.
 *
 * - sendOrderUpdateEmail - Simulates sending an email notification.
 * - SendOrderUpdateEmailInput - The input type for the flow.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

export const SendOrderUpdateEmailInputSchema = z.object({
  orderId: z.string().describe("The ID of the order that was updated."),
  status: z.string().describe("The new status of the order."),
  recipientEmail: z.string().email().describe("The email address of the customer."),
});
export type SendOrderUpdateEmailInput = z.infer<typeof SendOrderUpdateEmailInputSchema>;

export async function sendOrderUpdateEmail(input: SendOrderUpdateEmailInput): Promise<{success: boolean}> {
  return sendOrderUpdateEmailFlow(input);
}

const sendOrderUpdateEmailFlow = ai.defineFlow(
  {
    name: 'sendOrderUpdateEmailFlow',
    inputSchema: SendOrderUpdateEmailInputSchema,
    outputSchema: z.object({ success: z.boolean() }),
  },
  async ({ orderId, status, recipientEmail }) => {
    // In a real application, you would integrate with an email service
    // like SendGrid, Mailgun, or AWS SES here.
    // For this prototype, we'll just log the action to the console
    // to simulate that an email has been sent.
    
    console.log(`
      ===============================================
      SIMULATING EMAIL NOTIFICATION
      -----------------------------------------------
      To: ${recipientEmail}
      From: DermAssist AI <noreply@dermassist.ai>
      Subject: Your Order #${orderId.slice(-6)} has been updated!
      
      Hi there,
      
      This is a notification to let you know that the status of your order
      #${orderId.slice(-6)} is now: ${status.toUpperCase()}.
      
      You can view your order details here: /orders/${orderId}
      
      Thank you for shopping with us!
      ===============================================
    `);
    
    // We'll always return success in this simulation.
    return { success: true };
  }
);
