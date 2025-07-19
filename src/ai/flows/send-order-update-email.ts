
'use server';

/**
 * @fileOverview A flow to send a real order update email using Nodemailer.
 *
 * - sendOrderUpdateEmail - Sends an email notification to a customer.
 * - SendOrderUpdateEmailInput - The input type for the flow.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';
import nodemailer from 'nodemailer';

const SendOrderUpdateEmailInputSchema = z.object({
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
    outputSchema: z.object({ success: z.boolean(), error: z.string().optional() }),
  },
  async ({ orderId, status, recipientEmail }) => {
    
    // Check for email configuration in environment variables
    if (!process.env.EMAIL_HOST || !process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
        console.error("Email service is not configured. Please set EMAIL_HOST, EMAIL_USER, and EMAIL_PASS in your .env file.");
        return { success: false, error: "Email service not configured on the server." };
    }

    // Create a transporter object using SMTP transport
    const transporter = nodemailer.createTransport({
        host: process.env.EMAIL_HOST,
        port: Number(process.env.EMAIL_PORT) || 587,
        secure: (process.env.EMAIL_PORT === '465'), // true for 465, false for other ports
        auth: {
            user: process.env.EMAIL_USER,
            pass: process.env.EMAIL_PASS,
        },
    });

    const emailHtml = `
      <div style="font-family: sans-serif; line-height: 1.6;">
        <h2>Order Update</h2>
        <p>Hi there,</p>
        <p>This is a notification to let you know that the status of your order <strong>#${orderId.slice(-6)}</strong> is now: <strong>${status.toUpperCase()}</strong>.</p>
        <p>Thank you for shopping with us!</p>
        <p><em>- The DermAssist AI Team</em></p>
      </div>
    `;

    try {
        const info = await transporter.sendMail({
            from: `"DermAssist AI" <${process.env.EMAIL_USER}>`,
            to: recipientEmail,
            subject: `Your DermAssist AI Order #${orderId.slice(-6)} has been updated!`,
            html: emailHtml,
        });

        console.log("Message sent: %s", info.messageId);
        return { success: true };

    } catch (error) {
        console.error("Error sending email:", error);
        return { success: false, error: "Failed to send email." };
    }
  }
);
