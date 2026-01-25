# MindWell - Mental Health Tracking Application

A comprehensive mental health tracking application that helps users monitor their mental wellness through evidence-based therapeutic exercises organized into 6 skill categories. Built with Next.js, TypeScript, and Supabase.

## Features

- **Daily Streak Tracking** - Maintains consistency motivation with visual streak counters
- **Radar Chart Visualization** - Shows progress across 6 skill categories through an interactive spider chart
- **AI Therapy Chat** - Ephemeral AI-powered therapy sessions using Gemma model (no data persistence)
- **24 Therapeutic Exercises** - Evidence-based exercises from CBT, DBT, and ACT therapies
- **Full Account Deletion** - Complete data removal upon user request
- **Privacy-First Design** - Chat data never persisted, user-owned data with full deletion capability

## Sample Images
<table>
   <tr>
      <td>
         <a href="mindwell/public/Landing-page-demo.png">
            <img src="mindwell/public/Landing-page-demo.png" alt="Landing Page Sample Image" height="300">
         </a>
         <a href="mindwell/public/Dashboard-demo.png">
            <img src="mindwell/public/Dashboard-demo.png" alt="Dashboard Sample Image" height="300">
         </a>
      </td>
   </tr>
   <tr>
      <td>
         <a href="mindwell/public/Chat-demo.png">
             <img src="mindwell/public/Chat-demo.png" alt="AI Chat Sample Image" height="330">
         </a>
         <a href="mindwell/public/Pie-chart-demo.png">
             <img src="mindwell/public/Pie-chart-demo.png" alt="Pie Chart Sample Image" height="330">
         </a>
      </td>
   </tr>
   <tr>
      <td>
         <a href="mindwell/public/Butterfly-hug-demo.png">
             <img src="mindwell/public/Butterfly-hug-demo.png" alt="Butterfly Hug Sample Image" height="375">
         </a>
         <a href="mindwell/public/Mood-tracking-demo.png">
             <img src="mindwell/public/Mood-tracking-demo.png" alt="Mood Tracking Sample Image" height="375">
         </a>
      </td>
   </tr>
</table>


## Tech Stack

### Frontend
- **Framework**: Next.js 16.0.10 (App Router)
- **UI Library**: React 19.2.0
- **Language**: TypeScript 5
- **Styling**: Tailwind CSS 4.1.9
- **Components**: Radix UI primitives
- **Forms**: React Hook Form + Zod validation
- **Charts**: Recharts for data visualization
- **Animations**: Framer Motion
- **State Management**: Zustand (ephemeral state)
- **Icons**: Lucide React

### Backend & Database
- **Backend/Database**: Supabase (PostgreSQL)
- **Authentication**: Supabase Auth/Google OAuth

### AI Integration
- **AI Model**: Google Gemma 3 27B

### Deployment
- **Platform**: Vercel

## Quick Start

### Prerequisites
- Node.js 18.17 or later
- npm, yarn, or pnpm

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd "telus hackathon/mindwell"
   ```

2. **Install dependencies**
   ```bash
   npm install
   # or
   yarn install
   # or
   pnpm install
   ```

3. **Set up environment variables**
   ```bash
   cp .env.example .env.local
   ```
   Fill in the required environment variables:
   ```env
   # Supabase
   NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
   SUPABASE_SERVICE_ROLE_KEY=your-service-role-key

   # AI Chat
   GEMMA_API_URL=https://gemma-3-27b-3ca9s.paas.ai.telus.com/

   # App Configuration
   NEXT_PUBLIC_APP_URL=http://localhost:3000
   ```

4. **Set up Supabase**
   - Create a new Supabase project
   - Run the database migration from `supabase/migrations/001_initial_schema.sql`
   - Set up authentication providers (email/password)
   - Configure Row Level Security policies

5. **Generate database types**
   ```bash
   npm run db:generate-types
   ```

6. **Start the development server**
   ```bash
   npm run dev
   # or
   yarn dev
   # or
   pnpm dev
   ```

7. **Open your browser**
   Navigate to [http://localhost:3000](http://localhost:3000)

## Project Structure

```
mindwell/
├── src/
│   ├── app/                    # Next.js App Router pages
│   │   ├── (auth)/           # Authentication pages
│   │   ├── (dashboard)/      # Protected dashboard pages
│   │   └── api/              # API routes
│   ├── components/           # Reusable React components
│   │   ├── ui/              # Base UI components
│   │   ├── layout/          # Layout components
│   │   ├── dashboard/       # Dashboard-specific components
│   │   ├── chat/           # Chat components
│   │   ├── skills/         # Skill category components
│   │   ├── exercises/      # Exercise-specific components
│   │   └── shared/         # Shared utility components
│   ├── lib/                # Utility libraries
│   │   ├── supabase/       # Supabase client configuration
│   │   ├── ai/            # AI chat integration
│   │   ├── utils/         # Helper functions
│   │   └── constants/     # Application constants
│   ├── hooks/              # Custom React hooks
│   ├── stores/             # Zustand state stores
│   └── types/              # TypeScript type definitions
├── supabase/              # Database migrations and seeding
├── public/                # Static assets
└── docs/                  # Documentation (architecture.md, pages.md)
```

## Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run lint` - Run ESLint
- `npm run db:generate-types` - Generate TypeScript types from Supabase schema

