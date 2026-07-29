import { Injectable, Inject } from '@nestjs/common';
import { ResendProvider } from '@/providers/resend.provider';
import { ScrapingRepository } from '@/modules/scraping/scraping.repository';
import { QuotaService } from '@/modules/quota/quota.service';
import { SendEmailDto, SendBulkEmailDto } from './dto/send-email.dto';
import { Logger } from '@/utils/logger';

@Injectable()
export class EmailService {
    private readonly logger = new Logger('EmailService');

    constructor(
        @Inject(ResendProvider) private readonly resendProvider: ResendProvider,
        @Inject(ScrapingRepository) private readonly scrapingRepository: ScrapingRepository,
        @Inject(QuotaService) private readonly quotaService: QuotaService,
    ) {
        this.logger.log('✅ EmailService initialized');
        this.logger.log('   - ResendProvider:', !!this.resendProvider);
        this.logger.log('   - ScrapingRepository:', !!this.scrapingRepository);
        this.logger.log('   - QuotaService:', !!this.quotaService);
    }

    /**
     * Send a single email to a lead
     */
    async sendEmail(dto: SendEmailDto) {
        this.logger.log(`Sending email to ${dto.to}`);

        // In development/test mode, redirect all emails to test address
        const isDevelopment = process.env.NODE_ENV !== 'production';
        const testEmail = 'zenkosama22@gmail.com';
        const actualRecipient = dto.to;
        const recipientEmail = isDevelopment ? testEmail : actualRecipient;

        // Add note in body if redirected
        let emailBody = dto.body;
        if (isDevelopment && actualRecipient !== testEmail) {
            emailBody = `[TEST MODE - Original recipient: ${actualRecipient}]\n\n${dto.body}`;
        }

        // Generate HTML template
        const html = this.resendProvider.generateEmailTemplate({
            recipientName: dto.recipientName || 'there',
            storeName: dto.storeName || 'Your Store',
            emailBody: emailBody,
            senderName: 'LeadPulse AI',
        });

        // Send email via Resend
        const result = await this.resendProvider.sendEmail({
            to: recipientEmail,
            subject: isDevelopment && actualRecipient !== testEmail
                ? `[TEST] ${dto.subject} (for ${actualRecipient})`
                : dto.subject,
            html,
            tags: [
                { name: 'type', value: 'cold-outreach' },
                { name: 'leadId', value: dto.leadId || 'unknown' },
                { name: 'environment', value: isDevelopment ? 'development' : 'production' },
            ],
        });

        // If email sent successfully and leadId provided, update lead status
        if (result.success && dto.leadId) {
            try {
                await this.scrapingRepository.updateLeadStatus(dto.leadId, 'CONTACTED');
                this.logger.log(`✅ Lead ${dto.leadId} status updated to CONTACTED`);

                // Increment email quota if workspaceId provided
                if (dto.workspaceId) {
                    await this.quotaService.incrementEmailUsage(dto.workspaceId, 1);
                    this.logger.log(`📊 Incremented email quota for workspace ${dto.workspaceId}`);
                }
            } catch (error: any) {
                this.logger.error(`Failed to update lead status:`, error.message);
            }
        }

        return {
            success: result.success,
            emailId: result.id,
            error: result.error,
            message: result.success
                ? isDevelopment && actualRecipient !== testEmail
                    ? `Email sent to test address (${testEmail}) - Original recipient: ${actualRecipient}`
                    : 'Email sent successfully'
                : `Failed to send email: ${result.error}`,
        };
    }

    /**
     * Send bulk emails to multiple leads
     */
    async sendBulkEmails(dto: SendBulkEmailDto) {
        this.logger.log(`Sending ${dto.emails.length} emails in bulk`);

        const results = await Promise.allSettled(
            dto.emails.map(email => this.sendEmail(email))
        );

        const successCount = results.filter(
            r => r.status === 'fulfilled' && r.value.success
        ).length;

        const failedCount = results.length - successCount;

        return {
            total: results.length,
            success: successCount,
            failed: failedCount,
            results: results.map((result, index) => {
                if (result.status === 'fulfilled') {
                    return {
                        email: dto.emails[index].to,
                        ...result.value,
                    };
                } else {
                    return {
                        email: dto.emails[index].to,
                        success: false,
                        error: result.reason?.message || 'Unknown error',
                    };
                }
            }),
        };
    }

    /**
     * Get email sending statistics for a workspace
     */
    async getEmailStats(workspaceId: string) {
        // This would typically query a database table tracking sent emails
        // For now, we'll return mock data
        return {
            totalSent: 0,
            totalOpened: 0,
            totalClicked: 0,
            totalReplied: 0,
            openRate: 0,
            clickRate: 0,
            replyRate: 0,
        };
    }
}
