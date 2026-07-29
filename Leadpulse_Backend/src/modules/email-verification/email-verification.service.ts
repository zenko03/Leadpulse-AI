import { Injectable, Inject } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { promises as dnsPromises } from 'dns';

export interface EmailVerificationResult {
    email: string;
    isValid: boolean;
    isDeliverable: boolean;
    isCatchAll: boolean;
    isDisposable: boolean;
    confidence: number; // 0-100
    provider?: string;
}

@Injectable()
export class EmailVerificationService {
    private apiKey: string;
    private apiUrl = 'https://emailvalidation.abstractapi.com/v1/';

    constructor(
        @Inject(ConfigService) private readonly configService: ConfigService,
    ) {
        this.apiKey = this.configService.get<string>('EMAIL_VERIFIER_API_KEY') || '';

        if (!this.apiKey) {
            console.log('EmailVerificationService using native DNS MX verification fallback');
        } else {
            console.log('EmailVerificationService initialized with AbstractAPI');
        }
    }

    /**
     * Verify a single email address
     */
    async verifyEmail(email: string): Promise<EmailVerificationResult> {
        // If no API key, use native DNS MX lookup fallback
        if (!this.apiKey) {
            return this.verifyLocalMx(email);
        }

        try {
            const response = await fetch(`${this.apiUrl}?api_key=${this.apiKey}&email=${encodeURIComponent(email)}`);

            if (!response.ok) {
                return this.verifyLocalMx(email);
            }

            const data = await response.json();

            return {
                email,
                isValid: data.deliverability === 'DELIVERABLE',
                isDeliverable: data.deliverability === 'DELIVERABLE',
                isCatchAll: data.is_catchall_email?.value || false,
                isDisposable: data.is_disposable_email?.value || false,
                confidence: this.calculateConfidence(data),
                provider: data.autocorrect || undefined,
            };
        } catch {
            return this.verifyLocalMx(email);
        }
    }

    /**
     * Native DNS MX verification fallback
     */
    private async verifyLocalMx(email: string): Promise<EmailVerificationResult> {
        const domain = email.split('@')[1];
        if (!domain) {
            return this.getUnverifiedResult(email);
        }

        try {
            const mxRecords = await dnsPromises.resolveMx(domain);
            const hasMx = mxRecords && mxRecords.length > 0;
            return {
                email,
                isValid: hasMx,
                isDeliverable: hasMx,
                isCatchAll: false,
                isDisposable: false,
                confidence: hasMx ? 75 : 10,
                provider: hasMx ? mxRecords[0].exchange : undefined,
            };
        } catch {
            return this.getUnverifiedResult(email);
        }
    }

    /**
     * Verify multiple emails in batch
     */
    async verifyEmails(emails: string[]): Promise<EmailVerificationResult[]> {
        const batchSize = 5;
        const results: EmailVerificationResult[] = [];

        for (let i = 0; i < emails.length; i += batchSize) {
            const batch = emails.slice(i, i + batchSize);
            const batchResults = await Promise.all(
                batch.map(email => this.verifyEmail(email))
            );
            results.push(...batchResults);

            if (i + batchSize < emails.length) {
                await this.delay(300);
            }
        }

        return results;
    }

    private calculateConfidence(data: any): number {
        let confidence = 0;

        if (data.deliverability === 'DELIVERABLE') {
            confidence += 60;
        } else if (data.deliverability === 'RISKY') {
            confidence += 30;
        }

        if (data.is_valid_format?.value) {
            confidence += 15;
        }

        if (!data.is_disposable_email?.value) {
            confidence += 10;
        }

        if (data.is_mx_found?.value) {
            confidence += 10;
        }

        if (!data.is_catchall_email?.value) {
            confidence += 5;
        }

        return Math.min(100, confidence);
    }

    private getUnverifiedResult(email: string): EmailVerificationResult {
        return {
            email,
            isValid: false,
            isDeliverable: false,
            isCatchAll: false,
            isDisposable: false,
            confidence: 0,
        };
    }

    private delay(ms: number): Promise<void> {
        return new Promise(resolve => setTimeout(resolve, ms));
    }
}
