# 🔐 Authentication API Guide

## Overview

LeadPulse uses **JWT (JSON Web Tokens)** for stateless authentication. All protected endpoints require a valid access token in the `Authorization` header.

---

## 📋 Authentication Flow

```
1. User registers → Receives access token + refresh token
2. User stores tokens (localStorage/cookies)
3. User makes API calls with access token in header
4. When access token expires (15min) → Use refresh token to get new access token
5. When refresh token expires (7 days) → User must login again
```

---

## 🔑 API Endpoints

### 1. Register New User

**POST** `/api/v1/auth/register`

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "SecurePass123!",
  "name": "John Doe" // Optional
}
```

**Response (201 Created):**
```json
{
  "user": {
    "id": "clx123abc",
    "email": "user@example.com",
    "name": "John Doe",
    "role": "USER"
  },
  "tokens": {
    "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  },
  "workspace": {
    "id": "clx456def",
    "name": "John Doe's Workspace"
  }
}
```

**Errors:**
- `409 Conflict` - Email already exists
- `400 Bad Request` - Validation errors

---

### 2. Login

**POST** `/api/v1/auth/login`

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "SecurePass123!"
}
```

**Response (200 OK):**
```json
{
  "user": {
    "id": "clx123abc",
    "email": "user@example.com",
    "name": "John Doe",
    "role": "USER"
  },
  "tokens": {
    "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  },
  "workspace": {
    "id": "clx456def",
    "name": "John Doe's Workspace"
  }
}
```

**Errors:**
- `401 Unauthorized` - Invalid credentials

---

### 3. Refresh Access Token

**POST** `/api/v1/auth/refresh`

**Request Body:**
```json
{
  "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

**Response (200 OK):**
```json
{
  "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

**Errors:**
- `401 Unauthorized` - Invalid or expired refresh token

---

### 4. Get Current User Profile

**GET** `/api/v1/auth/me`

**Headers:**
```
Authorization: Bearer <access_token>
```

**Response (200 OK):**
```json
{
  "id": "clx123abc",
  "email": "user@example.com",
  "name": "John Doe",
  "role": "USER",
  "createdAt": "2024-01-15T10:30:00.000Z",
  "workspace": {
    "id": "clx456def",
    "name": "John Doe's Workspace",
    "plan": "FREE"
  }
}
```

**Errors:**
- `401 Unauthorized` - Missing or invalid token

---

### 5. Logout

**POST** `/api/v1/auth/logout`

**Headers:**
```
Authorization: Bearer <access_token>
```

**Response (200 OK):**
```json
{
  "message": "Logged out successfully"
}
```

> **Note:** Since JWT is stateless, logout is handled client-side by removing tokens from storage.

---

## 🔒 Using Protected Endpoints

All scraping endpoints now require authentication:

### Example: Create Scraping Job (Protected)

**POST** `/api/v1/scraping/jobs`

**Headers:**
```
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
Content-Type: application/json
```

**Request Body:**
```json
{
  "targets": [
    { "input": "@nike", "platform": "tiktok" },
    { "input": "@adidas", "platform": "instagram" }
  ]
}
```

> **Note:** `workspaceId` is automatically extracted from the JWT token, so you don't need to send it.

**Response (201 Created):**
```json
{
  "jobId": "job-abc123",
  "status": "PENDING",
  "totalTargets": 2,
  "message": "Scraping job created successfully"
}
```

---

## 🧪 Testing with cURL

### 1. Register
```bash
curl -X POST http://localhost:3001/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "Test1234!",
    "name": "Test User"
  }'
```

### 2. Login
```bash
curl -X POST http://localhost:3001/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "Test1234!"
  }'
```

### 3. Get Profile (with token)
```bash
curl -X GET http://localhost:3001/api/v1/auth/me \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN_HERE"
```

### 4. Create Scraping Job (with token)
```bash
curl -X POST http://localhost:3001/api/v1/scraping/jobs \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN_HERE" \
  -H "Content-Type: application/json" \
  -d '{
    "targets": [
      { "input": "@nike", "platform": "tiktok" }
    ]
  }'
```

---

## 🔐 Security Best Practices

### Client-Side (Frontend)

1. **Store tokens securely:**
   ```typescript
   // Store in localStorage or httpOnly cookies
   localStorage.setItem('accessToken', response.tokens.accessToken);
   localStorage.setItem('refreshToken', response.tokens.refreshToken);
   ```

2. **Add token to all requests:**
   ```typescript
   const headers = {
     'Authorization': `Bearer ${localStorage.getItem('accessToken')}`,
     'Content-Type': 'application/json',
   };
   ```

3. **Handle token expiration:**
   ```typescript
   // If you get 401, try refreshing the token
   if (response.status === 401) {
     const newTokens = await refreshAccessToken();
     // Retry the original request with new token
   }
   ```

4. **Clear tokens on logout:**
   ```typescript
   localStorage.removeItem('accessToken');
   localStorage.removeItem('refreshToken');
   ```

### Server-Side (Backend)

- ✅ Passwords hashed with bcrypt (12 rounds)
- ✅ JWT tokens signed with secret key
- ✅ Access tokens expire in 15 minutes
- ✅ Refresh tokens expire in 7 days
- ✅ Protected routes use `@UseGuards(JwtAuthGuard)`

---

## 📊 JWT Token Structure

**Decoded Access Token:**
```json
{
  "sub": "clx123abc",           // User ID
  "email": "user@example.com",
  "workspaceId": "clx456def",
  "role": "USER",
  "iat": 1705320000,            // Issued at
  "exp": 1705320900             // Expires at (15min later)
}
```

---

## ❌ Common Errors

| Status Code | Error | Solution |
|-------------|-------|----------|
| `400` | Validation error | Check request body format |
| `401` | Unauthorized | Provide valid access token |
| `409` | Email already exists | Use different email or login |
| `500` | Internal server error | Check server logs |

---

## 🚀 Next Steps

1. ✅ Authentication is now implemented
2. 🔜 Implement rate limiting per user
3. 🔜 Add email verification
4. 🔜 Add password reset flow
5. 🔜 Add OAuth (Google, GitHub)

---

**Need help?** Check the [API_TESTING_GUIDE.md](./API_TESTING_GUIDE.md) for more examples.
