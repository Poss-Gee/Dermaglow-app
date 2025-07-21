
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
    
    if (!process.env.EMAIL_HOST || !process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
        console.error("Email service is not configured. Please set EMAIL_HOST, EMAIL_USER, and EMAIL_PASS in your .env file.");
        return { success: false, error: "Email service not configured on the server." };
    }

    const transporter = nodemailer.createTransport({
        host: process.env.EMAIL_HOST,
        port: Number(process.env.EMAIL_PORT) || 587,
        secure: (process.env.EMAIL_PORT === '465'),
        auth: {
            user: process.env.EMAIL_USER,
            pass: process.env.EMAIL_PASS,
        },
    });

    // Dynamic content based on order status
    let subject = '';
    let headline = '';
    let message = '';
    const formattedOrderId = `#${orderId.slice(-6)}`;

    switch (status.toLowerCase()) {
        case 'processing':
            subject = `✅ Your DermaBot Ai Order ${formattedOrderId} is Confirmed!`;
            headline = "Your Order is Confirmed!";
            message = `<p>Thank you for your purchase, ${customerName}! We've received your order and our team is currently preparing your items with care. You're one step closer to amazing skin!</p><p>You'll receive another notification once your goodies have shipped.</p>`;
            break;
        case 'shipped':
            subject = `🚚 Your DermaBot Ai Order ${formattedOrderId} is on its way!`;
            headline = "Great News! Your Order Has Shipped!";
            message = `<p>Get ready, ${customerName}! Your DermaBot Ai order is officially on its way to you.</p><p>You can track its journey in the "My Orders" section of the app. We can't wait for you to unbox your new skincare routine!</p>`;
            break;
        case 'delivered':
            subject = `🎉 Your DermaBot Ai Order ${formattedOrderId} has been Delivered!`;
            headline = "It's Arrived!";
            message = `<p>Exciting news, ${customerName}! Your order has been delivered. We hope you love your new products as much as we do.</p><p>Thank you for letting us be a part of your skincare journey. Feel free to share your experience with us in the app!</p>`;
            break;
        default: // 'Cancelled' or other statuses
            subject = `Update on your DermaBot Ai Order ${formattedOrderId}`;
            headline = "An Update on Your Order";
            message = `<p>Hi ${customerName},</p><p>This is your friendly neighborhood DermaBot with an update. The status of your order <strong>${formattedOrderId}</strong> is now: <strong>${status.toUpperCase()}</strong></p>`;
    }


    const emailHtml = `
      <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif, 'Apple Color Emoji', 'Segoe UI Emoji', 'Segoe UI Symbol'; line-height: 1.6; color: #333;">
        <div style="max-width: 600px; margin: 20px auto; padding: 20px; border: 1px solid #ddd; border-radius: 12px; background-color: #f9f9f9;">
          <h2 style="color: #333; border-bottom: 2px solid #eee; padding-bottom: 10px;">${headline}</h2>
          ${message}
          <p>You can always view the full details of your order by visiting the "My Orders" section in the app.</p>
          <p style="margin-top: 25px;">Thank you for trusting us with your skincare needs.</p>
          <p><em>- Possi Gee &amp; the DermaBot Ai Team</em></p>
        </div>
      </div>
    `;

    try {
        const info = await transporter.sendMail({
            from: `"DermaBot Ai" <${process.env.EMAIL_USER}>`,
            to: recipientEmail,
            subject: subject,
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
