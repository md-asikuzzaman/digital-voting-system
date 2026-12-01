# Digital Voting System

A modern, secure digital voting platform built with Next.js 15, Prisma, MongoDB, and NextAuth.

## 🎯 Features

### For Voters

- ✅ **User Registration & Authentication** - Secure signup and login with encrypted passwords
- ✅ **View Active Elections** - Browse and explore ongoing elections
- ✅ **Cast Votes** - Vote for candidates in active elections
- ✅ **One Vote per Election** - Enforced uniqueness constraint prevents duplicate voting
- ✅ **View Results** - See election results after voting closes
- ✅ **Responsive Dashboard** - Clean, modern interface optimized for all devices

### For Administrators

- ✅ **Election Management** - Create, edit, and manage elections
- ✅ **Candidate Management** - Add candidates with photos and descriptions
- ✅ **Status Control** - Update election status (upcoming → active → finished)
- ✅ **Results Dashboard** - View comprehensive voting statistics and analytics
- ✅ **Role-Based Access** - Secure admin-only routes and operations

## 🛠️ Tech Stack

- **Framework**: Next.js 15.3.4 (App Router)
- **Database**: MongoDB with Prisma ORM
- **Authentication**: NextAuth v5 (Credentials + Google OAuth)
- **UI Components**: ShadCN UI + Tailwind CSS 4
- **Validation**: Zod
- **State Management**: Zustand (minimal usage)
- **Language**: TypeScript (strict mode)

## 📁 Project Structure

```
digital-voting-system/
├── app/
│   ├── actions/           # Server Actions
│   │   ├── vote.ts        # Voting logic
│   │   ├── election.ts    # Election management
│   │   └── candidate.ts   # Candidate management
│   ├── api/               # API Routes
│   │   ├── register/      # User registration
│   │   ├── login/         # JWT login
│   │   ├── elections/     # Elections CRUD
│   │   ├── candidates/    # Candidates CRUD
│   │   ├── vote/          # Cast vote
│   │   └── results/       # Election results
│   ├── auth/              # Authentication pages
│   │   ├── login/         # Voter login
│   │   ├── register/      # Voter registration
│   │   └── admin-login/   # Admin login
│   ├── dashboard/         # Voter dashboard
│   ├── admin/             # Admin dashboard
│   │   ├── elections/[id] # Manage candidates
│   │   └── _components/   # Admin components
│   ├── elections/[id]/    # Election details & voting
│   └── results/[id]/      # Election results
├── prisma/
│   ├── schema.prisma      # Database schema
│   └── seed.ts            # Initial data seeding
├── components/
│   ├── ui/                # ShadCN UI components
│   └── layout/            # Layout components
└── lib/
    ├── auth.ts            # NextAuth configuration
    └── prisma.ts          # Prisma client
```

## 🚀 Getting Started

### Prerequisites

- Node.js 18+ installed
- MongoDB database (local or cloud)
- pnpm (recommended) or npm

### Installation

1. **Clone the repository**

   ```bash
   git clone <your-repo-url>
   cd digital-voting-system
   ```

2. **Install dependencies**

   ```bash
   pnpm install
   ```

3. **Set up environment variables**

   Create a `.env` file in the root directory:

   ```env
   # Database
   DATABASE_URL="mongodb+srv://username:password@cluster.mongodb.net/voting-db"

   # NextAuth
   AUTH_SECRET="your-secret-key-here"  # Generate with: openssl rand -base64 32
   NEXTAUTH_URL="http://localhost:3000"

   # Google OAuth (optional)
   GOOGLE_CLIENT_ID="your-google-client-id"
   GOOGLE_CLIENT_SECRET="your-google-client-secret"

   # Cloudinary (for image uploads - optional)
   NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME="your-cloud-name"
   NEXT_PUBLIC_CLOUDINARY_API_KEY="your-api-key"
   CLOUDINARY_API_SECRET="your-api-secret"
   ```

4. **Initialize the database**

   ```bash
   # Push schema to MongoDB
   pnpm prisma db push

   # Generate Prisma Client
   pnpm prisma generate

   # Seed initial admin user
   pnpm prisma db seed
   ```

5. **Run the development server**

   ```bash
   pnpm dev
   ```