## Core Features

### 1. Skill Categories

The application organizes therapeutic exercises into 6 evidence-based categories:

#### Awareness & Monitoring
- Thought Records (CBT)
- Mood Tracking
- Activity Scheduling
- Worry Time
- Symptom Diary

#### Emotional Regulation
- Box Breathing
- 5-4-3-2-1 Grounding
- TIPP Skills
- Butterfly Hug
- Safe Place Visualization
- Urge Surfing

#### Cognitive Restructuring
- Cognitive Distortions Identification
- Fact-Checking Thoughts
- Double Standard Technique
- Cost-Benefit Analysis
- Core Belief Work (Coming Soon)

#### Exposure & Behavioral Change
- Fear Hierarchy
- Comfort Zone Challenges
- Behavioral Activation (Coming Soon)
- Opposite Action (Coming Soon)

#### Interpersonal Skills
- DEAR MAN Scripting
- Relationship Pie Chart
- Boundary Audits

#### Self-Compassion & Values
- Values Sort
- Letter to Inner Child
- Gratitude Journal
- Self-Care Menu

### 2. AI Therapy Chat

- **Privacy-First**: No chat data is ever persisted to the database
- **Contextual Integration**: Optional sharing of recent tracking data for personalized support
- **Evidence-Based**: Trained therapist persona using CBT, DBT, and ACT approaches
- **Crisis Support**: Automatically provides resources for concerning content

### 3. Progress Tracking

- **Streak System**: Daily activity tracking with current and longest streaks
- **Radar Chart**: Visual representation of skill development across all 6 categories
- **Activity History**: Comprehensive log of all completed exercises
- **Mood Trends**: Visual charts showing mood patterns over time

## Database Schema

The application uses a comprehensive PostgreSQL schema with the following key tables:

- **profiles** - User profile information
- **user_streaks** - Daily streak tracking
- **daily_activity_log** - Activity logging for streak calculation
- **mood_entries** - Mood tracking data
- **thought_records** - CBT thought records
- **exercise_sessions** - All exercise completions
- **fear_ladders / fear_ladder_items** - Exposure therapy hierarchies
- Plus 15+ additional tables for specific exercises

All tables implement Row Level Security (RLS) to ensure users can only access their own data.

## API Routes

### POST /api/chat
Handles AI therapy chat requests by proxying to the Gemma API with optional user context.

### DELETE /api/account/delete
Deletes user account and all associated data using Supabase RPC function.

### GET /auth/callback
Handles Supabase authentication callbacks for OAuth and magic links.

## Privacy & Security

- **Data Ownership**: Users have full control over their data with deletion capability
- **Ephemeral Chat**: AI conversations are never stored in the database
- **Secure Authentication**: Supabase Auth with proper session management
- **Row Level Security**: Database policies prevent data access between users
- **Input Validation**: Zod schemas for all form inputs and API requests

## Deployment

### Vercel Deployment

1. **Connect Repository**: Link your Git repository to Vercel
2. **Environment Variables**: Add all required environment variables in Vercel dashboard
3. **Build Settings**: Ensure Node.js 18.17+ is selected
4. **Deploy**: Push to main branch or use Vercel CLI

### Environment Variables for Production

Set these in your Vercel project settings:
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY`
- `GEMMA_API_URL`
- `NEXT_PUBLIC_APP_URL`

## Development Guidelines

### Code Style
- TypeScript strict mode enabled
- ESLint configuration for Next.js
- Tailwind CSS for styling
- Component-based architecture

### State Management
- Zustand for client-side state (chat, UI)
- Supabase for persistent data
- React Query pattern for server state

### Testing
- Components should be tested with Jest/React Testing Library
- API routes should have integration tests
- Database changes should include migration tests

## Contributing

1. Follow the existing code style and patterns
2. Add TypeScript types for new data structures
3. Update database schema with proper migrations
4. Test thoroughly before submitting PRs
5. Document new features in the appropriate docs

## License

This project is proprietary and developed for the TELUS Hackathon.

## Support

For technical support or questions:
- Check the architecture documentation: `architecture.md`
- Review pages specification: `pages.md`
- Refer to Supabase documentation for database operations
- Consult Next.js documentation for framework-specific questions
