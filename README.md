# Inter IIT Tech Meet — Main Site

Complete Next.js 14 codebase for the Inter IIT Tech Meet main site with admin portal, authentication, and AWS-ready deployment.

## Quick Start

```bash
cp .env.example .env.local
# Edit .env.local with your values
npm install
npm run dev
# → http://localhost:3000
```

## Admin Access (Dev)
- URL: http://localhost:3000/admin
- Login: http://localhost:3000/login
- Default credentials: set ADMIN_USERNAME and ADMIN_PLAIN_PASS in .env.local

## Pages
| Route | Description |
|-------|-------------|
| / | Homepage with hero, countdown, domains |
| /problem-statement | PS listing with domain filters |
| /login | CL/DCL/Admin login |
| /change-password | One-time password change (on first login) |
| /contingent-portal | CL dashboard (protected) |
| /admin | Admin dashboard (ADMIN role only) |
| /leaderboard | Live rankings |
| /faqs | FAQ accordion |
| /contact-us | Contact form |

## API Routes
| Route | Method | Auth | Description |
|-------|--------|------|-------------|
| /api/auth/login | POST | None | Authenticate user |
| /api/auth/logout | POST | Any | Clear session |
| /api/auth/me | GET | Any | Get current user |
| /api/auth/change-password | POST | CL/DCL/Admin | Change password |
| /api/problem-statements | GET | None | List all PSs |
| /api/admin/problem-statements | GET/POST | ADMIN | Manage PSs |
| /api/admin/problem-statements/[id] | DELETE | ADMIN | Delete PS |
| /api/admin/export | GET | ADMIN | Export CSV data |
| /api/leaderboard | GET | None | Rankings |

## Deployment
See `aws-infrastructure.yml` for full AWS resource definitions.
See `.github/workflows/deploy.yml` for CI/CD pipeline.
See the Developer PDF guide for step-by-step deployment instructions.

## Security Notes
- JWT tokens in HttpOnly, Secure, SameSite=Strict cookies
- Upgrade to RS256 via AWS KMS in production
- Replace in-memory stores with RDS PostgreSQL queries
- All admin actions logged via CloudTrail
- Rate limiting on auth endpoints via Redis/API Gateway

## Tech Stack
- **Framework:** Next.js 14 (App Router, TypeScript)
- **Styling:** Tailwind CSS 3 + Custom CSS
- **Fonts:** Cinzel, Inter, JetBrains Mono (Google Fonts)
- **Auth:** JWT + bcryptjs (→ Argon2id in production)
- **Database:** AWS RDS PostgreSQL (pg client)
- **Storage:** AWS S3 (Multipart Upload)
- **CDN:** AWS CloudFront
- **Container:** Docker → AWS ECS Fargate
- **CI/CD:** GitHub Actions