6. **Open your browser**

   Navigate to [http://localhost:3000](http://localhost:3000)

## 👤 Default Credentials

After seeding, you can login with:

**Admin Account:**

- Email: `admin@voting.com`
- Password: `admin123`

**Sample Voter:**

- Email: `voter@voting.com`
- Password: `voter123`

⚠️ **Important:** Change these passwords in production!

## 📚 Usage Guide

### For Voters

1. **Register an Account**
   - Go to `/auth/register`
   - Fill in your details (name, email, password)
   - Submit to create your voter account

2. **Login**
   - Go to `/auth/login`
   - Enter your credentials
   - You'll be redirected to your dashboard

3. **View Elections**
   - Your dashboard shows all active and upcoming elections
   - Click on an election to view candidates

4. **Verify Your Face**
   - Open your profile from the navigation or dashboard
   - Submit one face scan and wait for an administrator to review it
   - An approved submission displays a Verified badge

5. **Cast Your Vote**
   - Face verification must be approved before voting
   - Click "Vote Now" on an active election
   - Review candidates and their information
   - Click "Vote for this Candidate"
   - Confirm your choice

6. **View Results**
   - Results are available after an election ends
   - Click "View Results" to see vote counts and percentages

### For Administrators

1. **Login as Admin**
   - Go to `/auth/admin-login`
   - Use admin credentials
   - Access the admin dashboard

2. **Create an Election**
   - Fill in the election form:
     - Title (e.g., "Student Council Election 2024")
     - Description (optional)
     - Start date and time
     - End date and time
   - Click "Create Election"

3. **Add Candidates**
   - Click "Manage Candidates" on an election
   - Fill in candidate details:
     - Name
     - Description/bio
     - Photo URL (optional)
   - Click "Add Candidate"

4. **Manage Election Status**
   - Click the three-dot menu on an election
   - Change status: Upcoming → Active → Finished
   - Or delete the election (⚠️ this removes all votes)

5. **Edit Election Information**
   - Open an election's management page
   - Update its title, description, or voting dates

6. **Review Face Verification**
   - Open Face verification in the admin sidebar
   - Approve, reject, or return a submission to pending

7. **View Results**
   - Click "View Results" on any election
   - See vote counts, percentages, and winner

## 🔒 Security Features

- **Password Hashing**: bcrypt with salt rounds
- **Session Management**: NextAuth sessions for authenticated application routes
- **Role-Based Access**: Admin and voter roles checked in pages, actions, and APIs
- **Vote Uniqueness**: Database constraint prevents duplicate voting
- **Protected Routes**: Middleware guards all sensitive pages
- **Input Validation**: Zod schemas validate all user inputs

## 🗄️ Database Schema

### User Model

- `id`: Unique identifier
- `name`: User's full name
- `email`: Unique email (login credential)
- `password`: Hashed password
- `role`: "voter" or "admin"
- `faceStatus`: "pending", "verified", or "rejected"
- `faceProfile`: Optional one-time face descriptor submission
- `votes`: Relation to votes cast

### Election Model

- `id`: Unique identifier
- `title`: Election name
- `description`: Optional details
- `startDate`: When voting begins
- `endDate`: When voting closes
- `status`: "upcoming", "active", or "finished"
- `candidates`: Relation to candidates
- `votes`: Relation to votes cast

### Candidate Model

- `id`: Unique identifier
- `name`: Candidate's name
- `description`: Bio or platform
- `imageUrl`: Optional photo URL
- `electionId`: Foreign key to election
- `votes`: Relation to votes received

### Vote Model

- `id`: Unique identifier
- `voterId`: Foreign key to user
- `candidateId`: Foreign key to candidate
- `electionId`: Foreign key to election
- `createdAt`: Timestamp
- **Unique Constraint**: `(voterId, electionId)` - ensures one vote per election

## 🧪 Testing

Run Prisma Studio to inspect your database:

```bash
pnpm prisma studio
```

## 📦 Production Deployment

### Vercel (Recommended)

1. Push your code to GitHub
2. Import the project in Vercel
3. Add environment variables in project settings
4. Deploy!

### Other Platforms

Ensure you:

- Set all environment variables
- Run `prisma generate` in build command
- Use Node.js 18+ runtime
- Enable MongoDB connection from your host's IP

## 🐛 Troubleshooting

### Prisma Client Errors

```bash
# Regenerate the client
pnpm prisma generate
```

### Database Connection Issues

- Check your `DATABASE_URL` is correct
- Ensure MongoDB is accessible from your IP
- Verify network/firewall settings

### NextAuth Errors

- Make sure `AUTH_SECRET` is set
- Check `NEXTAUTH_URL` matches your domain
- Verify Google OAuth credentials (if using)

### Build Errors

```bash
# Clean install
rm -rf node_modules pnpm-lock.yaml
pnpm install

# Rebuild
pnpm build
```

## 🤝 Contributing

Contributions are welcome! Please:

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📄 License

MIT License - feel free to use this project for learning or production!

## 🙏 Acknowledgments

- Built with [Next.js](https://nextjs.org/)
- UI components from [ShadCN UI](https://ui.shadcn.com/)
- Icons from [Lucide](https://lucide.dev/)
- Database with [Prisma](https://www.prisma.io/)

---

**Need help?** Open an issue or contact the maintainers.
