import { Controller, Post, Get, Body, Param, UseGuards, Inject } from '@nestjs/common';
import { EmailService } from './email.service';
import { SendEmailDto, SendBulkEmailDto } from './dto/send-email.dto';
import { JwtAuthGuard } from '@/modules/auth/guards/jwt-auth.guard';

@Controller('emails')
@UseGuards(JwtAuthGuard)
export class EmailController {
    constructor(@Inject(EmailService) private readonly emailService: EmailService) {
        console.log('🏗️ EmailController initialized');
        console.log('   - EmailService:', !!this.emailService);
    }

    /**
     * Send a single email
     * POST /api/v1/emails/send
     */
    @Post('send')
    async sendEmail(@Body() dto: SendEmailDto) {
        return this.emailService.sendEmail(dto);
    }

    /**
     * Send bulk emails
     * POST /api/v1/emails/send-bulk
     */
    @Post('send-bulk')
    async sendBulkEmails(@Body() dto: SendBulkEmailDto) {
        return this.emailService.sendBulkEmails(dto);
    }

    /**
     * Get email statistics for a workspace
     * GET /api/v1/emails/stats/:workspaceId
     */
    @Get('stats/:workspaceId')
    async getEmailStats(@Param('workspaceId') workspaceId: string) {
        return this.emailService.getEmailStats(workspaceId);
    }
}
