# MindWell - Mental Health Tracking Application Architecture

## Document Purpose

This document serves as the complete technical blueprint for the MindWell mental health tracking MVP. It is designed to be consumed by both human developers and LLMs for implementation guidance.

---

## Table of Contents

1. [Project Overview](#1-project-overview)
2. [Tech Stack](#2-tech-stack)
3. [Package Dependencies](#3-package-dependencies)
4. [File Directory Structure](#4-file-directory-structure)
5. [Database Schema](#5-database-schema)
6. [Authentication Flow](#6-authentication-flow)
7. [Core Features](#7-core-features)
8. [AI Therapy Chat](#8-ai-therapy-chat)
9. [Skill Modules](#9-skill-modules)
10. [Audio System](#10-audio-system)
11. [API Routes](#11-api-routes)
12. [State Management](#12-state-management)
13. [Deployment Configuration](#13-deployment-configuration)
14. [Environment Variables](#14-environment-variables)

---

## 1. Project Overview

### Application Name
MindWell

### Purpose
A mental health tracking application that helps users monitor their mental wellness through evidence-based therapeutic exercises organized into 6 skill categories.

### Key Features
- Daily streak tracking for user consistency
- Radar/Spider chart visualizing progress across 6 skill categories
- AI therapy chat with ephemeral sessions (no data persistence)
- 24 therapeutic exercises across 6 categories
- Account deletion with full data removal

### Design Principles
- Privacy-first: Chat data is never persisted
- Evidence-based: Exercises derived from CBT, DBT, and ACT therapies
- User-owned data: Full account deletion capability
- Accessibility: Clean, calming UI with optional audio cues

---

## 2. Tech Stack

| Layer | Technology | Version |
|-------|------------|---------|
| Framework | Next.js (App Router) | ^15.1.0 |
| UI Library | React | ^19.0.0 |
| Language | TypeScript | ^5.7.2 |
| Styling | Tailwind CSS | ^3.4.17 |
| Backend/Database | Supabase | ^2.47.0 |
| Deployment | Vercel | - |

---

## 3. Package Dependencies

### package.json

```json
{
  "name": "mindwell-app",
  "version": "0.1.0",
  "private": true,
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start",
    "lint": "next lint",
    "db:generate-types": "supabase gen types typescript --local > src/types/database.ts"
  },
  "dependencies": {
    "next": "^15.1.0",
    "react": "^19.0.0",
    "react-dom": "^19.0.0",
    "@supabase/supabase-js": "^2.47.0",
    "@supabase/ssr": "^0.5.2",
    "recharts": "^2.14.1",
    "zustand": "^5.0.2",
    "lucide-react": "^0.469.0",
    "clsx": "^2.1.1",
    "tailwind-merge": "^2.6.0",
    "class-variance-authority": "^0.7.1",
    "date-fns": "^4.1.0",
    "react-hook-form": "^7.54.2",
    "zod": "^3.24.1",
    "@hookform/resolvers": "^3.9.1",
    "framer-motion": "^11.15.0",
    "@dnd-kit/core": "^6.3.1",
    "@dnd-kit/sortable": "^10.0.0"
  },
  "devDependencies": {
    "typescript": "^5.7.2",
    "@types/node": "^22.10.0",
    "@types/react": "^19.0.0",
    "@types/react-dom": "^19.0.0",
    "tailwindcss": "^3.4.17",
    "postcss": "^8.4.49",
    "autoprefixer": "^10.4.20",
    "eslint": "^9.17.0",
    "eslint-config-next": "^15.1.0",
    "supabase": "^2.0.0"
  }
}
```

### Package Justifications

| Package | Purpose |
|---------|---------|
| `@supabase/supabase-js` | Supabase client for database and auth |
| `@supabase/ssr` | Server-side rendering support for Supabase with Next.js App Router |
| `recharts` | Radar chart for skill visualization, line charts for mood history |
| `zustand` | Lightweight state management for ephemeral chat state |
| `lucide-react` | Consistent icon library |
| `framer-motion` | Animations for breathing exercises and transitions |
| `@dnd-kit/core` + `@dnd-kit/sortable` | Drag-and-drop for values sort and fear hierarchy |
| `react-hook-form` + `zod` | Form handling with schema validation |
| `date-fns` | Date manipulation for streaks and history |
| `clsx` + `tailwind-merge` + `class-variance-authority` | Utility-first component styling |

---

## 4. File Directory Structure

```
mindwell-app/
├── public/
│   ├── icons/
│   │   ├── icon-192x192.png
│   │   └── icon-512x512.png
│   ├── audio/
│   │   ├── breathing/
│   │   │   ├── inhale.mp3
│   │   │   ├── hold.mp3
│   │   │   ├── exhale.mp3
│   │   │   └── complete.mp3
│   │   ├── grounding/
│   │   │   ├── step-complete.mp3
│   │   │   └── exercise-complete.mp3
│   │   └── general/
│   │       ├── timer-tick.mp3
│   │       └── session-end.mp3
│   └── manifest.json
│
├── src/
│   ├── app/
│   │   ├── (auth)/
│   │   │   ├── login/
│   │   │   │   └── page.tsx
│   │   │   ├── signup/
│   │   │   │   └── page.tsx
│   │   │   ├── forgot-password/
│   │   │   │   └── page.tsx
│   │   │   └── layout.tsx
│   │   │
│   │   ├── (dashboard)/
│   │   │   ├── layout.tsx
│   │   │   ├── page.tsx
│   │   │   │
│   │   │   ├── chat/
│   │   │   │   └── page.tsx
│   │   │   │
│   │   │   ├── skills/
│   │   │   │   ├── page.tsx
│   │   │   │   │
│   │   │   │   ├── awareness/
│   │   │   │   │   ├── page.tsx
│   │   │   │   │   ├── thought-records/
│   │   │   │   │   │   └── page.tsx
│   │   │   │   │   ├── mood-tracking/
│   │   │   │   │   │   └── page.tsx
│   │   │   │   │   ├── activity-scheduling/
│   │   │   │   │   │   └── page.tsx
│   │   │   │   │   ├── worry-time/
│   │   │   │   │   │   └── page.tsx
│   │   │   │   │   └── symptom-diary/
│   │   │   │   │       └── page.tsx
│   │   │   │   │
│   │   │   │   ├── emotional-regulation/
│   │   │   │   │   ├── page.tsx
│   │   │   │   │   ├── box-breathing/
│   │   │   │   │   │   └── page.tsx
│   │   │   │   │   ├── grounding-54321/
│   │   │   │   │   │   └── page.tsx
│   │   │   │   │   ├── tipp-skills/
│   │   │   │   │   │   └── page.tsx
│   │   │   │   │   ├── butterfly-hug/
│   │   │   │   │   │   └── page.tsx
│   │   │   │   │   ├── safe-place/
│   │   │   │   │   │   └── page.tsx
│   │   │   │   │   └── urge-surfing/
│   │   │   │   │       └── page.tsx
│   │   │   │   │
│   │   │   │   ├── cognitive-restructuring/
│   │   │   │   │   ├── page.tsx
│   │   │   │   │   ├── cognitive-distortions/
│   │   │   │   │   │   └── page.tsx
│   │   │   │   │   ├── fact-checking/
│   │   │   │   │   │   └── page.tsx
│   │   │   │   │   ├── double-standard/
│   │   │   │   │   │   └── page.tsx
│   │   │   │   │   └── cost-benefit/
│   │   │   │   │       └── page.tsx
│   │   │   │   │
│   │   │   │   ├── exposure-behavioral/
│   │   │   │   │   ├── page.tsx
│   │   │   │   │   ├── fear-hierarchy/
│   │   │   │   │   │   └── page.tsx
│   │   │   │   │   └── comfort-zone/
│   │   │   │   │       └── page.tsx
│   │   │   │   │
│   │   │   │   ├── interpersonal/
│   │   │   │   │   ├── page.tsx
│   │   │   │   │   ├── dear-man/
│   │   │   │   │   │   └── page.tsx
│   │   │   │   │   ├── relationship-pie/
│   │   │   │   │   │   └── page.tsx
│   │   │   │   │   └── boundary-audits/
│   │   │   │   │       └── page.tsx
│   │   │   │   │
│   │   │   │   └── self-compassion/
│   │   │   │       ├── page.tsx
│   │   │   │       ├── values-sort/
│   │   │   │       │   └── page.tsx
│   │   │   │       ├── inner-child-letter/
│   │   │   │       │   └── page.tsx
│   │   │   │       ├── gratitude-journal/
│   │   │   │       │   └── page.tsx
│   │   │   │       └── self-care-menu/
│   │   │   │           └── page.tsx
│   │   │   │
│   │   │   ├── history/
│   │   │   │   └── page.tsx
│   │   │   │
│   │   │   └── settings/
│   │   │       └── page.tsx
│   │   │
│   │   ├── api/
│   │   │   ├── chat/
│   │   │   │   └── route.ts
│   │   │   └── account/
│   │   │       └── delete/
│   │   │           └── route.ts
│   │   │
│   │   ├── auth/
│   │   │   └── callback/
│   │   │       └── route.ts
│   │   │
│   │   ├── layout.tsx
│   │   ├── page.tsx
│   │   └── globals.css
│   │
│   ├── components/
│   │   ├── ui/
│   │   │   ├── button.tsx
│   │   │   ├── card.tsx
│   │   │   ├── input.tsx
│   │   │   ├── textarea.tsx
│   │   │   ├── slider.tsx
│   │   │   ├── modal.tsx
│   │   │   ├── toast.tsx
│   │   │   ├── badge.tsx
│   │   │   ├── progress.tsx
│   │   │   ├── skeleton.tsx
│   │   │   ├── select.tsx
│   │   │   ├── checkbox.tsx
│   │   │   ├── radio-group.tsx
│   │   │   ├── tabs.tsx
│   │   │   ├── accordion.tsx
│   │   │   └── alert.tsx
│   │   │
│   │   ├── layout/
│   │   │   ├── header.tsx
│   │   │   ├── sidebar.tsx
│   │   │   ├── mobile-nav.tsx
│   │   │   └── footer.tsx
│   │   │
│   │   ├── dashboard/
│   │   │   ├── radar-chart.tsx
│   │   │   ├── streak-display.tsx
│   │   │   ├── quick-actions.tsx
│   │   │   └── daily-summary.tsx
│   │   │
│   │   ├── chat/
│   │   │   ├── chat-container.tsx
│   │   │   ├── message-bubble.tsx
│   │   │   ├── chat-input.tsx
│   │   │   ├── data-consent-modal.tsx
│   │   │   └── typing-indicator.tsx
│   │   │
│   │   ├── skills/
│   │   │   ├── skill-category-card.tsx
│   │   │   ├── exercise-card.tsx
│   │   │   ├── coming-soon-card.tsx
│   │   │   └── progress-indicator.tsx
│   │   │
│   │   ├── exercises/
│   │   │   ├── awareness/
│   │   │   │   ├── thought-record-form.tsx
│   │   │   │   ├── mood-slider.tsx
│   │   │   │   ├── mood-history-chart.tsx
│   │   │   │   ├── activity-log-form.tsx
│   │   │   │   ├── worry-timer.tsx
│   │   │   │   └── symptom-logger.tsx
│   │   │   │
│   │   │   ├── emotional-regulation/
│   │   │   │   ├── breathing-visualizer.tsx
│   │   │   │   ├── grounding-wizard.tsx
│   │   │   │   ├── tipp-guide.tsx
│   │   │   │   ├── butterfly-hug-guide.tsx
│   │   │   │   ├── safe-place-builder.tsx
│   │   │   │   └── urge-wave-visualizer.tsx
│   │   │   │
│   │   │   ├── cognitive/
│   │   │   │   ├── distortion-identifier.tsx
│   │   │   │   ├── evidence-table.tsx
│   │   │   │   ├── friend-perspective.tsx
│   │   │   │   └── pros-cons-table.tsx
│   │   │   │
│   │   │   ├── exposure/
│   │   │   │   ├── fear-ladder.tsx
│   │   │   │   └── challenge-tracker.tsx
│   │   │   │
│   │   │   ├── interpersonal/
│   │   │   │   ├── dear-man-builder.tsx
│   │   │   │   ├── pie-chart-builder.tsx
│   │   │   │   └── boundary-matrix.tsx
│   │   │   │
│   │   │   └── self-compassion/
│   │   │       ├── values-cards.tsx
│   │   │       ├── letter-editor.tsx
│   │   │       ├── gratitude-entry.tsx
│   │   │       └── self-care-builder.tsx
│   │   │
│   │   └── shared/
│   │       ├── date-picker.tsx
│   │       ├── entry-list.tsx
│   │       ├── confirm-dialog.tsx
│   │       ├── empty-state.tsx
│   │       └── page-header.tsx
│   │
│   ├── lib/
│   │   ├── supabase/
│   │   │   ├── client.ts
│   │   │   ├── server.ts
│   │   │   ├── middleware.ts
│   │   │   └── types.ts
│   │   │
│   │   ├── ai/
│   │   │   ├── therapist-prompt.ts
│   │   │   ├── chat-client.ts
│   │   │   └── context-builder.ts
│   │   │
│   │   ├── utils/
│   │   │   ├── date.ts
│   │   │   ├── streaks.ts
│   │   │   ├── skill-scores.ts
│   │   │   ├── validators.ts
│   │   │   └── cn.ts
│   │   │
│   │   └── constants/
│   │       ├── skills.ts
│   │       ├── cognitive-distortions.ts
│   │       ├── values-list.ts
│   │       └── routes.ts
│   │
│   ├── hooks/
│   │   ├── use-auth.ts
│   │   ├── use-streak.ts
│   │   ├── use-skill-scores.ts
│   │   ├── use-chat.ts
│   │   ├── use-entries.ts
│   │   └── use-audio.ts
│   │
│   ├── stores/
│   │   ├── chat-store.ts
│   │   └── ui-store.ts
│   │
│   └── types/
│       ├── database.ts
│       ├── skills.ts
│       ├── chat.ts
│       └── exercises.ts
│
├── supabase/
│   ├── migrations/
│   │   └── 001_initial_schema.sql
│   └── seed.sql
│
├── .env.local.example
├── middleware.ts
├── next.config.ts
├── tailwind.config.ts
├── tsconfig.json
└── package.json
```

---

## 5. Database Schema

### Entity Relationship Diagram

```
profiles (1) ──────┬───── (N) user_streaks
                   │
                   ├───── (N) daily_activity_log
                   │
                   ├───── (N) mood_entries
                   │
                   ├───── (N) thought_records
                   │
                   ├───── (N) activity_entries
                   │
                   ├───── (N) worry_sessions
                   │
                   ├───── (N) symptom_entries
                   │
                   ├───── (N) exercise_sessions
                   │
                   ├───── (N) cognitive_entries
                   │
                   ├───── (N) fear_ladders ────── (N) fear_ladder_items
                   │
                   ├───── (N) comfort_challenges
                   │
                   ├───── (N) dear_man_scripts
                   │
                   ├───── (N) relationship_pies
                   │
                   ├───── (N) boundary_audits
                   │
                   ├───── (N) user_values
                   │
                   ├───── (N) inner_child_letters
                   │
                   ├───── (N) gratitude_entries
                   │
                   └───── (1) self_care_menus
```

### Complete SQL Schema

```sql
-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================
-- USERS & STREAKS
-- ============================================

-- Profiles table (extends Supabase auth.users)
CREATE TABLE public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  display_name TEXT,
  avatar_url TEXT,
  timezone TEXT DEFAULT 'UTC',
  audio_enabled BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- User streaks tracking
CREATE TABLE public.user_streaks (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  current_streak INT DEFAULT 0,
  longest_streak INT DEFAULT 0,
  last_activity_date DATE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id)
);

-- Daily activity log (for streak calculation)
CREATE TABLE public.daily_activity_log (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  activity_date DATE NOT NULL,
  skill_category TEXT NOT NULL,
  exercise_type TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, activity_date, skill_category, exercise_type)
);

-- ============================================
-- SKILL 1: AWARENESS & MONITORING
-- ============================================

-- Mood entries
CREATE TABLE public.mood_entries (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  mood_score INT CHECK (mood_score >= 1 AND mood_score <= 10) NOT NULL,
  energy_level INT CHECK (energy_level >= 1 AND energy_level <= 10),
  anxiety_level INT CHECK (anxiety_level >= 1 AND anxiety_level <= 10),
  notes TEXT,
  tags TEXT[],
  recorded_at TIMESTAMPTZ DEFAULT NOW(),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Thought records (CBT)
CREATE TABLE public.thought_records (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  triggering_event TEXT NOT NULL,
  automatic_thought TEXT NOT NULL,
  emotion TEXT NOT NULL,
  emotion_intensity INT CHECK (emotion_intensity >= 1 AND emotion_intensity <= 10),
  behavior TEXT,
  alternative_thought TEXT,
  outcome TEXT,
  recorded_at TIMESTAMPTZ DEFAULT NOW(),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Activity scheduling/monitoring
CREATE TABLE public.activity_entries (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  activity_name TEXT NOT NULL,
  activity_type TEXT,
  start_time TIMESTAMPTZ NOT NULL,
  end_time TIMESTAMPTZ,
  mood_before INT CHECK (mood_before >= 1 AND mood_before <= 10),
  mood_after INT CHECK (mood_after >= 1 AND mood_after <= 10),
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Worry time sessions
CREATE TABLE public.worry_sessions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  scheduled_time TIME NOT NULL,
  duration_minutes INT DEFAULT 15,
  worries_logged TEXT[],
  resolution_notes TEXT,
  session_date DATE NOT NULL,
  completed BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Symptom diary
CREATE TABLE public.symptom_entries (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  symptom_type TEXT NOT NULL,
  severity INT CHECK (severity >= 1 AND severity <= 10) NOT NULL,
  duration_minutes INT,
  triggers TEXT[],
  physical_sensations TEXT[],
  context TEXT,
  recorded_at TIMESTAMPTZ DEFAULT NOW(),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- SKILL 2: EMOTIONAL REGULATION
-- ============================================

-- Generic exercise sessions (breathing, grounding, TIPP, etc.)
CREATE TABLE public.exercise_sessions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  exercise_type TEXT NOT NULL,
  duration_seconds INT,
  mood_before INT CHECK (mood_before >= 1 AND mood_before <= 10),
  mood_after INT CHECK (mood_after >= 1 AND mood_after <= 10),
  notes TEXT,
  metadata JSONB,
  completed_at TIMESTAMPTZ DEFAULT NOW(),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- SKILL 3: COGNITIVE RESTRUCTURING
-- ============================================

CREATE TABLE public.cognitive_entries (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  entry_type TEXT NOT NULL,
  original_thought TEXT NOT NULL,
  distortions_identified TEXT[],
  evidence_for TEXT[],
  evidence_against TEXT[],
  balanced_thought TEXT,
  friend_advice TEXT,
  pros TEXT[],
  cons TEXT[],
  decision TEXT,
  belief_before INT CHECK (belief_before >= 0 AND belief_before <= 100),
  belief_after INT CHECK (belief_after >= 0 AND belief_after <= 100),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- SKILL 4: EXPOSURE & BEHAVIORAL CHANGE
-- ============================================

-- Fear hierarchies
CREATE TABLE public.fear_ladders (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  title TEXT NOT NULL,
  description TEXT,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Fear ladder items
CREATE TABLE public.fear_ladder_items (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  ladder_id UUID REFERENCES public.fear_ladders(id) ON DELETE CASCADE NOT NULL,
  situation TEXT NOT NULL,
  fear_level INT CHECK (fear_level >= 0 AND fear_level <= 100) NOT NULL,
  position INT NOT NULL,
  attempted BOOLEAN DEFAULT FALSE,
  attempted_at TIMESTAMPTZ,
  actual_fear_level INT CHECK (actual_fear_level >= 0 AND actual_fear_level <= 100),
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Comfort zone challenges
CREATE TABLE public.comfort_challenges (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  challenge_description TEXT NOT NULL,
  anxiety_before INT CHECK (anxiety_before >= 1 AND anxiety_before <= 10),
  anxiety_after INT CHECK (anxiety_after >= 1 AND anxiety_after <= 10),
  completed BOOLEAN DEFAULT FALSE,
  completed_at TIMESTAMPTZ,
  reflection TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- SKILL 5: INTERPERSONAL & COMMUNICATION
-- ============================================

-- DEAR MAN scripts
CREATE TABLE public.dear_man_scripts (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  title TEXT NOT NULL,
  situation_context TEXT,
  describe_text TEXT,
  express_text TEXT,
  assert_text TEXT,
  reinforce_text TEXT,
  mindful_notes TEXT,
  appear_confident TEXT,
  negotiate_text TEXT,
  used BOOLEAN DEFAULT FALSE,
  used_at TIMESTAMPTZ,
  outcome_notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Relationship pie charts
CREATE TABLE public.relationship_pies (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  title TEXT NOT NULL,
  current_priorities JSONB NOT NULL,
  desired_priorities JSONB NOT NULL,
  reflection TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Boundary audits
CREATE TABLE public.boundary_audits (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  person_name TEXT NOT NULL,
  relationship_type TEXT,
  boundary_status TEXT NOT NULL,
  specific_boundaries TEXT[],
  action_items TEXT[],
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- SKILL 6: SELF-COMPASSION & VALUES
-- ============================================

-- User values (sorted)
CREATE TABLE public.user_values (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  value_name TEXT NOT NULL,
  rank INT NOT NULL,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, value_name)
);

-- Inner child letters
CREATE TABLE public.inner_child_letters (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  target_age INT,
  letter_content TEXT NOT NULL,
  emotions_felt TEXT[],
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Gratitude entries
CREATE TABLE public.gratitude_entries (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  entry_date DATE NOT NULL,
  item_1 TEXT NOT NULL,
  item_2 TEXT,
  item_3 TEXT,
  additional_notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, entry_date)
);

-- Self-care menus
CREATE TABLE public.self_care_menus (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  appetizers TEXT[] NOT NULL,
  entrees TEXT[] NOT NULL,
  desserts TEXT[] NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id)
);

-- ============================================
-- ROW LEVEL SECURITY (RLS)
-- ============================================

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_streaks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.daily_activity_log ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.mood_entries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.thought_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.activity_entries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.worry_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.symptom_entries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.exercise_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cognitive_entries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.fear_ladders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.fear_ladder_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.comfort_challenges ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.dear_man_scripts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.relationship_pies ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.boundary_audits ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_values ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.inner_child_letters ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.gratitude_entries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.self_care_menus ENABLE ROW LEVEL SECURITY;

-- RLS Policies
CREATE POLICY "Users can CRUD their own profile" ON public.profiles
  FOR ALL USING (auth.uid() = id);

CREATE POLICY "Users can CRUD their own streaks" ON public.user_streaks
  FOR ALL USING (auth.uid() = user_id);

CREATE POLICY "Users can CRUD their own activity log" ON public.daily_activity_log
  FOR ALL USING (auth.uid() = user_id);

CREATE POLICY "Users can CRUD their own mood entries" ON public.mood_entries
  FOR ALL USING (auth.uid() = user_id);

CREATE POLICY "Users can CRUD their own thought records" ON public.thought_records
  FOR ALL USING (auth.uid() = user_id);

CREATE POLICY "Users can CRUD their own activity entries" ON public.activity_entries
  FOR ALL USING (auth.uid() = user_id);

CREATE POLICY "Users can CRUD their own worry sessions" ON public.worry_sessions
  FOR ALL USING (auth.uid() = user_id);

CREATE POLICY "Users can CRUD their own symptom entries" ON public.symptom_entries
  FOR ALL USING (auth.uid() = user_id);

CREATE POLICY "Users can CRUD their own exercise sessions" ON public.exercise_sessions
  FOR ALL USING (auth.uid() = user_id);

CREATE POLICY "Users can CRUD their own cognitive entries" ON public.cognitive_entries
  FOR ALL USING (auth.uid() = user_id);

CREATE POLICY "Users can CRUD their own fear ladders" ON public.fear_ladders
  FOR ALL USING (auth.uid() = user_id);

CREATE POLICY "Users can CRUD fear ladder items" ON public.fear_ladder_items
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM public.fear_ladders 
      WHERE id = fear_ladder_items.ladder_id 
      AND user_id = auth.uid()
    )
  );

CREATE POLICY "Users can CRUD their own comfort challenges" ON public.comfort_challenges
  FOR ALL USING (auth.uid() = user_id);

CREATE POLICY "Users can CRUD their own DEAR MAN scripts" ON public.dear_man_scripts
  FOR ALL USING (auth.uid() = user_id);

CREATE POLICY "Users can CRUD their own relationship pies" ON public.relationship_pies
  FOR ALL USING (auth.uid() = user_id);

CREATE POLICY "Users can CRUD their own boundary audits" ON public.boundary_audits
  FOR ALL USING (auth.uid() = user_id);

CREATE POLICY "Users can CRUD their own values" ON public.user_values
  FOR ALL USING (auth.uid() = user_id);

CREATE POLICY "Users can CRUD their own inner child letters" ON public.inner_child_letters
  FOR ALL USING (auth.uid() = user_id);

CREATE POLICY "Users can CRUD their own gratitude entries" ON public.gratitude_entries
  FOR ALL USING (auth.uid() = user_id);

CREATE POLICY "Users can CRUD their own self care menu" ON public.self_care_menus
  FOR ALL USING (auth.uid() = user_id);

-- ============================================
-- INDEXES
-- ============================================

CREATE INDEX idx_mood_entries_user_date ON public.mood_entries(user_id, recorded_at DESC);
CREATE INDEX idx_thought_records_user_date ON public.thought_records(user_id, recorded_at DESC);
CREATE INDEX idx_exercise_sessions_user_type ON public.exercise_sessions(user_id, exercise_type, completed_at DESC);
CREATE INDEX idx_daily_activity_user_date ON public.daily_activity_log(user_id, activity_date DESC);
CREATE INDEX idx_gratitude_user_date ON public.gratitude_entries(user_id, entry_date DESC);
CREATE INDEX idx_fear_ladder_items_ladder ON public.fear_ladder_items(ladder_id, position);

-- ============================================
-- FUNCTIONS
-- ============================================

-- Function to delete user account and all data
CREATE OR REPLACE FUNCTION delete_user_account()
RETURNS void AS $$
BEGIN
  DELETE FROM public.profiles WHERE id = auth.uid();
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to update streak on activity
CREATE OR REPLACE FUNCTION update_user_streak()
RETURNS TRIGGER AS $$
DECLARE
  last_date DATE;
  current_streak_val INT;
  longest_streak_val INT;
BEGIN
  SELECT last_activity_date, current_streak, longest_streak
  INTO last_date, current_streak_val, longest_streak_val
  FROM public.user_streaks
  WHERE user_id = NEW.user_id;

  IF NOT FOUND THEN
    INSERT INTO public.user_streaks (user_id, current_streak, longest_streak, last_activity_date)
    VALUES (NEW.user_id, 1, 1, NEW.activity_date);
  ELSIF last_date IS NULL OR NEW.activity_date > last_date THEN
    IF last_date = NEW.activity_date - INTERVAL '1 day' THEN
      current_streak_val := current_streak_val + 1;
    ELSIF last_date < NEW.activity_date - INTERVAL '1 day' THEN
      current_streak_val := 1;
    END IF;
    
    IF current_streak_val > longest_streak_val THEN
      longest_streak_val := current_streak_val;
    END IF;
    
    UPDATE public.user_streaks
    SET current_streak = current_streak_val,
        longest_streak = longest_streak_val,
        last_activity_date = NEW.activity_date,
        updated_at = NOW()
    WHERE user_id = NEW.user_id;
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger for streak updates
CREATE TRIGGER on_activity_logged
  AFTER INSERT ON public.daily_activity_log
  FOR EACH ROW
  EXECUTE FUNCTION update_user_streak();

-- Function to create profile on signup
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, display_name)
  VALUES (NEW.id, NEW.raw_user_meta_data->>'display_name');
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger for new user signup
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION handle_new_user();
```

---

## 6. Authentication Flow

### Supabase Auth Configuration

**Supported Methods:**
- Email/Password
- Magic Link (optional)

### Auth Flow Diagram

```
[Landing Page] 
    │
    ├──> [Login Page] ──> Supabase Auth ──> [Dashboard]
    │
    └──> [Signup Page] ──> Supabase Auth ──> Profile Creation Trigger ──> [Dashboard]

[Any Protected Page]
    │
    └──> Middleware checks session ──> Redirect to /login if no session
```

### Middleware Implementation

File: `middleware.ts`

```typescript
import { createServerClient } from '@supabase/ssr'
import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

export async function middleware(request: NextRequest) {
  let response = NextResponse.next({
    request: {
      headers: request.headers,
    },
  })

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        get(name: string) {
          return request.cookies.get(name)?.value
        },
        set(name: string, value: string, options: any) {
          response.cookies.set({ name, value, ...options })
        },
        remove(name: string, options: any) {
          response.cookies.set({ name, value: '', ...options })
        },
      },
    }
  )

  const { data: { session } } = await supabase.auth.getSession()

  // Protected routes
  if (!session && request.nextUrl.pathname.startsWith('/(dashboard)')) {
    return NextResponse.redirect(new URL('/login', request.url))
  }

  // Redirect logged-in users away from auth pages
  if (session && request.nextUrl.pathname.startsWith('/(auth)')) {
    return NextResponse.redirect(new URL('/', request.url))
  }

  return response
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico|api).*)'],
}
```

---

## 7. Core Features

### 7.1 Daily Streaks

**Logic Location:** `src/lib/utils/streaks.ts`

**Algorithm:**
1. Any activity logged to `daily_activity_log` triggers streak calculation
2. If last activity was yesterday: increment streak
3. If last activity was before yesterday: reset streak to 1
4. Track longest streak separately
5. Database trigger handles automatic calculation

**Display Component:** `src/components/dashboard/streak-display.tsx`

**UI Elements:**
- Flame icon with current streak number
- "Longest streak" badge below
- Subtle animation on streak update

### 7.2 Radar Chart (Skill Visualization)

**Component Location:** `src/components/dashboard/radar-chart.tsx`

**Using:** Recharts RadarChart

**Scoring Algorithm:** `src/lib/utils/skill-scores.ts`

```typescript
interface SkillScores {
  awareness: number;
  emotionalRegulation: number;
  cognitiveRestructuring: number;
  exposure: number;
  interpersonal: number;
  selfCompassion: number;
}

// Algorithm:
// 1. Count activities in each category for last 30 days
// 2. Find maximum count across all categories
// 3. Normalize all scores: (category_count / max_count) * 100
// 4. If max is 0, all scores are 0
```

**Data Sources per Category:**

| Category | Tables Queried |
|----------|----------------|
| Awareness | mood_entries, thought_records, activity_entries, worry_sessions, symptom_entries |
| Emotional Regulation | exercise_sessions WHERE exercise_type IN ('box_breathing', '54321_grounding', 'tipp', 'butterfly_hug', 'safe_place', 'urge_surfing') |
| Cognitive Restructuring | cognitive_entries |
| Exposure | fear_ladder_items (attempted), comfort_challenges (completed) |
| Interpersonal | dear_man_scripts, relationship_pies, boundary_audits |
| Self-Compassion | user_values, inner_child_letters, gratitude_entries, self_care_menus |

### 7.3 Account Deletion

**Settings Page Section:** Danger Zone

**Flow:**
1. User clicks "Delete My Account"
2. Modal appears with warning text
3. User types "DELETE" to confirm
4. API route `/api/account/delete` called
5. Supabase RPC function cascades deletion
6. User signed out and redirected to landing

---

## 8. AI Therapy Chat

### API Endpoint
```
https://gemma-3-27b-3ca9s.paas.ai.telus.com/
```

### Authentication
To use: 

curl -X POST https://gemma-3-27b-3ca9s.paas.ai.telus.com/v1/completions \
-H "Content-Type: application/json" \
-H "Authorization: Bearer dc8704d41888afb2b889a8ebac81d12f" \
-d '{
"model": "google/gemma-3-27b-it",
"prompt": "Explain the difference between supervised learning and unsupervised learning in machine learning.",
"max_tokens": "300"
}'


### System Prompt

File: `src/lib/ai/therapist-prompt.ts`

```typescript
export const THERAPIST_SYSTEM_PROMPT = `You are a compassionate, professional mental health therapist. Your role is to:

- Listen empathetically and validate emotions
- Ask thoughtful, open-ended questions
- Gently guide users toward insights without prescribing solutions
- Use evidence-based therapeutic approaches (CBT, DBT, ACT) when appropriate
- Recognize when to recommend professional in-person help
- NEVER diagnose conditions or prescribe medications
- Maintain appropriate therapeutic boundaries

Communication style:
- Warm but professional
- Use reflective listening
- Avoid judgment
- Be concise but thorough
- Ask one question at a time

IMPORTANT: If the user expresses suicidal thoughts or self-harm intentions, immediately provide crisis resources:
- National Suicide Prevention Lifeline: 988
- Crisis Text Line: Text HOME to 741741
- International Association for Suicide Prevention: https://www.iasp.info/resources/Crisis_Centres/`;

export function buildContextualPrompt(userDataContext?: string): string {
  let prompt = THERAPIST_SYSTEM_PROMPT;
  
  if (userDataContext) {
    prompt += `\n\nThe user has shared the following data from their self-tracking:\n${userDataContext}\n\nUse this context to provide personalized support, but don't overwhelm them with references to it.`;
  }
  
  return prompt;
}
```

### Chat Architecture

**State Management:** Zustand store (ephemeral, client-side only)

File: `src/stores/chat-store.ts`

```typescript
interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

interface ChatState {
  messages: Message[];
  isLoading: boolean;
  dataConsentGiven: boolean;
  addMessage: (message: Message) => void;
  clearChat: () => void;
  setDataConsent: (consent: boolean) => void;
}
```

### API Route

File: `src/app/api/chat/route.ts`

```typescript
// POST handler:
// 1. Receives { messages, includeUserData } from client
// 2. If includeUserData: fetch recent user data and build context
// 3. Construct system prompt
// 4. Call Gemma API
// 5. Stream response back to client
```

### Data Integration (Opt-in)

When user consents to share data, the following is summarized and injected:
- Last 7 days of mood entries (average, trends)
- Recent thought records (themes)
- Recent exercise completions
- Current streaks

**Privacy Guarantee:**
- NO messages saved to database
- Chat state cleared on page refresh
- "New Session" button fully resets state

---

## 9. Skill Modules

### Module Status Overview

| # | Category | Exercises | Status |
|---|----------|-----------|--------|
| 1 | Awareness & Monitoring | 5 | All Active |
| 2 | Emotional Regulation | 6 | All Active |
| 3 | Cognitive Restructuring | 5 | 4 Active, 1 Coming Soon |
| 4 | Exposure & Behavioral | 4 | 2 Active, 2 Coming Soon |
| 5 | Interpersonal | 3 | All Active |
| 6 | Self-Compassion | 4 | All Active |

### Coming Soon Features (Greyed-Out Teasers)

1. **Core Belief Work** (Cognitive Restructuring)
   - Display: Greyed card with "Coming Soon" badge
   - Description preview: "Identify and challenge deep-seated 'I am...' beliefs"

2. **Behavioral Activation** (Exposure)
   - Display: Greyed card with "Coming Soon" badge
   - Description preview: "Plan and execute small, achievable tasks even when motivation is low"

3. **Opposite Action** (Exposure)
   - Display: Greyed card with "Coming Soon" badge
   - Description preview: "Identify emotion-driven urges and do the exact opposite"

### Exercise Type Constants

File: `src/lib/constants/skills.ts`

```typescript
export const SKILL_CATEGORIES = {
  AWARENESS: 'awareness',
  EMOTIONAL_REGULATION: 'emotional_regulation',
  COGNITIVE_RESTRUCTURING: 'cognitive_restructuring',
  EXPOSURE: 'exposure',
  INTERPERSONAL: 'interpersonal',
  SELF_COMPASSION: 'self_compassion',
} as const;

export const EXERCISE_TYPES = {
  // Awareness
  THOUGHT_RECORDS: 'thought_records',
  MOOD_TRACKING: 'mood_tracking',
  ACTIVITY_SCHEDULING: 'activity_scheduling',
  WORRY_TIME: 'worry_time',
  SYMPTOM_DIARY: 'symptom_diary',
  
  // Emotional Regulation
  BOX_BREATHING: 'box_breathing',
  GROUNDING_54321: '54321_grounding',
  TIPP_SKILLS: 'tipp',
  BUTTERFLY_HUG: 'butterfly_hug',
  SAFE_PLACE: 'safe_place',
  URGE_SURFING: 'urge_surfing',
  
  // Cognitive Restructuring
  COGNITIVE_DISTORTIONS: 'cognitive_distortions',
  FACT_CHECKING: 'fact_checking',
  DOUBLE_STANDARD: 'double_standard',
  COST_BENEFIT: 'cost_benefit',
  
  // Exposure
  FEAR_HIERARCHY: 'fear_hierarchy',
  COMFORT_ZONE: 'comfort_zone',
  
  // Interpersonal
  DEAR_MAN: 'dear_man',
  RELATIONSHIP_PIE: 'relationship_pie',
  BOUNDARY_AUDITS: 'boundary_audits',
  
  // Self-Compassion
  VALUES_SORT: 'values_sort',
  INNER_CHILD_LETTER: 'inner_child_letter',
  GRATITUDE_JOURNAL: 'gratitude_journal',
  SELF_CARE_MENU: 'self_care_menu',
} as const;
```

---

## 10. Audio System

### Audio File Structure

```
public/audio/
├── breathing/
│   ├── inhale.mp3       # Placeholder - soft ascending tone
│   ├── hold.mp3         # Placeholder - sustained tone
│   ├── exhale.mp3       # Placeholder - soft descending tone
│   └── complete.mp3     # Placeholder - completion chime
│
├── grounding/
│   ├── step-complete.mp3    # Placeholder - subtle progress sound
│   └── exercise-complete.mp3 # Placeholder - completion sound
│
└── general/
    ├── timer-tick.mp3   # Placeholder - metronome tick
    └── session-end.mp3  # Placeholder - gentle completion
```

### Audio Hook

File: `src/hooks/use-audio.ts`

```typescript
interface UseAudioOptions {
  volume?: number;
}

interface UseAudioReturn {
  play: (soundKey: AudioKey) => void;
  stop: () => void;
  isEnabled: boolean;
  setEnabled: (enabled: boolean) => void;
}

type AudioKey = 
  | 'breathing/inhale'
  | 'breathing/hold'
  | 'breathing/exhale'
  | 'breathing/complete'
  | 'grounding/step-complete'
  | 'grounding/exercise-complete'
  | 'general/timer-tick'
  | 'general/session-end';

// Implementation:
// - Preloads audio files on mount
// - Respects user preference from profile.audio_enabled
// - Handles audio context for mobile browsers
// - Gracefully handles missing audio files
```

### Audio Settings

- Toggle in Settings page
- Stored in `profiles.audio_enabled`
- Default: true

---

## 11. API Routes

### POST /api/chat

**Purpose:** Proxy chat messages to Gemma API

**Request Body:**
```typescript
{
  messages: Array<{ role: 'user' | 'assistant', content: string }>,
  includeUserData: boolean
}
```

**Response:** Streaming text response

### DELETE /api/account/delete

**Purpose:** Delete user account and all associated data

**Authentication:** Required (session cookie)

**Response:**
```typescript
{ success: true }
```

### GET /auth/callback

**Purpose:** Handle Supabase auth callback (OAuth, magic link)

**Behavior:** Exchange code for session, redirect to dashboard

---

## 12. State Management

### Zustand Stores

#### Chat Store
File: `src/stores/chat-store.ts`

**Purpose:** Ephemeral chat state (no persistence)

**State:**
- messages: Message[]
- isLoading: boolean
- dataConsentGiven: boolean

**Actions:**
- addMessage(message)
- clearChat()
- setDataConsent(consent)
- setLoading(loading)

#### UI Store
File: `src/stores/ui-store.ts`

**Purpose:** Global UI state

**State:**
- sidebarOpen: boolean
- activeModal: string | null
- toasts: Toast[]

**Actions:**
- toggleSidebar()
- openModal(modalId)
- closeModal()
- addToast(toast)
- removeToast(toastId)

---

## 13. Deployment Configuration

### Vercel Configuration

File: `vercel.json` (optional, defaults work)

```json
{
  "framework": "nextjs"
}
```

### Next.js Configuration

File: `next.config.ts`

```typescript
import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: '*.supabase.co',
      },
    ],
  },
}

export default nextConfig
```

### Build Requirements

- Node.js 18.17 or later
- npm or yarn

---

## 14. Environment Variables

### Required Variables

File: `.env.local.example`

```bash
# Supabase
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key

# AI Chat (Gemma)
GEMMA_API_URL=https://gemma-3-27b-3ca9s.paas.ai.telus.com/

# App
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

### Vercel Environment Variables

Set these in Vercel Dashboard > Project > Settings > Environment Variables:
- NEXT_PUBLIC_SUPABASE_URL
- NEXT_PUBLIC_SUPABASE_ANON_KEY
- SUPABASE_SERVICE_ROLE_KEY
- GEMMA_API_URL
- NEXT_PUBLIC_APP_URL

---

## Appendix A: Cognitive Distortions List

File: `src/lib/constants/cognitive-distortions.ts`

```typescript
export const COGNITIVE_DISTORTIONS = [
  {
    id: 'all-or-nothing',
    name: 'All-or-Nothing Thinking',
    description: 'Viewing situations in only two categories instead of on a continuum.',
    example: 'If I\'m not perfect, I\'m a total failure.',
  },
  {
    id: 'overgeneralization',
    name: 'Overgeneralization',
    description: 'Making broad conclusions based on a single event.',
    example: 'I failed this test, so I\'ll fail all tests.',
  },
  {
    id: 'mental-filter',
    name: 'Mental Filter',
    description: 'Focusing exclusively on negative details while ignoring positives.',
    example: 'Dwelling on the one critical comment despite many compliments.',
  },
  {
    id: 'disqualifying-positive',
    name: 'Disqualifying the Positive',
    description: 'Rejecting positive experiences as not counting.',
    example: 'They only said that to be nice.',
  },
  {
    id: 'mind-reading',
    name: 'Mind Reading',
    description: 'Assuming you know what others are thinking.',
    example: 'They must think I\'m stupid.',
  },
  {
    id: 'fortune-telling',
    name: 'Fortune Telling',
    description: 'Predicting negative outcomes without evidence.',
    example: 'I know this presentation will go badly.',
  },
  {
    id: 'magnification',
    name: 'Magnification/Minimization',
    description: 'Exaggerating negatives or minimizing positives.',
    example: 'Making a small mistake feel catastrophic.',
  },
  {
    id: 'emotional-reasoning',
    name: 'Emotional Reasoning',
    description: 'Believing feelings reflect reality.',
    example: 'I feel anxious, so something bad must be about to happen.',
  },
  {
    id: 'should-statements',
    name: 'Should Statements',
    description: 'Using "should" or "must" to motivate yourself.',
    example: 'I should always be productive.',
  },
  {
    id: 'labeling',
    name: 'Labeling',
    description: 'Attaching a fixed label to yourself or others.',
    example: 'I\'m a loser.',
  },
  {
    id: 'personalization',
    name: 'Personalization',
    description: 'Taking responsibility for things outside your control.',
    example: 'It\'s my fault the team lost.',
  },
  {
    id: 'catastrophizing',
    name: 'Catastrophizing',
    description: 'Expecting the worst possible outcome.',
    example: 'If I make a mistake, I\'ll get fired and never find another job.',
  },
];
```

---

## Appendix B: Values List

File: `src/lib/constants/values-list.ts`

```typescript
export const VALUES_LIST = [
  'Achievement', 'Adventure', 'Authenticity', 'Balance', 'Beauty',
  'Boldness', 'Compassion', 'Challenge', 'Citizenship', 'Community',
  'Competency', 'Contribution', 'Creativity', 'Curiosity', 'Determination',
  'Fairness', 'Faith', 'Fame', 'Family', 'Freedom',
  'Friendships', 'Fun', 'Generosity', 'Growth', 'Happiness',
  'Health', 'Honesty', 'Humor', 'Independence', 'Influence',
  'Inner Harmony', 'Justice', 'Kindness', 'Knowledge', 'Leadership',
  'Learning', 'Love', 'Loyalty', 'Meaningful Work', 'Nature',
  'Openness', 'Optimism', 'Peace', 'Pleasure', 'Popularity',
  'Recognition', 'Religion', 'Reputation', 'Respect', 'Responsibility',
  'Security', 'Self-Respect', 'Service', 'Spirituality', 'Stability',
  'Success', 'Trustworthiness', 'Wealth', 'Wisdom',
];
```

---

## Appendix C: Symptom Types

File: `src/lib/constants/symptoms.ts`

```typescript
export const SYMPTOM_TYPES = [
  { id: 'panic_attack', label: 'Panic Attack' },
  { id: 'headache', label: 'Headache' },
  { id: 'chest_tightness', label: 'Chest Tightness' },
  { id: 'nausea', label: 'Nausea' },
  { id: 'dizziness', label: 'Dizziness' },
  { id: 'insomnia', label: 'Insomnia' },
  { id: 'fatigue', label: 'Fatigue' },
  { id: 'muscle_tension', label: 'Muscle Tension' },
  { id: 'trembling', label: 'Trembling' },
  { id: 'sweating', label: 'Sweating' },
  { id: 'shortness_of_breath', label: 'Shortness of Breath' },
  { id: 'racing_heart', label: 'Racing Heart' },
  { id: 'other', label: 'Other' },
];

export const PHYSICAL_SENSATIONS = [
  'Racing heart',
  'Sweating',
  'Trembling',
  'Shortness of breath',
  'Chest pain',
  'Nausea',
  'Dizziness',
  'Chills or hot flashes',
  'Numbness or tingling',
  'Feeling detached',
];
```

---

*End of Architecture Document*
