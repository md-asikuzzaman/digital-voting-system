# Digital Voting System

A modern, secure digital voting system built with **Next.js 15**, **Prisma**, **MongoDB**, and **NextAuth v5**. This application allows administrators to create elections and manage candidates, while voters can securely cast their votes and view results.

## 🎯 Features

### For Voters

- ✅ **Secure Authentication** - Email/password login with hashed passwords
- 🗳️ **Vote Once Per Election** - Database constraints ensure one vote per user per election
- 📊 **View Results** - See election results after voting period ends
- 🔐 **Role-Based Access** - Separate voter and admin dashboards

### For Administrators

- 📝 **Create Elections** - Set up elections with title, description, start/end dates
- 👥 **Manage Candidates** - Add candidates to elections
- 📈 **Live Results** - View real-time vote counts and percentages
- 🎛️ **Election Status Management** - Control election lifecycle (upcoming, active, finished)

## 🏗️ Tech Stack

- **Framework**: Next.js 15 (App Router)
- **Database**: MongoDB with Prisma ORM
- **Authentication**: NextAuth v5
- **Styling**: Tailwind CSS + ShadCN UI
- **Validation**: Zod
- **State Management**: Zustand (minimal usage)
- **TypeScript**: Full type safety

## 📦 Installation

### Prerequisites

- Node.js 18+ or Bun
- MongoDB database (local or Atlas)
- pnpm (recommended) or npm

### Steps

