# Quick Start Guide - Digital Voting System

Get your digital voting system up and running in 5 minutes!

## Prerequisites

- Node.js 18 or higher
- MongoDB database (local or cloud)
- pnpm (recommended) or npm

## Step-by-Step Setup

### 1. Install Dependencies

```bash
pnpm install
```

### 2. Configure Environment Variables

Create a `.env` file in the root directory:

```env
# MongoDB Connection
DATABASE_URL="mongodb+srv://username:password@cluster.mongodb.net/voting-db"

# NextAuth Configuration
AUTH_SECRET="generate-a-random-secret-key"
NEXTAUTH_URL="http://localhost:3000"

# Optional: Google OAuth
GOOGLE_CLIENT_ID="your-google-client-id"
GOOGLE_CLIENT_SECRET="your-google-client-secret"
```

**Generate AUTH_SECRET:**

```bash
openssl rand -base64 32
```

### 3. Initialize Database

```bash
# Push schema to MongoDB
pnpm prisma db push

# Generate Prisma Client
pnpm prisma generate

# Seed initial users (admin + voter)
pnpm prisma db seed
```

### 4. Start Development Server

```bash
pnpm dev
```

Visit [http://localhost:3000](http://localhost:3000)

## Default Login Credentials

**Admin Account:**

- URL: `/auth/admin-login`
- Email: `admin@voting.com`
- Password: `admin123`

**Voter Account:**

- URL: `/auth/login`
- Email: `voter@voting.com`
- Password: `voter123`

⚠️ **Change these passwords immediately!**

## Quick Test Workflow

### As Admin:

1. Login at `/auth/admin-login`
2. Create an election:
   - Title: "Test Election 2024"
   - Start: Today
   - End: Tomorrow
   - Status: Active
3. Add candidates:
   - Add 2-3 test candidates
4. Update election status to "Active"

### As Voter:

1. Login at `/auth/login`
2. Go to dashboard
3. Click on the active election
4. Vote for a candidate
5. Verify you can't vote again

### View Results:

1. As admin, mark election as "Finished"
2. Visit `/results/[election-id]`
3. See vote counts and winner

## Common Issues

**Prisma Client Error:**

```bash
pnpm prisma generate
```

**Database Connection Failed:**

- Check DATABASE_URL in `.env`
- Verify MongoDB is accessible
- Check IP whitelist (for cloud MongoDB)

**NextAuth Errors:**

- Ensure AUTH_SECRET is set
- Check NEXTAUTH_URL matches your domain

**Port Already in Use:**

```bash
# Use different port
pnpm dev -- -p 3001
```

## Next Steps

- Read the full [VOTING_SYSTEM_README.md](./VOTING_SYSTEM_README.md)
- Customize the UI colors in `app/globals.css`
- Add more election types
- Integrate image upload with Cloudinary
- Deploy to Vercel

## Useful Commands

```bash
# View database in browser
pnpm prisma studio

# Reset database (⚠️ deletes all data)
pnpm prisma db push --force-reset

# Check for TypeScript errors
pnpm tsc --noEmit

# Lint code
pnpm lint

# Build for production
pnpm build

# Start production server
pnpm start
```

## Support

If you encounter issues:

1. Check the troubleshooting section in VOTING_SYSTEM_README.md
2. Verify all environment variables are set
3. Ensure MongoDB connection is working
4. Check console for error messages

---

**You're all set! 🎉**

Start creating elections and voting!
