import { Module } from '@nestjs/common';
import { EmailController } from './email.controller';
import { EmailService } from './email.service';
import { ResendProvider } from '@/providers/resend.provider';
import { ScrapingRepository } from '@/modules/scraping/scraping.repository';
import { AuthModule } from '@/modules/auth/auth.module';
import { QuotaModule } from '@/modules/quota/quota.module';

@Module({
    imports: [AuthModule, QuotaModule],
    controllers: [EmailController],
    providers: [EmailService, ResendProvider, ScrapingRepository],
    exports: [EmailService, ResendProvider],
})
export class EmailModule { }
