import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { EmailVerificationService } from './email-verification.service';

@Module({
    imports: [ConfigModule],
    providers: [EmailVerificationService],
    exports: [EmailVerificationService],
})
export class EmailVerificationModule { }
