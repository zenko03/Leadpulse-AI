import { Injectable } from '@nestjs/common';
import { Resend } from 'resend';
import { env } from '@/config';
import { Logger } from '@/utils/logger';

export interface SendEmailParams {
    to: string | string[];
    subject: string;
    html: string;
    from?: string;
    replyTo?: string;
    tags?: { name: string; value: string }[];
}

export interface EmailResponse {
    id: string;
    success: boolean;
    error?: string;
}

@Injectable()
export class ResendProvider {
    private readonly logger = new Logger('ResendProvider');
    private readonly resend: Resend;
    private readonly fromEmail: string;

    constructor() {
        this.resend = new Resend(env.RESEND_API_KEY);
        this.fromEmail = env.RESEND_FROM_EMAIL;
        this.logger.log(`✅ Resend initialized with from: ${this.fromEmail}`);
    }

    /**
     * Send a single email
     */
    async sendEmail(params: SendEmailParams): Promise<EmailResponse> {
        try {
            this.logger.log(`Sending email to ${params.to}`);

            const { data, error } = await this.resend.emails.send({
                from: params.from || this.fromEmail,
                to: Array.isArray(params.to) ? params.to : [params.to],
                subject: params.subject,
                html: params.html,
                replyTo: params.replyTo,
                tags: params.tags,
            });

            if (error) {
                this.logger.error('Failed to send email:', error);
                return {
                    id: '',
                    success: false,
                    error: error.message || 'Unknown error',
                };
            }

            this.logger.log(`✅ Email sent successfully: ${data?.id}`);
            return {
                id: data?.id || '',
                success: true,
            };
        } catch (error: any) {
            this.logger.error('Exception while sending email:', error);
            return {
                id: '',
                success: false,
                error: error.message || 'Failed to send email',
            };
        }
    }

    /**
     * Send bulk emails (batch)
     */
    async sendBulkEmails(emails: SendEmailParams[]): Promise<EmailResponse[]> {
        this.logger.log(`Sending ${emails.length} emails in bulk`);

        const results = await Promise.allSettled(
            emails.map(email => this.sendEmail(email))
        );

        return results.map((result, index) => {
            if (result.status === 'fulfilled') {
                return result.value;
            } else {
                this.logger.error(`Failed to send email ${index}:`, result.reason);
                return {
                    id: '',
                    success: false,
                    error: result.reason?.message || 'Failed to send',
                };
            }
        });
    }

    /**
     * Generate a professional cold email HTML template
     */
    generateEmailTemplate(params: {
        recipientName: string;
        storeName: string;
        emailBody: string;
        senderName?: string;
    }): string {
        const { recipientName, storeName, emailBody, senderName = 'LeadPulse Team' } = params;

        return `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Email from ${senderName}</title>
</head>
<body style="margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; background-color: #f4f4f5; color: #18181b;">
    <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #f4f4f5; padding: 40px 20px;">
        <tr>
            <td align="center">
                <table width="600" cellpadding="0" cellspacing="0" style="background-color: #ffffff; border-radius: 12px; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1); overflow: hidden;">
                    <!-- Header -->
                    <tr>
                        <td style="background: linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%); padding: 30px; text-align: center;">
                            <h1 style="margin: 0; color: #ffffff; font-size: 24px; font-weight: 600;">
                                ${storeName}
                            </h1>
                        </td>
                    </tr>
                    
                    <!-- Body -->
                    <tr>
                        <td style="padding: 40px 30px;">
                            <p style="margin: 0 0 20px; font-size: 16px; line-height: 1.6; color: #3f3f46;">
                                Hi ${recipientName},
                            </p>
                            
                            <div style="font-size: 16px; line-height: 1.8; color: #3f3f46; white-space: pre-wrap;">
${emailBody}
                            </div>
                        </td>
                    </tr>
                    
                    <!-- Footer -->
                    <tr>
                        <td style="background-color: #f4f4f5; padding: 20px 30px; text-align: center; border-top: 1px solid #e4e4e7;">
                            <p style="margin: 0; font-size: 14px; color: #71717a;">
                                Sent with ❤️ by ${senderName}
                            </p>
                            <p style="margin: 10px 0 0; font-size: 12px; color: #a1a1aa;">
                                This email was sent to you because we believe we can help grow your business.
                            </p>
                        </td>
                    </tr>
                </table>
            </td>
        </tr>
    </table>
</body>
</html>
        `.trim();
    }
}
