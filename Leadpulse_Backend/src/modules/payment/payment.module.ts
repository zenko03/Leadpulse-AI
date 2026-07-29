import { Module } from '@nestjs/common';
import { PaymentController } from './payment.controller';
import { PaymentService } from './payment.service';
import { WebhookController } from './webhook.controller';
import { QuotaModule } from '../quota/quota.module';

@Module({
    imports: [QuotaModule],
    controllers: [PaymentController, WebhookController],
    providers: [PaymentService],
    exports: [PaymentService],
})
export class PaymentModule { }
