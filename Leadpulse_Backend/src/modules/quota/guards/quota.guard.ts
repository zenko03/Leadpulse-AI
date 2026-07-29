import { Injectable, CanActivate, ExecutionContext, HttpException, HttpStatus, Inject } from '@nestjs/common';
import { QuotaService } from '../quota.service';
import { Logger } from '@/utils/logger';

@Injectable()
export class QuotaGuard implements CanActivate {
    private readonly logger = new Logger('QuotaGuard');

    constructor(@Inject(QuotaService) private readonly quotaService: QuotaService) {
        this.logger.log('✅ QuotaGuard initialized');
    }

    async canActivate(context: ExecutionContext): Promise<boolean> {
        const request = context.switchToHttp().getRequest();
        const workspaceId = request.body?.workspaceId || request.params?.workspaceId;

        if (!workspaceId) {
            this.logger.warn('No workspaceId found in request');
            return true; // Let it pass, will fail later with proper error
        }

        // Determine quota type based on route
        const path = request.route?.path || '';
        const isScrapeRoute = path.includes('scraping') || path.includes('scrape');
        const isEmailRoute = path.includes('email');

        if (isScrapeRoute) {
            const canScrape = await this.quotaService.canScrape(workspaceId);
            if (!canScrape) {
                const usage = await this.quotaService.getQuotaUsage(workspaceId);
                throw new HttpException(
                    {
                        statusCode: HttpStatus.PAYMENT_REQUIRED,
                        message: 'Scrape quota exceeded',
                        error: 'QUOTA_EXCEEDED',
                        details: {
                            type: 'scrapes',
                            used: usage.scrapesUsed,
                            limit: usage.scrapesLimit,
                            plan: usage.plan,
                        },
                    },
                    HttpStatus.PAYMENT_REQUIRED,
                );
            }
        }

        if (isEmailRoute) {
            const canSendEmail = await this.quotaService.canSendEmail(workspaceId);
            if (!canSendEmail) {
                const usage = await this.quotaService.getQuotaUsage(workspaceId);
                throw new HttpException(
                    {
                        statusCode: HttpStatus.PAYMENT_REQUIRED,
                        message: 'Email quota exceeded',
                        error: 'QUOTA_EXCEEDED',
                        details: {
                            type: 'emails',
                            used: usage.emailsUsed,
                            limit: usage.emailsLimit,
                            plan: usage.plan,
                        },
                    },
                    HttpStatus.PAYMENT_REQUIRED,
                );
            }
        }

        return true;
    }
}
