import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { AuthRepository } from './auth.repository';
import { JwtStrategy } from './strategies/jwt.strategy';
import { env } from '@/config';

@Module({
    imports: [
        PassportModule.register({ defaultStrategy: 'jwt' }),
        JwtModule.register({
            secret: env.JWT_SECRET,
        }),
    ],
    controllers: [AuthController],
    providers: [
        AuthService,
        AuthRepository,
        JwtStrategy,
    ],
    exports: [
        AuthService,
        JwtStrategy,
        PassportModule,
        JwtModule,
    ],
})
export class AuthModule { }
