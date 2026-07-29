import { Controller, Post, Body, Get, UseGuards, HttpCode, HttpStatus, Inject } from '@nestjs/common';
import { AuthService } from './auth.service';
import { RegisterDto, LoginDto, RefreshTokenDto } from './dto';
import { JwtAuthGuard } from './guards/jwt-auth.guard';
import { CurrentUser, CurrentUserData } from './decorators/current-user.decorator';

@Controller('auth')
export class AuthController {
    constructor(
        @Inject(AuthService) private authService: AuthService
    ) {
        console.log('🏗️ AuthController initialized');
        console.log('   - AuthService available:', !!this.authService);
    }

    /**
     * Register a new user
     * POST /auth/register
     */
    @Post('register')
    @HttpCode(HttpStatus.CREATED)
    async register(@Body() dto: RegisterDto) {
        return this.authService.register(dto);
    }

    /**
     * Login user
     * POST /auth/login
     */
    @Post('login')
    @HttpCode(HttpStatus.OK)
    async login(@Body() dto: LoginDto) {
        return this.authService.login(dto);
    }

    /**
     * Refresh access token
     * POST /auth/refresh
     */
    @Post('refresh')
    @HttpCode(HttpStatus.OK)
    async refresh(@Body() dto: RefreshTokenDto) {
        return this.authService.refreshToken(dto.refreshToken);
    }

    /**
     * Get current user profile
     * GET /auth/me
     * Protected route - requires JWT
     */
    @Get('me')
    @UseGuards(JwtAuthGuard)
    async getProfile(@CurrentUser() user: CurrentUserData) {
        return this.authService.getProfile(user.id);
    }

    /**
     * Logout (client-side token removal)
     * POST /auth/logout
     */
    @Post('logout')
    @UseGuards(JwtAuthGuard)
    @HttpCode(HttpStatus.OK)
    async logout() {
        // In a stateless JWT setup, logout is handled client-side
        // by removing the tokens from storage
        return {
            message: 'Logged out successfully',
        };
    }
}
