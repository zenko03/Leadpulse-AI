# 🔐 Auth Module - Clean Architecture

## 📁 Structure

```
src/modules/auth/
├── dto/                          # Data Transfer Objects
│   ├── register.dto.ts          # Registration validation
│   ├── login.dto.ts             # Login validation
│   ├── refresh-token.dto.ts     # Token refresh validation
│   └── index.ts                 # Barrel export
│
├── interfaces/                   # TypeScript interfaces
│   └── jwt-payload.interface.ts # JWT payload & auth response types
│
├── strategies/                   # Passport strategies
│   └── jwt.strategy.ts          # JWT validation strategy
│
├── guards/                       # Route guards
│   └── jwt-auth.guard.ts        # JWT authentication guard
│
├── decorators/                   # Custom decorators
│   └── current-user.decorator.ts # Extract current user from request
│
├── auth.repository.ts            # Database operations (Prisma)
├── auth.service.ts               # Business logic
├── auth.controller.ts            # HTTP endpoints
├── auth.module.ts                # Module configuration
└── index.ts                      # Barrel export
```

---

## 🎯 Design Principles

### 1. **Separation of Concerns**
- **Controller**: HTTP layer, request/response handling
- **Service**: Business logic, orchestration
- **Repository**: Data access layer (Prisma)
- **DTOs**: Input validation
- **Interfaces**: Type safety

### 2. **Single Responsibility**
Each file has ONE clear purpose:
- `auth.controller.ts` → Handle HTTP requests
- `auth.service.ts` → Implement auth logic
- `auth.repository.ts` → Database queries
- `jwt.strategy.ts` → Token validation

### 3. **Dependency Injection**
All dependencies are injected via constructor:
```typescript
constructor(
    private readonly authRepository: AuthRepository,
    private readonly jwtService: JwtService,
) {}
```

---

## 🔄 Request Flow

```
1. Client sends POST /auth/login
   ↓
2. AuthController.login() receives request
   ↓
3. LoginDto validates input (class-validator)
   ↓
4. AuthService.login() handles business logic
   ↓
5. AuthRepository.findUserByEmail() queries database
   ↓
6. bcrypt.compare() verifies password
   ↓
7. JwtService.signAsync() generates tokens
   ↓
8. Response sent back to client
```

---

## 🛡️ Security Features

### Password Hashing
```typescript
// 12 rounds of bcrypt (industry standard)
const hashedPassword = await bcrypt.hash(password, 12);
```

### JWT Tokens
- **Access Token**: 15 minutes (short-lived)
- **Refresh Token**: 7 days (long-lived)
- **Algorithm**: HS256
- **Secret**: From environment variable

### Protected Routes
```typescript
@UseGuards(JwtAuthGuard)
@Get('profile')
async getProfile(@CurrentUser() user: CurrentUserData) {
  // Only authenticated users can access
}
```

---

## 📝 Usage Examples

### Register New User
```typescript
POST /api/v1/auth/register
{
  "email": "user@example.com",
  "password": "SecurePass123!",
  "name": "John Doe"
}
```

### Login
```typescript
POST /api/v1/auth/login
{
  "email": "user@example.com",
  "password": "SecurePass123!"
}
```

### Access Protected Route
```typescript
GET /api/v1/scraping/jobs
Headers: {
  "Authorization": "Bearer <access_token>"
}
```

---

## 🔌 Integration with Other Modules

### Scraping Module
```typescript
@Controller('scraping')
@UseGuards(JwtAuthGuard) // Protect all routes
export class ScrapingController {
  @Post('jobs')
  async createJob(
    @Body() dto: CreateScrapingJobDto,
    @CurrentUser() user: CurrentUserData, // Get current user
  ) {
    // Use user.workspaceId automatically
  }
}
```

---

## 🧪 Testing

### Manual Testing (cURL)
See [AUTH_API_GUIDE.md](../../AUTH_API_GUIDE.md)

### Unit Testing (TODO)
```typescript
describe('AuthService', () => {
  it('should register a new user', async () => {
    // Test implementation
  });
  
  it('should reject duplicate emails', async () => {
    // Test implementation
  });
});
```

---

## 🚀 Future Enhancements

- [ ] Email verification
- [ ] Password reset flow
- [ ] OAuth (Google, GitHub)
- [ ] Two-factor authentication (2FA)
- [ ] Rate limiting per user
- [ ] Session management
- [ ] Audit logs

---

## 📚 Dependencies

- `@nestjs/jwt` - JWT token generation/validation
- `@nestjs/passport` - Authentication middleware
- `passport-jwt` - JWT strategy
- `bcrypt` - Password hashing
- `class-validator` - DTO validation
- `@prisma/client` - Database ORM

---

## 🔗 Related Files

- [AUTH_API_GUIDE.md](../../AUTH_API_GUIDE.md) - API documentation
- [prisma/schema.prisma](../../prisma/schema.prisma) - Database schema
- [.env](.env) - Environment variables (JWT_SECRET)
