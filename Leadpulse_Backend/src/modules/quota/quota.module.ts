import { Module } from '@nestjs/common';
import { QuotaController } from './quota.controller';
import { QuotaService } from './quota.service';
import { AuthModule } from '@/modules/auth/auth.module';

@Module({
    imports: [AuthModule],
    controllers: [QuotaController],
    providers: [QuotaService],
    exports: [QuotaService],
})
export class QuotaModule { }
