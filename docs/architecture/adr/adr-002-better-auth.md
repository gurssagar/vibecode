# ADR-002: Use Better Auth for Authentication

## Status
Accepted

## Context
DevLink requires robust authentication supporting:
- Email/password login
- OAuth providers (GitHub, Google)
- Multi-device support
- Secure session management
- JWT tokens with refresh

We evaluated building custom auth vs. using existing solutions.

## Decision
Use **Better Auth** (better-auth.com) for authentication in the relay server.

## Consequences

### Positive
- **Type-safe**: Built-in TypeScript support throughout
- **Multiple strategies**: Email/password, OAuth, magic links out of the box
- **Session management**: Secure session handling with PostgreSQL
- **Plugin ecosystem**: Two-factor auth, organization support ready
- **Security best practices**: CSRF protection, secure cookies, rate limiting built-in
- **Active development**: Regular updates, responsive maintainer

### Negative
- **Newer library**: Smaller community than Auth0 or Firebase
- **Vendor lock-in**: Migration to another auth provider requires effort
- **Self-hosted**: Must manage infrastructure (vs. SaaS)

### Neutral
- Requires PostgreSQL (already planned)
- Supports custom plugins for device authentication

## Alternatives Considered

### 1. **Auth0 / Okta**
- **Rejected**: Cost scales with users, adds external dependency
- **Considered**: Battle-tested, extensive features
- **Cost**: ~$0.02-0.05 per user/month at scale

### 2. **Firebase Authentication**
- **Rejected**: Google dependency, limited customization
- **Considered**: Free tier, easy integration
- **Concern**: Vendor lock-in, data residency

### 3. **Supabase Auth**
- **Rejected**: Already using Supabase for PostgreSQL, but auth features overlap
- **Considered**: Good free tier, integrates well
- **Decision**: Better Auth for more control over device auth flow

### 4. **Custom JWT Implementation**
- **Rejected**: Security risk, time-consuming, error-prone
- **Considered**: Maximum control
- **Concern**: Easy to introduce vulnerabilities

## Implementation Notes

### Better Auth Configuration

```typescript
import { betterAuth } from "better-auth";
import { Pool } from "pg";

export const auth = betterAuth({
  database: new Pool({ connectionString: process.env.DATABASE_URL }),
  socialProviders: {
    github: {
      clientId: process.env.GITHUB_CLIENT_ID,
      clientSecret: process.env.GITHUB_CLIENT_SECRET,
    },
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    },
  },
  session: {
    expiresIn: 60 * 60 * 24 * 7, // 7 days
    updateAge: 60 * 60 * 24, // 1 day
  },
  advanced: {
    cookiePrefix: "devlink",
  },
});
```

### Custom Device Authentication Plugin

Better Auth allows custom plugins for device-level authentication:

```typescript
const deviceAuth = {
  id: "device-auth",
  hooks: {
    after: [
      {
        matcher: "/sign-in",
        handler: async (ctx) => {
          // Issue device-specific keys after login
        },
      },
    ],
  },
};
```

## References
- [Better Auth Documentation](https://www.better-auth.com/)
- [Better Auth GitHub](https://github.com/better-auth/better-auth)
