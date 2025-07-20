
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
  customerName: z.string().describe("The name of the customer."),
});
export type SendOrderUpdateEmailInput = z.infer<typeof SendOrderUpdateEmailInputSchema>;

export async function sendOrderUpdateEmail(input: SendOrderUpdateEmailInput): Promise<{success: boolean; error?: string}> {
  return sendOrderUpdateEmailFlow(input);
}

const sendOrderUpdateEmailFlow = ai.defineFlow(
  {
    name: 'sendOrderUpdateEmailFlow',
    inputSchema: SendOrderUpdateEmailInputSchema,
    outputSchema: z.object({ success: z.boolean(), error: z.string().optional() }),
  },
  async ({ orderId, status, recipientEmail, customerName }) => {
    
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
      <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif, 'Apple Color Emoji', 'Segoe UI Emoji', 'Segoe UI Symbol'; line-height: 1.6; color: #333;">
        <div style="max-width: 600px; margin: 20px auto; padding: 20px; border: 1px solid #ddd; border-radius: 12px; background-color: #f9f9f9;">
          <h2 style="color: #333; border-bottom: 2px solid #eee; padding-bottom: 10px;">Great News About Your Order!</h2>
          <p>Hi ${customerName},</p>
          <p>This is your friendly neighborhood DermaBot with an exciting update. Your order <strong>#${orderId.slice(-6)}</strong> is on the move!</p>
          <p style="font-size: 1.2em; font-weight: bold; margin: 20px 0; text-align: center;">New Status: <span style="padding: 8px 12px; background-color: #E6E6FA; border-radius: 8px;">${status.toUpperCase()}</span></p>
          <p>We're so excited for you to receive your products and start your journey towards healthier, happier skin. You've made a great choice!</p>
          <p>You can view the full details of your order by visiting the "My Orders" section in the app.</p>
          <p style="margin-top: 25px;">Thank you for trusting us with your skincare needs.</p>
          <p><em>- The DermaBot Ai Team (and Possi!)</em></p>
        </div>
      </div>
    `;

    try {
        const info = await transporter.sendMail({
            from: `"DermaBot Ai" <${process.env.EMAIL_USER}>`,
            to: recipientEmail,
            subject: `Update on your DermaBot Ai Order #${orderId.slice(-6)}`,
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