1. **Clone the repository**
   \`\`\`bash
   git clone <your-repo-url>
   cd digital-voting-system
   \`\`\`

2. **Install dependencies**
   \`\`\`bash
   pnpm install
   \`\`\`

3. **Set up environment variables**
   Create a \`.env\` file in the root directory:
   \`\`\`env

   # Database

   DATABASE_URL="mongodb+srv://username:password@cluster.mongodb.net/voting-db"

   # NextAuth

   NEXTAUTH_URL="http://localhost:3000"
   NEXTAUTH_SECRET="your-secret-key-generate-with-openssl-rand-base64-32"

   # Optional: Google OAuth (if using)

   GOOGLE_CLIENT_ID="your-google-client-id"
   GOOGLE_CLIENT_SECRET="your-google-client-secret"

   # Site URL

   NEXT_PUBLIC_SITE_URL="http://localhost:3000"
   \`\`\`

4. **Push database schema**
   \`\`\`bash
   pnpm prisma db push
   \`\`\`

5. **Generate Prisma Client**
   \`\`\`bash
   pnpm prisma generate
   \`\`\`

6. **Run the development server**
   \`\`\`bash
   pnpm dev
   \`\`\`

7. **Open in browser**
   Navigate to [http://localhost:3000](http://localhost:3000)

## 🗄️ Database Schema

### User

- `id`: Unique identifier
- `name`: User's full name
- `email`: Unique email address
- `password`: Hashed password (bcrypt)
- `role`: Either 'voter' or 'admin'
- `votes`: Relation to votes cast
- `createdAt`, `updatedAt`: Timestamps

### Election

- `id`: Unique identifier
- `title`: Election title
- `description`: Optional description
- `startDate`, `endDate`: Election period
- `status`: 'upcoming', 'active', or 'finished'
- `candidates`: Relation to candidates
- `votes`: Relation to votes
- `createdAt`, `updatedAt`: Timestamps

### Candidate

- `id`: Unique identifier
- `name`: Candidate name
- `description`: Optional bio/description
- `electionId`: Foreign key to election
- `votesCount`: Real-time vote count
- `votes`: Relation to votes received
- `createdAt`, `updatedAt`: Timestamps

### Vote

- `id`: Unique identifier
- `voterId`: Foreign key to user
- `candidateId`: Foreign key to candidate
- `electionId`: Foreign key to election
- `createdAt`: Timestamp
- **Unique constraint**: `(voterId, electionId)` - ensures one vote per user per election

## 🔌 API Endpoints

### Authentication

- `POST /api/register` - Register new user
- `POST /api/login` - Login user (returns JWT)
- `POST /api/auth/[...nextauth]` - NextAuth handlers

### Elections

- `GET /api/elections` - List all elections
- `POST /api/elections` - Create election (admin only)
- `GET /api/elections/:id` - Get election details

### Candidates

- `POST /api/candidates` - Create candidate (admin only)

### Voting

- `POST /api/vote` - Cast a vote (one per user per election)

### Results

- `GET /api/results/:electionId` - Get election results (after election ends)

## 📁 Project Structure

\`\`\`
digital-voting-system/
├── app/
│ ├── (landing)/
│ │ └── (home)/page.tsx # Home page listing elections
│ ├── admin/
│ │ ├── page.tsx # Admin dashboard
│ │ └── \_components/ # Admin UI components
│ ├── api/
│ │ ├── register/route.ts # User registration
│ │ ├── login/route.ts # User login
│ │ ├── elections/route.ts # Election CRUD
│ │ ├── candidates/route.ts # Candidate creation
│ │ ├── vote/route.ts # Voting logic
│ │ └── results/[electionId]/route.ts # Results
│ ├── auth/
│ │ ├── login/page.tsx # Login page
│ │ └── register/page.tsx # Registration page
│ ├── elections/[id]/page.tsx # Election detail & voting
│ ├── results/[id]/page.tsx # Results page
│ └── types/index.d.ts # TypeScript types
├── components/
│ ├── ui/ # ShadCN UI components
│ ├── layout/ # Layout components
│ └── shared/ # Shared components
├── lib/
│ ├── auth.ts # NextAuth configuration
│ ├── prisma.ts # Prisma client
│ └── utils.ts # Utility functions
├── prisma/
│ └── schema.prisma # Database schema
└── schema/
└── index.ts # Zod validation schemas
\`\`\`

## 🚀 Usage

### Creating an Admin User

1. Register a regular user via `/auth/register`
2. Manually update the user's role in the database:
   \`\`\`javascript
   // Using Prisma Studio
   pnpm prisma studio

   // Or via MongoDB shell
   db.users.updateOne(
   { email: "admin@example.com" },
   { $set: { role: "admin" } }
   )
   \`\`\`

### Admin Workflow

1. Login as admin
2. Navigate to `/admin`
3. Create an election with start/end dates
4. Add candidates to the election
5. Update election status to 'active' when ready
6. Monitor results in real-time

### Voter Workflow

1. Register/Login
2. Browse available elections on home page
3. Click on an active election
4. Vote for a candidate (once per election)
5. View results after election ends

## 🔒 Security Features

- ✅ Password hashing with bcryptjs
- ✅ JWT-based authentication
- ✅ Role-based access control (RBAC)
- ✅ Database-level unique constraints
- ✅ Input validation with Zod
- ✅ CSRF protection (NextAuth)
- ✅ SQL injection prevention (Prisma)

## 🛠️ Development

### Run Prisma Studio

\`\`\`bash
pnpm prisma studio
\`\`\`

### Database Migration (after schema changes)

\`\`\`bash
pnpm prisma db push
pnpm prisma generate
\`\`\`

### Build for Production

\`\`\`bash
pnpm build
pnpm start
\`\`\`

## 📝 Environment Variables

| Variable               | Description               | Required |
| ---------------------- | ------------------------- | -------- |
| `DATABASE_URL`         | MongoDB connection string | Yes      |
| `NEXTAUTH_URL`         | Application URL           | Yes      |
| `NEXTAUTH_SECRET`      | Secret for NextAuth       | Yes      |
| `GOOGLE_CLIENT_ID`     | Google OAuth client ID    | No       |
| `GOOGLE_CLIENT_SECRET` | Google OAuth secret       | No       |
| `NEXT_PUBLIC_SITE_URL` | Public site URL           | Yes      |

## 🐛 Troubleshooting

### Prisma Client not generated

\`\`\`bash
pnpm prisma generate
\`\`\`

### Database connection issues

- Ensure MongoDB is running
- Check `DATABASE_URL` in `.env`
- Verify network access in MongoDB Atlas

### NextAuth errors

- Regenerate `NEXTAUTH_SECRET`: `openssl rand -base64 32`
- Ensure `NEXTAUTH_URL` matches your deployment URL

## 📄 License

MIT License - feel free to use this project for learning or commercial purposes.

## 🤝 Contributing

Contributions are welcome! Please open an issue or submit a pull request.

## 📧 Support

For questions or issues, please open a GitHub issue.

---

**Built with ❤️ using Next.js and Prisma**
