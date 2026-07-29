import { Injectable, UnauthorizedException, ConflictException, BadRequestException, Inject } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { AuthRepository } from './auth.repository';
import { RegisterDto, LoginDto } from './dto';
import { JwtPayload, AuthResponse, AuthTokens } from './interfaces/jwt-payload.interface';
import { env } from '@/config';

@Injectable()
export class AuthService {
    constructor(
        @Inject(AuthRepository) private readonly authRepository: AuthRepository,
        @Inject(JwtService) private readonly jwtService: JwtService,
    ) {
        console.log('✅ AuthService initialized');
        console.log('   - AuthRepository available:', !!this.authRepository);
        console.log('   - JwtService available:', !!this.jwtService);
    }

    /**
     * Register a new user
     */
    async register(dto: RegisterDto): Promise<AuthResponse> {
        // Check if user already exists
        const existingUser = await this.authRepository.findUserByEmail(dto.email);
        if (existingUser) {
            throw new ConflictException('User with this email already exists');
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(dto.password, 12);

        // Create user
        const user = await this.authRepository.createUser({
            email: dto.email,
            password: hashedPassword,
            name: dto.name,
        });

        // Create default workspace
        const workspaceName = dto.name
            ? `${dto.name}'s Workspace`
            : `${dto.email.split('@')[0]}'s Workspace`;

        const workspace = await this.authRepository.createWorkspaceForUser(
            user.id,
            workspaceName,
        );

        // Generate tokens
        const tokens = await this.generateTokens(user.id, user.email, workspace.id, user.role);

        return {
            user: {
                id: user.id,
                email: user.email,
                name: user.name,
                role: user.role,
            },
            tokens,
            workspace: {
                id: workspace.id,
                name: workspace.name,
            },
        };
    }

    /**
     * Login user
     */
    async login(dto: LoginDto): Promise<AuthResponse> {
        // Find user
        const user = await this.authRepository.findUserByEmail(dto.email);
        if (!user) {
            throw new UnauthorizedException('Invalid credentials');
        }

        // Verify password
        const isPasswordValid = await bcrypt.compare(dto.password, user.password);
        if (!isPasswordValid) {
            throw new UnauthorizedException('Invalid credentials');
        }

        // Get user's primary workspace
        const workspace = await this.authRepository.getUserPrimaryWorkspace(user.id);
        if (!workspace) {
            throw new BadRequestException('User has no workspace');
        }

        // Update last login
        await this.authRepository.updateLastLogin(user.id);

        // Generate tokens
        const tokens = await this.generateTokens(user.id, user.email, workspace.id, user.role);

        return {
            user: {
                id: user.id,
                email: user.email,
                name: user.name,
                role: user.role,
            },
            tokens,
            workspace: {
                id: workspace.id,
                name: workspace.name,
            },
        };
    }

    /**
     * Refresh access token
     */
    async refreshToken(refreshToken: string): Promise<AuthTokens> {
        try {
            // Verify refresh token
            const payload = this.jwtService.verify<JwtPayload>(refreshToken, {
                secret: env.JWT_SECRET,
            });

            // Generate new tokens
            return this.generateTokens(
                payload.sub,
                payload.email,
                payload.workspaceId,
                payload.role,
            );
        } catch (error) {
            throw new UnauthorizedException('Invalid refresh token');
        }
    }

    /**
     * Get current user profile
     */
    async getProfile(userId: string) {
        const user = await this.authRepository.findUserById(userId);
        if (!user) {
            throw new UnauthorizedException('User not found');
        }

        const workspace = await this.authRepository.getUserPrimaryWorkspace(userId);

        return {
            id: user.id,
            email: user.email,
            name: user.name,
            role: user.role,
            createdAt: user.createdAt,
            workspace: workspace ? {
                id: workspace.id,
                name: workspace.name,
                plan: workspace.plan,
            } : null,
        };
    }

    /**
     * Validate user by ID (used by JWT strategy)
     */
    async validateUser(userId: string) {
        const user = await this.authRepository.findUserById(userId);
        if (!user) {
            return null;
        }

        return {
            id: user.id,
            email: user.email,
            name: user.name,
            role: user.role,
        };
    }

    /**
     * Generate access and refresh tokens
     */
    private async generateTokens(
        userId: string,
        email: string,
        workspaceId?: string,
        role: 'USER' | 'ADMIN' = 'USER',
    ): Promise<AuthTokens> {
        const payload: JwtPayload = {
            sub: userId,
            email,
            workspaceId,
            role,
        };

        const [accessToken, refreshToken] = await Promise.all([
            this.jwtService.signAsync(payload, {
                secret: env.JWT_SECRET,
                expiresIn: '15m', // Short-lived access token
            }),
            this.jwtService.signAsync(payload, {
                secret: env.JWT_SECRET,
                expiresIn: '7d', // Long-lived refresh token
            }),
        ]);

        return {
            accessToken,
            refreshToken,
        };
    }
}
