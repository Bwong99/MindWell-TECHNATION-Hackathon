 MindWell - Pages Documentation
 Document Purpose
This document provides comprehensive details about every page in the MindWell application, including UI elements, user interactions, navigation flows, and component specifications. It is designed for LLM-assisted frontend development.
---
 Table of Contents
1. [Page Overview](#1-page-overview)
2. [Route Structure](#2-route-structure)
3. [Shared Layouts](#3-shared-layouts)
4. [Public Pages](#4-public-pages)
5. [Authentication Pages](#5-authentication-pages)
6. [Dashboard Pages](#6-dashboard-pages)
7. [Skill Category Pages](#7-skill-category-pages)
8. [Exercise Pages - Awareness](#8-exercise-pages---awareness)
9. [Exercise Pages - Emotional Regulation](#9-exercise-pages---emotional-regulation)
10. [Exercise Pages - Cognitive Restructuring](#10-exercise-pages---cognitive-restructuring)
11. [Exercise Pages - Exposure](#11-exercise-pages---exposure)
12. [Exercise Pages - Interpersonal](#12-exercise-pages---interpersonal)
13. [Exercise Pages - Self-Compassion](#13-exercise-pages---self-compassion)
14. [Navigation Map](#14-navigation-map)
15. [Component Reference](#15-component-reference)
---
 1. Page Overview
 Total Page Count: 40
| Category | Count | Pages |
|----------|-------|-------|
| Public | 1 | Landing |
| Auth | 3 | Login, Signup, Forgot Password |
| Dashboard | 4 | Main, Chat, History, Settings |
| Skills Overview | 7 | Main + 6 Categories |
| Exercises | 25 | 22 Active + 3 Coming Soon |
 Page Status Legend
- ACTIVE: Fully functional page
- COMING SOON: Greyed-out teaser card (no dedicated page)
---
 2. Route Structure
/                                    # Landing page (public)
/login                               # Login page
/signup                              # Signup page
/forgot-password                     # Password reset page
/dashboard                           # Main dashboard (protected)
/dashboard/chat                      # AI therapy chat
/dashboard/history                   # View past entries
/dashboard/settings                  # User settings
/dashboard/skills                    # Skills overview
/dashboard/skills/awareness          # Category: Awareness
/dashboard/skills/awareness/thought-records
/dashboard/skills/awareness/mood-tracking
/dashboard/skills/awareness/activity-scheduling
/dashboard/skills/awareness/worry-time
/dashboard/skills/awareness/symptom-diary
/dashboard/skills/emotional-regulation    # Category: Emotional Regulation
/dashboard/skills/emotional-regulation/box-breathing
/dashboard/skills/emotional-regulation/grounding-54321
/dashboard/skills/emotional-regulation/tipp-skills
/dashboard/skills/emotional-regulation/butterfly-hug
/dashboard/skills/emotional-regulation/safe-place
/dashboard/skills/emotional-regulation/urge-surfing
/dashboard/skills/cognitive-restructuring  # Category: Cognitive Restructuring
/dashboard/skills/cognitive-restructuring/cognitive-distortions
/dashboard/skills/cognitive-restructuring/fact-checking
/dashboard/skills/cognitive-restructuring/double-standard
/dashboard/skills/cognitive-restructuring/cost-benefit
core-belief-work is COMING SOON (no route)
/dashboard/skills/exposure-behavioral      # Category: Exposure
/dashboard/skills/exposure-behavioral/fear-hierarchy
/dashboard/skills/exposure-behavioral/comfort-zone
behavioral-activation is COMING SOON (no route)
opposite-action is COMING SOON (no route)
/dashboard/skills/interpersonal            # Category: Interpersonal
/dashboard/skills/interpersonal/dear-man
/dashboard/skills/interpersonal/relationship-pie
/dashboard/skills/interpersonal/boundary-audits
/dashboard/skills/self-compassion          # Category: Self-Compassion
/dashboard/skills/self-compassion/values-sort
/dashboard/skills/self-compassion/inner-child-letter
/dashboard/skills/self-compassion/gratitude-journal
/dashboard/skills/self-compassion/self-care-menu
---
## 3. Shared Layouts
### 3.1 Root Layout
**File:** `src/app/layout.tsx`
**Elements:**
- HTML document wrapper
- Global styles import
- Font configuration (Inter or system fonts)
- Metadata configuration
- Toast provider wrapper
- Children slot
**Behavior:**
- Applies to all pages
- Sets up global providers
---
### 3.2 Auth Layout
**File:** `src/app/(auth)/layout.tsx`
**Elements:**
- Centered container (max-width: 400px)
- Logo at top
- Card wrapper for form content
- Link to opposite auth action (Login has link to Signup, vice versa)
- Minimal footer with copyright
**Visual Design:**
- Clean, calming background (soft gradient or solid light color)
- Card with subtle shadow
- Centered vertically and horizontally
**Behavior:**
- Redirects to dashboard if user already authenticated
- No sidebar or navigation
---
### 3.3 Dashboard Layout
**File:** `src/app/(dashboard)/layout.tsx`
**Elements:**
- Header component (top)
  - Logo (links to /dashboard)
  - Navigation links (desktop)
  - User avatar dropdown
  - Mobile menu toggle
- Sidebar component (left, desktop only)
  - Navigation links to all main sections
  - Current streak display
  - Collapse toggle
- Mobile navigation (bottom, mobile only)
  - Tab bar with icons for main sections
- Main content area (children slot)
- Toast container
**Navigation Links:**
- Dashboard (home icon)
- Skills (grid icon)
- Chat (message icon)
- History (clock icon)
- Settings (gear icon)
**Behavior:**
- Protected route (requires authentication)
- Sidebar collapsible on desktop
- Bottom tab navigation on mobile
- Active link highlighting
---
## 4. Public Pages
### 4.1 Landing Page
**File:** `src/app/page.tsx`
**Route:** `/`
**Purpose:** Marketing page to convert visitors to users
**Sections:**
1. **Hero Section**
   - Headline: "Your Mental Wellness Journey Starts Here"
   - Subheadline: Brief value proposition
   - CTA Button: "Get Started Free" (links to /signup)
   - Secondary link: "Already have an account? Log in"
2. **Features Section**
   - 6 feature cards (one per skill category)
   - Icon, title, brief description for each
   - Visual: Grid layout (3x2 on desktop, 1 column on mobile)
3. **How It Works Section**
   - Step 1: Sign up
   - Step 2: Track your wellness
   - Step 3: Build healthy habits
   - Visual: Numbered steps with icons
4. **Social Proof Section (optional for MVP)**
   - Placeholder for testimonials
5. **Final CTA Section**
   - Repeat signup call-to-action
   - "Start your journey today"
6. **Footer**
   - Copyright
   - Links: Privacy Policy, Terms of Service (can be placeholder)
**Interactions:**
- CTA buttons navigate to /signup
- Login link navigates to /login
- Smooth scroll for anchor links (if any)
**Behavior:**
- If user is authenticated, redirect to /dashboard
---
## 5. Authentication Pages
### 5.1 Login Page
**File:** `src/app/(auth)/login/page.tsx`
**Route:** `/login`
**Elements:**
1. **Page Header**
   - Title: "Welcome Back"
   - Subtitle: "Log in to continue your journey"
2. **Login Form**
   - Email input (type: email, required)
   - Password input (type: password, required)
   - "Forgot password?" link (navigates to /forgot-password)
   - Submit button: "Log In"
   - Loading state on submit
3. **Footer Links**
   - "Don't have an account? Sign up" (navigates to /signup)
**Form Validation (Zod):**
- Email: valid email format, required
- Password: minimum 6 characters, required
**Interactions:**
- Form submission calls Supabase auth.signInWithPassword
- Success: redirect to /dashboard
- Error: display error message in toast or inline
**Error States:**
- Invalid credentials
- Network error
- Rate limiting
---
### 5.2 Signup Page
**File:** `src/app/(auth)/signup/page.tsx`
**Route:** `/signup`
**Elements:**
1. **Page Header**
   - Title: "Create Your Account"
   - Subtitle: "Start your mental wellness journey"
2. **Signup Form**
   - Display name input (optional)
   - Email input (type: email, required)
   - Password input (type: password, required)
   - Confirm password input (type: password, required)
   - Submit button: "Create Account"
   - Loading state on submit
3. **Terms Notice**
   - Text: "By signing up, you agree to our Terms of Service and Privacy Policy"
4. **Footer Links**
   - "Already have an account? Log in" (navigates to /login)
**Form Validation (Zod):**
- Display name: optional, max 50 characters
- Email: valid email format, required
- Password: minimum 8 characters, required
- Confirm password: must match password
**Interactions:**
- Form submission calls Supabase auth.signUp
- Success: redirect to /dashboard (profile created via database trigger)
- Error: display error message
**Error States:**
- Email already registered
- Weak password
- Network error
---
### 5.3 Forgot Password Page
**File:** `src/app/(auth)/forgot-password/page.tsx`
**Route:** `/forgot-password`
**Elements:**
1. **Page Header**
   - Title: "Reset Your Password"
   - Subtitle: "Enter your email to receive a reset link"
2. **Reset Form**
   - Email input (type: email, required)
   - Submit button: "Send Reset Link"
   - Loading state on submit
3. **Success State**
   - Message: "Check your email for a reset link"
   - Link: "Back to login"
4. **Footer Links**
   - "Remember your password? Log in" (navigates to /login)
**Interactions:**
- Form submission calls Supabase auth.resetPasswordForEmail
- Success: show success message
- Error: display error message
---
## 6. Dashboard Pages
### 6.1 Main Dashboard
**File:** `src/app/(dashboard)/page.tsx`
**Route:** `/dashboard`
**Purpose:** Central hub showing overall progress and quick actions
**Elements:**
1. **Page Header**
   - Greeting: "Good morning, [Name]" (time-based)
   - Current date
2. **Streak Display Component**
   - Flame icon
   - Current streak number (large)
   - "day streak" label
   - Longest streak badge below
3. **Radar Chart Component**
   - 6-axis spider chart (Recharts RadarChart)
   - Axes: Awareness, Emotional Regulation, Cognitive, Exposure, Interpersonal, Self-Compassion
   - Scores: 0-100 (relative to highest category)
   - Interactive: clicking axis navigates to that skill category
   - Legend below chart
4. **Quick Actions Section**
   - Title: "Quick Actions"
   - Grid of 4-6 cards for most common exercises
   - Each card: icon, exercise name, "Start" button
   - Suggested exercises:
     - Log Mood
     - Box Breathing
     - Gratitude Entry
     - Thought Record
5. **Recent Activity Section**
   - Title: "Recent Activity"
   - List of last 5 logged activities
   - Each item: icon, exercise name, timestamp
   - "View all" link (navigates to /dashboard/history)
**Data Fetching:**
- Fetch user profile for display name
- Fetch streak data from user_streaks table
- Calculate skill scores from daily_activity_log
- Fetch recent entries from multiple tables
**Interactions:**
- Radar chart axis click: navigate to skill category
- Quick action card click: navigate to exercise page
- Recent activity item click: navigate to exercise page
---
### 6.2 AI Therapy Chat Page
**File:** `src/app/(dashboard)/chat/page.tsx`
**Route:** `/dashboard/chat`
**Purpose:** Ephemeral AI therapy conversations
**Elements:**
1. **Page Header**
   - Title: "AI Therapist"
   - "New Session" button (right side)
   - Info tooltip explaining privacy
2. **Data Consent Modal (on first message)**
   - Title: "Share Your Data?"
   - Description: "Would you like to share your recent tracking data with the therapist for more personalized support?"
   - Options:
     - "Yes, share my data" button
     - "No, keep it private" button
   - Note: "Your chat messages are never saved"
3. **Chat Container**
   - Scrollable message area
   - Messages aligned: user (right), assistant (left)
   - Message bubbles with timestamps
   - Auto-scroll to bottom on new message
4. **Message Bubble Component**
   - User messages: blue/primary background, white text
   - Assistant messages: gray background, dark text
   - Timestamp below each message
5. **Typing Indicator**
   - Three animated dots
   - Shown while AI is responding
6. **Chat Input Area**
   - Multi-line textarea
   - Send button (disabled when empty or loading)
   - Keyboard shortcut: Enter to send (Shift+Enter for newline)
7. **Crisis Resources Banner (conditional)**
   - Shown if AI detects crisis language
   - Suicide hotline numbers
   - Crisis text line info
**State Management (Zustand):**
- messages: array of message objects
- isLoading: boolean
- dataConsentGiven: boolean
**Interactions:**
- Send message: add to messages, call API, stream response
- New Session: clear all messages, reset consent
- Page refresh: all data lost (by design)
**API Integration:**
- POST to /api/chat with messages array
- Stream response and update assistant message in real-time
---
### 6.3 History Page
**File:** `src/app/(dashboard)/history/page.tsx`
**Route:** `/dashboard/history`
**Purpose:** View and filter past entries across all exercises
**Elements:**
1. **Page Header**
   - Title: "History"
   - Date range filter (dropdown or date picker)
2. **Filter Bar**
   - Category filter (dropdown): All, Awareness, Emotional Regulation, etc.
   - Exercise type filter (dropdown): depends on category selected
   - Date range: Last 7 days, Last 30 days, Last 90 days, Custom
3. **Entry List**
   - Grouped by date (headers)
   - Each entry card:
     - Exercise type icon and name
     - Brief preview of content
     - Timestamp
     - Click to expand or navigate
4. **Empty State**
   - Shown when no entries match filters
   - Message: "No entries found"
   - CTA: "Start tracking" (links to /dashboard/skills)
5. **Pagination**
   - Load more button or infinite scroll
   - 20 entries per page
**Data Fetching:**
- Query multiple tables based on filters
- Order by created_at DESC
- Paginate results
**Interactions:**
- Filter change: re-fetch data
- Entry click: expand details or navigate to exercise page with entry loaded
- Date range change: re-fetch data
---
### 6.4 Settings Page
**File:** `src/app/(dashboard)/settings/page.tsx`
**Route:** `/dashboard/settings`
**Purpose:** User preferences and account management
**Elements:**
1. **Page Header**
   - Title: "Settings"
2. **Profile Section**
   - Section title: "Profile"
   - Display name input (editable)
   - Email display (read-only)
   - Save button
3. **Preferences Section**
   - Section title: "Preferences"
   - Audio toggle: "Enable audio cues"
   - Timezone selector (dropdown)
4. **Account Section**
   - Section title: "Account"
   - "Change Password" button (opens modal or navigates)
   - "Sign Out" button
5. **Danger Zone Section**
   - Section title: "Danger Zone"
   - Red border/background
   - "Delete Account" button (red)
   - Warning text: "This action cannot be undone"
6. **Delete Account Modal**
   - Title: "Delete Your Account?"
   - Warning message about data deletion
   - Confirmation input: type "DELETE" to confirm
   - Cancel button
   - Delete button (disabled until DELETE typed)
**Interactions:**
- Profile save: update profiles table
- Audio toggle: update profiles.audio_enabled
- Sign out: call Supabase auth.signOut, redirect to /login
- Delete account: open confirmation modal, call API, redirect to landing
---
## 7. Skill Category Pages
### 7.1 Skills Overview Page
**File:** `src/app/(dashboard)/skills/page.tsx`
**Route:** `/dashboard/skills`
**Purpose:** Display all 6 skill categories
**Elements:**
1. **Page Header**
   - Title: "Skills"
   - Subtitle: "Evidence-based exercises for mental wellness"
2. **Category Cards Grid**
   - 6 cards in 2x3 grid (desktop) or 1 column (mobile)
   - Each card (SkillCategoryCard component):
     - Category icon
     - Category name
     - Brief description
     - Exercise count badge
     - Progress indicator (based on radar chart score)
     - Click area: entire card
**Categories:**
1. Awareness and Monitoring
2. Emotional Regulation
3. Cognitive Restructuring
4. Exposure and Behavioral Change
5. Interpersonal Skills
6. Self-Compassion and Values
**Interactions:**
- Card click: navigate to category page
---
### 7.2 Awareness Category Page
**File:** `src/app/(dashboard)/skills/awareness/page.tsx`
**Route:** `/dashboard/skills/awareness`
**Elements:**
1. **Page Header**
   - Back button (to /dashboard/skills)
   - Title: "Awareness and Monitoring"
   - Description: "Build insight into patterns through observation and logging"
2. **Exercise Cards List**
   - 5 exercise cards (all active)
**Exercise Cards:**
| Exercise | Description | Route |
|----------|-------------|-------|
| Thought Records | Document triggering events, thoughts, and emotions | /thought-records |
| Mood Tracking | Daily mood charting on a 1-10 scale | /mood-tracking |
| Activity Scheduling | Log activities and their impact on mood | /activity-scheduling |
| Worry Time | Designate a specific time to address worries | /worry-time |
| Symptom Diary | Track physical symptoms and their context | /symptom-diary |
**Interactions:**
- Exercise card click: navigate to exercise page
---
### 7.3 Emotional Regulation Category Page
**File:** `src/app/(dashboard)/skills/emotional-regulation/page.tsx`
**Route:** `/dashboard/skills/emotional-regulation`
**Elements:**
1. **Page Header**
   - Back button (to /dashboard/skills)
   - Title: "Emotional Regulation"
   - Description: "Tools for managing intense emotions"
2. **Exercise Cards List**
   - 6 exercise cards (all active)
**Exercise Cards:**
| Exercise | Description | Route |
|----------|-------------|-------|
| Box Breathing | 4-4-4-4 breathing pattern for calm | /box-breathing |
| 5-4-3-2-1 Grounding | Engage all senses to ground yourself | /grounding-54321 |
| TIPP Skills | Temperature, Intense exercise, Paced breathing, Paired relaxation | /tipp-skills |
| Butterfly Hug | Self-soothing through bilateral stimulation | /butterfly-hug |
| Safe Place Visualization | Create and visit a mental safe space | /safe-place |
| Urge Surfing | Observe urges without acting on them | /urge-surfing |
---
### 7.4 Cognitive Restructuring Category Page
**File:** `src/app/(dashboard)/skills/cognitive-restructuring/page.tsx`
**Route:** `/dashboard/skills/cognitive-restructuring`
**Elements:**
1. **Page Header**
   - Back button (to /dashboard/skills)
   - Title: "Cognitive Restructuring"
   - Description: "Challenge unhelpful thinking patterns"
2. **Exercise Cards List**
   - 4 active exercise cards
   - 1 coming soon card
**Exercise Cards:**
| Exercise | Description | Status | Route |
|----------|-------------|--------|-------|
| Cognitive Distortions | Identify thinking errors in your thoughts | Active | /cognitive-distortions |
| Fact-Checking Thoughts | Examine evidence for and against beliefs | Active | /fact-checking |
| Double Standard | Apply friend-level compassion to yourself | Active | /double-standard |
| Cost-Benefit Analysis | Weigh pros and cons of thoughts/behaviors | Active | /cost-benefit |
| Core Belief Work | Challenge deep "I am..." statements | COMING SOON | N/A |
**Coming Soon Card:**
- Greyed out appearance
- "Coming Soon" badge
- Non-clickable
---
### 7.5 Exposure Category Page
**File:** `src/app/(dashboard)/skills/exposure-behavioral/page.tsx`
**Route:** `/dashboard/skills/exposure-behavioral`
**Elements:**
1. **Page Header**
   - Back button (to /dashboard/skills)
   - Title: "Exposure and Behavioral Change"
   - Description: "Action-oriented exercises to overcome fears"
2. **Exercise Cards List**
   - 2 active exercise cards
   - 2 coming soon cards
**Exercise Cards:**
| Exercise | Description | Status | Route |
|----------|-------------|--------|-------|
| Fear Hierarchy | Build a ladder of feared situations | Active | /fear-hierarchy |
| Comfort Zone Challenges | Deliberately face minor discomforts | Active | /comfort-zone |
| Behavioral Activation | Plan small tasks even with low motivation | COMING SOON | N/A |
| Opposite Action | Do the opposite of emotion-driven urges | COMING SOON | N/A |
---
### 7.6 Interpersonal Category Page
**File:** `src/app/(dashboard)/skills/interpersonal/page.tsx`
**Route:** `/dashboard/skills/interpersonal`
**Elements:**
1. **Page Header**
   - Back button (to /dashboard/skills)
   - Title: "Interpersonal Skills"
   - Description: "Improve relationships and boundaries"
2. **Exercise Cards List**
   - 3 active exercise cards
**Exercise Cards:**
| Exercise | Description | Route |
|----------|-------------|-------|
| DEAR MAN Scripting | Write effective communication scripts | /dear-man |
| Relationship Pie Chart | Visualize current vs desired priorities | /relationship-pie |
| Boundary Audits | Assess boundaries with people in your life | /boundary-audits |
---
### 7.7 Self-Compassion Category Page
**File:** `src/app/(dashboard)/skills/self-compassion/page.tsx`
**Route:** `/dashboard/skills/self-compassion`
**Elements:**
1. **Page Header**
   - Back button (to /dashboard/skills)
   - Title: "Self-Compassion and Values"
   - Description: "Build self-worth and direction"
2. **Exercise Cards List**
   - 4 active exercise cards
**Exercise Cards:**
| Exercise | Description | Route |
|----------|-------------|-------|
| Values Sort | Identify your top 5 core values | /values-sort |
| Letter to Inner Child | Write to your younger self | /inner-child-letter |
| Gratitude Journal | Record three daily gratitudes | /gratitude-journal |
| Self-Care Menu | Build a personalized self-care toolkit | /self-care-menu |
---
## 8. Exercise Pages - Awareness
### 8.1 Thought Records Page
**File:** `src/app/(dashboard)/skills/awareness/thought-records/page.tsx`
**Route:** `/dashboard/skills/awareness/thought-records`
**Purpose:** CBT thought logging exercise
**Elements:**
1. **Page Header**
   - Back button (to /dashboard/skills/awareness)
   - Title: "Thought Records"
   - Info button (explains the exercise)
2. **New Entry Form (ThoughtRecordForm component)**
   - Step 1: Triggering Event
     - Label: "What happened?"
     - Textarea input
     - Helper text: "Describe the situation objectively"
   - Step 2: Automatic Thought
     - Label: "What went through your mind?"
     - Textarea input
   - Step 3: Emotion
     - Label: "What emotion did you feel?"
     - Dropdown select (Anxious, Sad, Angry, Fearful, etc.)
     - Intensity slider (1-10)
   - Step 4: Behavior
     - Label: "What did you do?"
     - Textarea input
   - Step 5: Alternative Thought (optional)
     - Label: "Is there another way to see this?"
     - Textarea input
   - Step 6: Outcome (optional)
     - Label: "How do you feel now?"
     - Textarea input
   - Progress indicator (step X of 6)
   - Next/Back buttons
   - Save button (final step)
3. **Past Entries Section**
   - Title: "Past Entries"
   - List of previous thought records
   - Each entry: date, triggering event preview, emotion badge
   - Click to expand full details
   - Delete button (with confirmation)
**Data:**
- Table: thought_records
- Also logs to daily_activity_log on save
**Interactions:**
- Form navigation: step through wizard
- Save: insert to database, show success toast, clear form
- Entry click: expand to show full details
- Delete: confirmation modal, then delete
---
### 8.2 Mood Tracking Page
**File:** `src/app/(dashboard)/skills/awareness/mood-tracking/page.tsx`
**Route:** `/dashboard/skills/awareness/mood-tracking`
**Purpose:** Daily mood logging with visualization
**Elements:**
1. **Page Header**
   - Back button
   - Title: "Mood Tracking"
2. **Quick Mood Entry Section**
   - Large circular slider or emoji selector (1-10)
   - Visual feedback (color changes with mood level)
   - Current selection displayed prominently
3. **Additional Metrics (collapsible)**
   - Energy level slider (1-10)
   - Anxiety level slider (1-10)
4. **Tags Section**
   - Chip/tag selector
   - Predefined tags: Work, Family, Health, Social, Sleep, Exercise, Weather
   - Option to add custom tag
5. **Notes Field**
   - Textarea: "Any additional notes?"
6. **Save Button**
   - Primary button: "Log Mood"
7. **Mood History Chart (MoodHistoryChart component)**
   - Line chart (Recharts)
   - X-axis: dates
   - Y-axis: mood score (1-10)
   - Toggle: 7 days, 30 days, 90 days
   - Hover to see details
8. **Recent Entries List**
   - Below chart
   - Last 5 entries with mood score, tags, date
**Data:**
- Table: mood_entries
**Interactions:**
- Slider change: update mood value
- Tag click: toggle selection
- Save: insert entry, update chart, clear form
- Chart hover: show tooltip with details
---
### 8.3 Activity Scheduling Page
**File:** `src/app/(dashboard)/skills/awareness/activity-scheduling/page.tsx`
**Route:** `/dashboard/skills/awareness/activity-scheduling`
**Purpose:** Log daily activities and their mood impact
**Elements:**
1. **Page Header**
   - Back button
   - Title: "Activity Scheduling"
   - Date selector (defaults to today)
2. **Add Activity Form**
   - Activity name input (text)
   - Activity type selector:
     - Mastery (skill-building, accomplishments)
     - Pleasure (enjoyable activities)
     - Necessary (required tasks)
   - Start time picker
   - End time picker (optional)
   - Mood before slider (1-10)
   - Mood after slider (1-10)
   - Notes textarea (optional)
   - Save button
3. **Today's Timeline**
   - Vertical timeline view
   - Activities displayed chronologically
   - Color-coded by type (Mastery=blue, Pleasure=green, Necessary=gray)
   - Each activity shows:
     - Time range
     - Activity name
     - Mood change indicator (arrow up/down/neutral)
4. **Insights Panel**
   - "Activities that improve your mood:"
   - List of activity types ranked by average mood improvement
**Data:**
- Table: activity_entries
**Interactions:**
- Add activity: insert to database, add to timeline
- Activity click: expand to show full details, edit option
- Date change: load activities for selected date
---
### 8.4 Worry Time Page
**File:** `src/app/(dashboard)/skills/awareness/worry-time/page.tsx`
**Route:** `/dashboard/skills/awareness/worry-time`
**Purpose:** Structured worry management
**Elements:**
1. **Page Header**
   - Back button
   - Title: "Worry Time"
2. **Setup Section (if no time set)**
   - Title: "Set Your Worry Time"
   - Description: "Choose a 15-minute window each day to address your worries"
   - Time picker
   - Save button
3. **Worry Collector Section**
   - Title: "Worry Parking Lot"
   - Description: "When worries arise during the day, add them here"
   - Input field: "Add a worry..."
   - Add button
   - List of parked worries (with delete option)
4. **Active Session Section (during worry time)**
   - Title: "Worry Time Session"
   - Timer: 15:00 countdown
   - List of parked worries with checkboxes
   - "Mark as addressed" action
   - Notes textarea for resolutions
   - End session button
5. **Session History**
   - Past worry time sessions
   - Date, worries addressed count, completion status
**Data:**
- Table: worry_sessions
**States:**
- Setup mode (no time configured)
- Collection mode (normal state)
- Active session mode (during worry time)
**Interactions:**
- Add worry: append to list
- Start session: begin timer, show worries
- Check worry: mark as addressed
- End session: save to database
---
### 8.5 Symptom Diary Page
**File:** `src/app/(dashboard)/skills/awareness/symptom-diary/page.tsx`
**Route:** `/dashboard/skills/awareness/symptom-diary`
**Purpose:** Track physical symptoms and patterns
**Elements:**
1. **Page Header**
   - Back button
   - Title: "Symptom Diary"
   - Quick log FAB (floating action button)
2. **Quick Log Form**
   - Symptom type dropdown:
     - Panic Attack, Headache, Chest Tightness, Nausea, Dizziness,
     - Insomnia, Fatigue, Muscle Tension, Trembling, Sweating,
     - Shortness of Breath, Racing Heart, Other
   - Severity slider (1-10)
   - Duration input (minutes)
   - Triggers multi-select (Work, Conflict, Crowds, etc.)
   - Physical sensations checkboxes
   - Context textarea
   - Save button
3. **Symptom History**
   - Filter by symptom type
   - List of past entries
   - Each entry: symptom icon, severity badge, date/time, trigger tags
4. **Analytics Panel**
   - Most common symptom
   - Average severity
   - Common triggers chart
**Data:**
- Table: symptom_entries
**Interactions:**
- Quick log: open form modal or inline form
- Save: insert entry, update history
- Filter: show only selected symptom type
---
## 9. Exercise Pages - Emotional Regulation
### 9.1 Box Breathing Page
**File:** `src/app/(dashboard)/skills/emotional-regulation/box-breathing/page.tsx`
**Route:** `/dashboard/skills/emotional-regulation/box-breathing`
**Purpose:** Guided 4-4-4-4 breathing exercise
**Elements:**
1. **Page Header**
   - Back button
   - Title: "Box Breathing"
   - Audio toggle button
2. **Pre-Exercise Screen**
   - Brief instructions
   - Mood before slider (1-10)
   - Cycle count selector (4, 6, 8 cycles)
   - Start button
3. **Active Exercise Screen (BreathingVisualizer component)**
   - Animated square that expands/contracts
   - Phase text: "Inhale" / "Hold" / "Exhale" / "Hold"
   - Phase timer: 4, 3, 2, 1
   - Cycle counter: "Cycle 2 of 4"
   - Pause button
   - End early button
4. **Completion Screen**
   - Congratulations message
   - Mood after slider (1-10)
   - Mood change indicator
   - Notes textarea (optional)
   - Save button
**Audio Cues:**
- Inhale: ascending tone
- Hold: sustained tone
- Exhale: descending tone
- Complete: completion chime
**Animation:**
- Framer Motion
- Square grows during inhale
- Stays during holds
- Shrinks during exhale
**Data:**
- Table: exercise_sessions (exercise_type: 'box_breathing')
**Interactions:**
- Start: begin animation and timer
- Pause: stop animation, option to resume or end
- Complete: show completion screen
- Save: record session with mood data
---
### 9.2 5-4-3-2-1 Grounding Page
**File:** `src/app/(dashboard)/skills/emotional-regulation/grounding-54321/page.tsx`
**Route:** `/dashboard/skills/emotional-regulation/grounding-54321`
**Purpose:** Sensory grounding exercise
**Elements:**
1. **Page Header**
   - Back button
   - Title: "5-4-3-2-1 Grounding"
2. **Introduction Screen**
   - Brief explanation
   - Start button
3. **Step-by-Step Wizard (GroundingWizard component)**
   **Step 1: See (5 items)**
   - Title: "Name 5 things you can SEE"
   - 5 text input fields with eye icon
   - "Just observe mentally" checkbox (skips typing)
   - Next button
   **Step 2: Feel (4 items)**
   - Title: "Name 4 things you can FEEL"
   - 4 text input fields with hand icon
   - Next button
   **Step 3: Hear (3 items)**
   - Title: "Name 3 things you can HEAR"
   - 3 text input fields with ear icon
   - Next button
   **Step 4: Smell (2 items)**
   - Title: "Name 2 things you can SMELL"
   - 2 text input fields with nose icon
   - Next button
   **Step 5: Taste (1 item)**
   - Title: "Name 1 thing you can TASTE"
   - 1 text input field with tongue icon
   - Finish button
4. **Progress Bar**
   - Visual indicator of current step (1-5)
5. **Completion Screen**
   - Calming animation
   - "Exercise complete" message
   - Mood rating (optional)
   - Save and close button
**Audio:**
- Step completion sound
- Exercise completion sound
**Data:**
- Table: exercise_sessions (exercise_type: '54321_grounding')
- Metadata stores responses if typed
---
### 9.3 TIPP Skills Page
**File:** `src/app/(dashboard)/skills/emotional-regulation/tipp-skills/page.tsx`
**Route:** `/dashboard/skills/emotional-regulation/tipp-skills`
**Purpose:** Four distress tolerance techniques
**Elements:**
1. **Page Header**
   - Back button
   - Title: "TIPP Skills"
   - Description: "Quickly change your body chemistry to reduce distress"
2. **Four Panel Grid (TIPPGuide component)**
   **T - Temperature Panel**
   - Icon: snowflake
   - Title: "Temperature"
   - Description: "Cold water on face triggers dive reflex, slowing heart rate"
   - Instructions when expanded:
     - Hold ice cubes
     - Splash cold water on face
     - Take a cold shower
   - Timer button: 30-60 second countdown
   - "I did this" button
   **I - Intense Exercise Panel**
   - Icon: running figure
   - Title: "Intense Exercise"
   - Description: "Burn off stress hormones with vigorous movement"
   - Suggestions when expanded:
     - Jumping jacks
     - Running in place
     - Push-ups
     - Fast walking
   - Timer button: 5-10 minute options
   - "I did this" button
   **P - Paced Breathing Panel**
   - Icon: wind
   - Title: "Paced Breathing"
   - Description: "Slow breathing activates parasympathetic system"
   - "Go to Box Breathing" button (navigates to /box-breathing)
   **P - Paired Muscle Relaxation Panel**
   - Icon: body
   - Title: "Paired Muscle Relaxation"
   - Description: "Tense and release muscle groups"
   - Guided sequence when expanded:
     - Hands and arms
     - Face
     - Shoulders
     - Chest
     - Legs
   - Start guided session button
3. **Session Log**
   - Which techniques used
   - Duration
   - Save button
**Data:**
- Table: exercise_sessions (exercise_type: 'tipp')
- Metadata: which techniques used
---
### 9.4 Butterfly Hug Page
**File:** `src/app/(dashboard)/skills/emotional-regulation/butterfly-hug/page.tsx`
**Route:** `/dashboard/skills/emotional-regulation/butterfly-hug`
**Purpose:** Bilateral stimulation for self-soothing
**Elements:**
1. **Page Header**
   - Back button
   - Title: "Butterfly Hug"
   - Audio toggle
2. **Instruction Section**
   - Illustration showing arm position
   - Text instructions:
     - Cross arms over chest
     - Place hands on upper arms/shoulders
     - Alternate tapping left and right
     - Focus on breathing
3. **Session Controls**
   - Duration selector: 1, 3, or 5 minutes
   - Start button
4. **Active Session (ButterflyHugGuide component)**
   - Visual rhythm indicator (alternating left/right highlight)
   - Timer countdown
   - Pause button
   - End button
5. **Completion Screen**
   - Session complete message
   - How do you feel? (emoji selector or slider)
   - Notes (optional)
   - Save button
**Audio:**
- Soft alternating tones for rhythm (left/right)
**Data:**
- Table: exercise_sessions (exercise_type: 'butterfly_hug')
---
### 9.5 Safe Place Visualization Page
**File:** `src/app/(dashboard)/skills/emotional-regulation/safe-place/page.tsx`
**Route:** `/dashboard/skills/emotional-regulation/safe-place`
**Purpose:** Create and visit a mental safe space
**Elements:**
1. **Page Header**
   - Back button
   - Title: "Safe Place Visualization"
2. **Builder Mode (first time or edit)**
   - Title: "Create Your Safe Place"
   - Prompts:
     - "Describe your safe place" (textarea)
     - "What do you see there?" (textarea)
     - "What do you hear?" (textarea)
     - "What do you smell?" (textarea)
     - "What can you feel/touch?" (textarea)
     - "What emotions do you feel there?" (textarea)
   - Save button
3. **Guided Session Mode (SafePlaceBuilder component)**
   - Title: "Visit Your Safe Place"
   - Duration selector: 3, 5, or 10 minutes
   - Start button
   - During session:
     - Calming background (optional gradient animation)
     - Displays saved descriptions one at a time
     - Slow transitions between prompts
     - Timer
     - End button
4. **Completion Screen**
   - Session complete
   - Mood check-in
   - Save button
**Data:**
- Table: exercise_sessions (exercise_type: 'safe_place')
- Metadata: stores safe place description
---
### 9.6 Urge Surfing Page
**File:** `src/app/(dashboard)/skills/emotional-regulation/urge-surfing/page.tsx`
**Route:** `/dashboard/skills/emotional-regulation/urge-surfing`
**Purpose:** Observe urges without acting
**Elements:**
1. **Page Header**
   - Back button
   - Title: "Urge Surfing"
2. **Introduction**
   - Explanation of urge surfing concept
   - "Urges rise and fall like waves"
   - Start button
3. **Active Session (UrgeWaveVisualizer component)**
   - Animated wave visualization (Framer Motion)
   - Wave rises and falls naturally
   - Optional: intensity tracker slider (user can adjust)
   - Guidance text that cycles:
     - "Notice the urge..."
     - "Observe without judgment..."
     - "The urge will pass..."
     - "You are riding the wave..."
   - Timer (no fixed duration, user-controlled)
   - "Urge has passed" button
   - End session button
4. **Completion Screen**
   - Congratulations
   - Reflection textarea: "What did you notice?"
   - Mood check-in
   - Save button
**Data:**
- Table: exercise_sessions (exercise_type: 'urge_surfing')
---
## 10. Exercise Pages - Cognitive Restructuring
### 10.1 Cognitive Distortions Page
**File:** `src/app/(dashboard)/skills/cognitive-restructuring/cognitive-distortions/page.tsx`
**Route:** `/dashboard/skills/cognitive-restructuring/cognitive-distortions`
**Purpose:** Identify thinking errors
**Elements:**
1. **Page Header**
   - Back button
   - Title: "Identify Cognitive Distortions"
2. **Thought Input Section**
   - Label: "Write down a negative or troubling thought"
   - Textarea
   - Next button
3. **Distortion Selection (DistortionIdentifier component)**
   - Title: "Which distortions might apply?"
   - Grid of distortion cards (12 total):
     - All-or-Nothing Thinking
     - Overgeneralization
     - Mental Filter
     - Disqualifying the Positive
     - Mind Reading
     - Fortune Telling
     - Magnification/Minimization
     - Emotional Reasoning
     - Should Statements
     - Labeling
     - Personalization
     - Catastrophizing
   - Each card:
     - Name
     - Brief description
     - Example (on hover/expand)
     - Checkbox to select
   - Learn more expandable for each
4. **Reframe Section**
   - Title: "Now that you've identified the distortion(s)..."
   - Label: "What's a more balanced way to think about this?"
   - Textarea
   - Save button
5. **Past Entries**
   - List of previous distortion identifications
**Data:**
- Table: cognitive_entries (entry_type: 'distortion_identification')
---
### 10.2 Fact-Checking Thoughts Page
**File:** `src/app/(dashboard)/skills/cognitive-restructuring/fact-checking/page.tsx`
**Route:** `/dashboard/skills/cognitive-restructuring/fact-checking`
**Purpose:** Examine evidence for beliefs
**Elements:**
1. **Page Header**
   - Back button
   - Title: "Fact-Checking Thoughts"
2. **Thought Input**
   - Label: "What negative belief do you want to examine?"
   - Textarea
   - Belief strength slider (0-100%): "How much do you believe this?"
3. **Evidence Table (EvidenceTable component)**
   - Two columns side by side:
   
   **Left Column: Evidence FOR**
   - Title: "Evidence supporting this thought"
   - Add evidence button
   - List of evidence items (editable, deletable)
   
   **Right Column: Evidence AGAINST**
   - Title: "Evidence against this thought"
   - Add evidence button
   - List of evidence items (editable, deletable)
4. **Balanced Thought Section**
   - Label: "Based on the evidence, what's a more balanced thought?"
   - Textarea
5. **Re-evaluation**
   - Label: "How much do you believe the original thought now?"
   - Slider (0-100%)
   - Visual comparison: Before vs After
6. **Save Button**
7. **Past Entries**
**Data:**
- Table: cognitive_entries (entry_type: 'fact_checking')
---
### 10.3 Double Standard Page
**File:** `src/app/(dashboard)/skills/cognitive-restructuring/double-standard/page.tsx`
**Route:** `/dashboard/skills/cognitive-restructuring/double-standard`
**Purpose:** Apply friend-level compassion to self
**Elements:**
1. **Page Header**
   - Back button
   - Title: "Double Standard Technique"
2. **Situation Input**
   - Label: "Describe your situation or negative self-talk"
   - Textarea
3. **Perspective Shift (FriendPerspective component)**
   - Prompt card with friend icon:
     - "Imagine your best friend came to you with this exact situation."
     - "What would you tell them?"
   - Textarea for friend advice
4. **Self-Application**
   - Prompt: "Can you apply this same compassion to yourself?"
   - Label: "How might you use this advice for your own situation?"
   - Textarea
5. **Reflection**
   - Label: "What did you learn from this exercise?"
   - Textarea (optional)
6. **Save Button**
7. **Past Entries**
**Data:**
- Table: cognitive_entries (entry_type: 'double_standard')
---
### 10.4 Cost-Benefit Analysis Page
**File:** `src/app/(dashboard)/skills/cognitive-restructuring/cost-benefit/page.tsx`
**Route:** `/dashboard/skills/cognitive-restructuring/cost-benefit`
**Purpose:** Weigh pros and cons
**Elements:**
1. **Page Header**
   - Back button
   - Title: "Cost-Benefit Analysis"
2. **Topic Input**
   - Label: "What behavior, thought, or decision are you analyzing?"
   - Textarea
3. **Analysis Grid (ProsConsTable component)**
   - 2x2 grid:
   
   |          | Short-Term | Long-Term |
   |----------|------------|-----------|
   | **Pros** | List...    | List...   |
   | **Cons** | List...    | List...   |
   
   - Add item button in each quadrant
   - Each item editable and deletable
   - Optional: importance rating (1-5) per item
4. **Summary Section**
   - Auto-calculated (if importance rated):
     - Total pros weight
     - Total cons weight
   - Label: "Based on this analysis, what's your conclusion?"
   - Textarea
5. **Save Button**
6. **Past Entries**
**Data:**
- Table: cognitive_entries (entry_type: 'cost_benefit')
---
## 11. Exercise Pages - Exposure
### 11.1 Fear Hierarchy Page
**File:** `src/app/(dashboard)/skills/exposure-behavioral/fear-hierarchy/page.tsx`
**Route:** `/dashboard/skills/exposure-behavioral/fear-hierarchy`
**Purpose:** Build and work through fear ladders
**Elements:**
1. **Page Header**
   - Back button
   - Title: "Fear Hierarchy"
   - New Ladder button
2. **Ladder List (if multiple)**
   - Cards for each ladder
   - Title, progress indicator, last updated
   - Click to open
3. **Create Ladder Modal**
   - Title input: "What fear are you working on?"
   - Description textarea (optional)
   - Create button
4. **Ladder View (FearLadder component)**
   - Ladder title at top
   - Visual ladder (vertical list, bottom to top)
   - Each rung:
     - Situation description
     - Fear level badge (0-100)
     - Status indicator (not attempted, attempted, conquered)
     - Expand to see details
   - Add rung button
   - Drag to reorder (dnd-kit)
5. **Add/Edit Rung Modal**
   - Situation description textarea
   - Fear level slider (0-100)
   - Position auto-sorted by fear level
   - Save button
6. **Attempt Rung Modal**
   - Situation displayed
   - "I attempted this!" button
   - Actual fear level slider (0-100)
   - Notes textarea
   - Save button
7. **Progress Summary**
   - X of Y rungs attempted
   - Progress bar
**Data:**
- Tables: fear_ladders, fear_ladder_items
**Interactions:**
- Create ladder: insert to fear_ladders
- Add rung: insert to fear_ladder_items
- Reorder: update position values
- Attempt: update attempted, actual_fear_level, notes
---
### 11.2 Comfort Zone Challenges Page
**File:** `src/app/(dashboard)/skills/exposure-behavioral/comfort-zone/page.tsx`
**Route:** `/dashboard/skills/exposure-behavioral/comfort-zone`
**Purpose:** Face minor discomforts
**Elements:**
1. **Page Header**
   - Back button
   - Title: "Comfort Zone Challenges"
2. **Challenge Suggestions Section**
   - Title: "Try one of these:"
   - Grid of suggestion cards:
     - Ask a stranger for the time
     - Give a stranger a compliment
     - Sit in the front row
     - Send food back at a restaurant
     - Wear something bold
     - Ask for a discount
     - Start a conversation with someone new
     - Make a phone call instead of texting
   - Each card clickable to start
3. **Custom Challenge Section**
   - Title: "Or create your own:"
   - Input field
   - Add button
4. **Active Challenge Card (ChallengeTracker component)**
   - Challenge description
   - Pre-challenge anxiety slider (1-10)
   - "I Did It!" button
   - After completion:
     - Post-challenge anxiety slider (1-10)
     - Reflection textarea
     - Save button
5. **Completed Challenges**
   - List of past challenges
   - Each: description, anxiety before/after, date
   - Streak counter for completed challenges
**Data:**
- Table: comfort_challenges
---
## 12. Exercise Pages - Interpersonal
### 12.1 DEAR MAN Scripting Page
**File:** `src/app/(dashboard)/skills/interpersonal/dear-man/page.tsx`
**Route:** `/dashboard/skills/interpersonal/dear-man`
**Purpose:** Write effective communication scripts
**Elements:**
1. **Page Header**
   - Back button
   - Title: "DEAR MAN Scripting"
2. **Context Section**
   - Title input: "Name this script"
   - Situation context textarea: "What's the situation?"
3. **DEAR MAN Form (DearManBuilder component)**
   - Accordion or step-by-step sections:
   
   **D - Describe**
   - Label: "Describe the facts objectively"
   - Helper: "Stick to observable facts, not judgments"
   - Textarea
   
   **E - Express**
   - Label: "Express how you feel"
   - Helper: "Use 'I feel...' statements"
   - Textarea
   
   **A - Assert**
   - Label: "Assert what you want or need"
   - Helper: "Be clear and specific"
   - Textarea
   
   **R - Reinforce**
   - Label: "Reinforce the positive outcome"
   - Helper: "Explain benefits if they comply"
   - Textarea
   
   **M - Mindful**
   - Label: "Stay mindful"
   - Helper: "Notes on staying focused"
   - Textarea
   
   **A - Appear Confident**
   - Label: "Appear confident"
   - Helper: "Even if you don't feel it"
   - Textarea
   
   **N - Negotiate**
   - Label: "Be willing to negotiate"
   - Helper: "What can you offer?"
   - Textarea
4. **Script Preview**
   - Combined view of all sections
   - Copy to clipboard button
5. **Save Button**
6. **Saved Scripts**
   - List of past scripts
   - Each: title, date, "Mark as used" button
   - After used: record outcome notes
**Data:**
- Table: dear_man_scripts
---
### 12.2 Relationship Pie Chart Page
**File:** `src/app/(dashboard)/skills/interpersonal/relationship-pie/page.tsx`
**Route:** `/dashboard/skills/interpersonal/relationship-pie`
**Purpose:** Visualize life priorities
**Elements:**
1. **Page Header**
   - Back button
   - Title: "Relationship Pie Chart"
2. **Instruction**
   - "How do you spend your time and energy? How would you like to?"
3. **Dual Chart View (PieChartBuilder component)**
   
   **Left: Current Priorities**
   - Pie chart (Recharts)
   - Sliders for each category:
     - Work/Career
     - Family
     - Friends
     - Romantic Relationship
     - Self-Care
     - Hobbies
     - Health/Fitness
     - Spirituality
   - Sliders auto-balance to 100%
   
   **Right: Desired Priorities**
   - Same categories and sliders
   - Same auto-balance
4. **Comparison View**
   - Overlay or side-by-side showing gaps
   - Highlight biggest discrepancies
5. **Reflection Section**
   - Label: "What's one small change you could make?"
   - Textarea
6. **Save Button**
7. **History**
   - Past pie charts to track changes over time
**Data:**
- Table: relationship_pies
- JSON fields: current_priorities, desired_priorities
---
### 12.3 Boundary Audits Page
**File:** `src/app/(dashboard)/skills/interpersonal/boundary-audits/page.tsx`
**Route:** `/dashboard/skills/interpersonal/boundary-audits`
**Purpose:** Assess relationship boundaries
**Elements:**
1. **Page Header**
   - Back button
   - Title: "Boundary Audits"
   - Add Person button
2. **People Matrix (BoundaryMatrix component)**
   - Table/grid view:
     - Rows: people
     - Columns: name, relationship, status, actions
   - Color coded by status:
     - Green: appropriate
     - Yellow: too loose
     - Red: too rigid
3. **Add/Edit Person Modal**
   - Name input
   - Relationship type dropdown:
     - Family, Friend, Coworker, Romantic Partner, Acquaintance, Other
   - Boundary status selector:
     - Too Loose, Appropriate, Too Rigid
   - Specific boundaries checklist:
     - Time boundaries
     - Emotional boundaries
     - Physical boundaries
     - Material/financial boundaries
     - Digital boundaries
   - Notes for each boundary type
   - Action items textarea
   - Save button
4. **Person Detail View**
   - Full details for selected person
   - Edit button
   - Delete button (with confirmation)
5. **Summary Stats**
   - Count by status
   - Reminder to review periodically
**Data:**
- Table: boundary_audits
---
## 13. Exercise Pages - Self-Compassion
### 13.1 Values Sort Page
**File:** `src/app/(dashboard)/skills/self-compassion/values-sort/page.tsx`
**Route:** `/dashboard/skills/self-compassion/values-sort`
**Purpose:** Identify core values
**Elements:**
1. **Page Header**
   - Back button
   - Title: "Values Sort"
2. **Instructions**
   - "Sort these values into three categories, then rank your top 5"
3. **Phase 1: Initial Sort (ValuesCards component)**
   - Three drop zones (dnd-kit):
     - Very Important
     - Somewhat Important
     - Not Important
   - Value cards (draggable):
     - 50+ values from values list
     - Each card shows value name
   - Progress: X of Y sorted
4. **Phase 2: Narrow Down**
   - Show only "Very Important" values
   - Instruction: "Select your top 10"
   - Checkboxes or drag to "Top 10" zone
5. **Phase 3: Final Ranking**
   - Show top 10
   - Drag to rank 1-5
   - Numbered positions
6. **Results View**
   - Your Top 5 Values displayed
   - Option to add notes for each
   - Reflection prompt: "How do these guide your decisions?"
7. **Save Button**
8. **Saved Values**
   - View/edit current top 5
**Data:**
- Table: user_values
---
### 13.2 Inner Child Letter Page
**File:** `src/app/(dashboard)/skills/self-compassion/inner-child-letter/page.tsx`
**Route:** `/dashboard/skills/self-compassion/inner-child-letter`
**Purpose:** Write to younger self
**Elements:**
1. **Page Header**
   - Back button
   - Title: "Letter to Your Inner Child"
2. **Age Selector**
   - Label: "I'm writing to my ___-year-old self"
   - Number input or slider
3. **Writing Prompts (collapsible)**
   - "What do you wish someone had told you at that age?"
   - "What did you need to hear?"
   - "What were you proud of back then?"
   - "What do you want to forgive yourself for?"
   - "What would you like your younger self to know about the future?"
4. **Letter Editor (LetterEditor component)**
   - Rich text area (or plain textarea)
   - Placeholder: "Dear [age]-year-old me..."
   - Character count (optional)
5. **Emotions Felt**
   - Label: "What emotions came up while writing?"
   - Tag selector: Sad, Compassionate, Angry, Healing, Hopeful, etc.
6. **Save Button**
   - Note: "This letter is private and only visible to you"
7. **Past Letters**
   - List of previous letters
   - Each: target age, date, preview
   - Click to read full letter
**Data:**
- Table: inner_child_letters
---
### 13.3 Gratitude Journal Page
**File:** `src/app/(dashboard)/skills/self-compassion/gratitude-journal/page.tsx`
**Route:** `/dashboard/skills/self-compassion/gratitude-journal`
**Purpose:** Daily gratitude practice
**Elements:**
1. **Page Header**
   - Back button
   - Title: "Gratitude Journal"
   - Streak display (gratitude-specific)
2. **Today's Entry Section (GratitudeEntry component)**
   - Title: "What are you grateful for today?"
   - Three input fields:
     - "1. ___________"
     - "2. ___________"
     - "3. ___________"
   - Optional "Why?" expandable for each
   - Additional notes textarea
   - Save button
   - If already saved today: show saved entry with edit option
3. **Gratitude Calendar**
   - Month view
   - Days with entries highlighted
   - Click day to view/edit entry
4. **Past Entries List**
   - Scrollable list
   - Each: date, three gratitudes preview
   - Click to expand
5. **Stats**
   - Total entries
   - Current streak
   - Longest streak
**Data:**
- Table: gratitude_entries
- Unique constraint: one entry per user per day
---
### 13.4 Self-Care Menu Page
**File:** `src/app/(dashboard)/skills/self-compassion/self-care-menu/page.tsx`
**Route:** `/dashboard/skills/self-compassion/self-care-menu`
**Purpose:** Build self-care toolkit
**Elements:**
1. **Page Header**
   - Back button
   - Title: "Self-Care Menu"
2. **Menu Explanation**
   - "Build your personal menu of self-care activities"
3. **Three Course Sections (SelfCareBuilder component)**
   **Appetizers (5 minutes)**
   - Icon: small plate
   - Description: "Quick pick-me-ups"
   - List of items (add/remove)
   - Examples: Deep breaths, stretch, look outside, drink water
   - Add item input + button
   
   **Entrees (1 hour)**
   - Icon: main plate
   - Description: "Substantial self-care"
   - List of items
   - Examples: Bath, walk, call a friend, read
   - Add item input + button
   
   **Desserts (treats)**
   - Icon: dessert
   - Description: "Special indulgences"
   - List of items
   - Examples: Massage, movie night, favorite meal
   - Add item input + button
4. **Random Picker**
   - "I need self-care!" button
   - Time available selector: 5 min, 1 hour, treat
   - Shows random suggestion from appropriate category
5. **Save Button**
**Data:**
- Table: self_care_menus
- One record per user (upsert)
---
## 14. Navigation Map
### Primary Navigation Flow
Landing (/) 
    │
    ├── Login (/login) ──────────────────┐
    │                                    │
    └── Signup (/signup) ────────────────┤
                                         │
                                         ▼
                              Dashboard (/dashboard)
                                         │
                    ┌────────────────────┼────────────────────┐
                    │                    │                    │
                    ▼                    ▼                    ▼
            Skills Overview         AI Chat             History
           (/dashboard/skills)  (/dashboard/chat)  (/dashboard/history)
                    │
        ┌───────────┼───────────┬───────────┬───────────┬───────────┐
        ▼           ▼           ▼           ▼           ▼           ▼
    Awareness   Emotional   Cognitive   Exposure   Interpersonal  Self-
                Regulation  Restructure                          Compassion
        │           │           │           │           │           │
        ▼           ▼           ▼           ▼           ▼           ▼
    5 exercises 6 exercises 4+1 soon 2+2 soon 3 exercises 4 exercises
### Back Navigation
All exercise pages have back buttons that navigate to their parent category page.
All category pages have back buttons that navigate to /dashboard/skills.
### Settings Access
Settings (/dashboard/settings) accessible from:
- User avatar dropdown in header
- Sidebar link (if expanded)
- Mobile navigation
---
## 15. Component Reference
### Shared UI Components
| Component | Location | Props |
|-----------|----------|-------|
| Button | src/components/ui/button.tsx | variant, size, disabled, loading, onClick |
| Card | src/components/ui/card.tsx | children, className |
| Input | src/components/ui/input.tsx | type, placeholder, value, onChange, error |
| Textarea | src/components/ui/textarea.tsx | placeholder, value, onChange, rows |
| Slider | src/components/ui/slider.tsx | min, max, value, onChange, label |
| Modal | src/components/ui/modal.tsx | isOpen, onClose, title, children |
| Toast | src/components/ui/toast.tsx | message, type, duration |
| Badge | src/components/ui/badge.tsx | variant, children |
| Progress | src/components/ui/progress.tsx | value, max, label |
| Skeleton | src/components/ui/skeleton.tsx | width, height |
| Select | src/components/ui/select.tsx | options, value, onChange, placeholder |
| Checkbox | src/components/ui/checkbox.tsx | checked, onChange, label |
| RadioGroup | src/components/ui/radio-group.tsx | options, value, onChange |
| Tabs | src/components/ui/tabs.tsx | tabs, activeTab, onChange |
| Accordion | src/components/ui/accordion.tsx | items, allowMultiple |
| Alert | src/components/ui/alert.tsx | type, title, message |
 Layout Components
| Component | Location | Description |
|-----------|----------|-------------|
| Header | src/components/layout/header.tsx | Top navigation bar with logo, nav links, user menu |
| Sidebar | src/components/layout/sidebar.tsx | Left sidebar with navigation (desktop) |
| MobileNav | src/components/layout/mobile-nav.tsx | Bottom tab bar (mobile) |
| Footer | src/components/layout/footer.tsx | Simple footer with copyright |
 Dashboard Components
| Component | Location | Description |
|-----------|----------|-------------|
| RadarChart | src/components/dashboard/radar-chart.tsx | 6-axis skill visualization using Recharts |
| StreakDisplay | src/components/dashboard/streak-display.tsx | Flame icon with streak count |
| QuickActions | src/components/dashboard/quick-actions.tsx | Grid of shortcut cards |
| DailySummary | src/components/dashboard/daily-summary.tsx | Recent activity list |
 Chat Components
| Component | Location | Description |
|-----------|----------|-------------|
| ChatContainer | src/components/chat/chat-container.tsx | Main chat wrapper with scroll |
| MessageBubble | src/components/chat/message-bubble.tsx | Individual message display |
| ChatInput | src/components/chat/chat-input.tsx | Textarea with send button |
| DataConsentModal | src/components/chat/data-consent-modal.tsx | Opt-in modal for data sharing |
| TypingIndicator | src/components/chat/typing-indicator.tsx | Animated dots while AI responds |
 Skill Components
| Component | Location | Description |
|-----------|----------|-------------|
| SkillCategoryCard | src/components/skills/skill-category-card.tsx | Card for each of 6 categories |
| ExerciseCard | src/components/skills/exercise-card.tsx | Card for individual exercise |
| ComingSoonCard | src/components/skills/coming-soon-card.tsx | Greyed-out placeholder card |
| ProgressIndicator | src/components/skills/progress-indicator.tsx | Visual progress bar |
 Exercise Components - Awareness
| Component | Location | Description |
|-----------|----------|-------------|
| ThoughtRecordForm | src/components/exercises/awareness/thought-record-form.tsx | Multi-step CBT form |
| MoodSlider | src/components/exercises/awareness/mood-slider.tsx | Circular/linear mood input |
| MoodHistoryChart | src/components/exercises/awareness/mood-history-chart.tsx | Line chart of mood over time |
| ActivityLogForm | src/components/exercises/awareness/activity-log-form.tsx | Activity entry form |
| WorryTimer | src/components/exercises/awareness/worry-timer.tsx | Countdown timer for worry sessions |
| SymptomLogger | src/components/exercises/awareness/symptom-logger.tsx | Quick symptom entry form |
 Exercise Components - Emotional Regulation
| Component | Location | Description |
|-----------|----------|-------------|
| BreathingVisualizer | src/components/exercises/emotional-regulation/breathing-visualizer.tsx | Animated breathing guide |
| GroundingWizard | src/components/exercises/emotional-regulation/grounding-wizard.tsx | 5-step sensory wizard |
| TIPPGuide | src/components/exercises/emotional-regulation/tipp-guide.tsx | Four-panel TIPP instructions |
| ButterflyHugGuide | src/components/exercises/emotional-regulation/butterfly-hug-guide.tsx | Bilateral tapping guide |
| SafePlaceBuilder | src/components/exercises/emotional-regulation/safe-place-builder.tsx | Visualization builder |
| UrgeWaveVisualizer | src/components/exercises/emotional-regulation/urge-wave-visualizer.tsx | Animated wave display |
 Exercise Components - Cognitive
| Component | Location | Description |
|-----------|----------|-------------|
| DistortionIdentifier | src/components/exercises/cognitive/distortion-identifier.tsx | Distortion card grid |
| EvidenceTable | src/components/exercises/cognitive/evidence-table.tsx | Two-column evidence list |
| FriendPerspective | src/components/exercises/cognitive/friend-perspective.tsx | Double standard prompt |
| ProsConsTable | src/components/exercises/cognitive/pros-cons-table.tsx | 2x2 cost-benefit grid |
 Exercise Components - Exposure
| Component | Location | Description |
|-----------|----------|-------------|
| FearLadder | src/components/exercises/exposure/fear-ladder.tsx | Visual fear hierarchy |
| ChallengeTracker | src/components/exercises/exposure/challenge-tracker.tsx | Comfort zone challenge card |
 Exercise Components - Interpersonal
| Component | Location | Description |
|-----------|----------|-------------|
| DearManBuilder | src/components/exercises/interpersonal/dear-man-builder.tsx | 7-section script builder |
| PieChartBuilder | src/components/exercises/interpersonal/pie-chart-builder.tsx | Dual pie chart with sliders |
| BoundaryMatrix | src/components/exercises/interpersonal/boundary-matrix.tsx | People/boundary grid |
 Exercise Components - Self-Compassion
| Component | Location | Description |
|-----------|----------|-------------|
| ValuesCards | src/components/exercises/self-compassion/values-cards.tsx | Draggable value cards |
| LetterEditor | src/components/exercises/self-compassion/letter-editor.tsx | Text editor for letters |
| GratitudeEntry | src/components/exercises/self-compassion/gratitude-entry.tsx | Three-item gratitude form |
| SelfCareBuilder | src/components/exercises/self-compassion/self-care-builder.tsx | Three-course menu builder |
 Shared Components
| Component | Location | Description |
|-----------|----------|-------------|
| DatePicker | src/components/shared/date-picker.tsx | Date selection input |
| EntryList | src/components/shared/entry-list.tsx | Generic list of past entries |
| ConfirmDialog | src/components/shared/confirm-dialog.tsx | Confirmation modal |
| EmptyState | src/components/shared/empty-state.tsx | Empty content placeholder |
| PageHeader | src/components/shared/page-header.tsx | Consistent page title with back button |
---
 Appendix A: Page States
 Loading States
Every page that fetches data should display:
- Skeleton loaders for content areas
- Disabled interaction elements
- No layout shift when data loads
 Error States
Every page should handle:
- Network errors: "Unable to load. Please try again."
- Auth errors: Redirect to login
- Not found: 404 message with navigation home
 Empty States
Data-dependent sections should show:
- Friendly message explaining the empty state
- Call-to-action to create first entry
- Relevant illustration or icon
---
 Appendix B: Responsive Breakpoints
| Breakpoint | Width | Layout Changes |
|------------|-------|----------------|
| Mobile | < 640px | Single column, bottom nav, full-width forms |
| Tablet | 640px - 1024px | Two columns where appropriate, sidebar hidden |
| Desktop | > 1024px | Full layout, sidebar visible, multi-column grids |
 Mobile-Specific Adaptations
- Bottom tab navigation instead of sidebar
- Full-width cards and forms
- Larger touch targets (min 44px)
- Collapsible sections to reduce scrolling
- Floating action buttons for quick actions
---
 Appendix C: Animation Guidelines
 Framer Motion Usage
| Element | Animation Type | Duration |
|---------|----------------|----------|
| Page transitions | Fade + slide | 200ms |
| Modal open/close | Scale + fade | 150ms |
| Card hover | Scale (1.02) | 100ms |
| Breathing visualizer | Scale (continuous) | 4000ms per phase |
| Wave visualizer | Path animation | Continuous |
| Toast appear | Slide from top | 200ms |
| Skeleton pulse | Opacity | 1500ms loop |
 Reduced Motion
Respect `prefers-reduced-motion` media query:
- Replace animations with instant transitions
- Disable continuous animations
- Keep essential feedback animations (brief)
---
 Appendix D: Accessibility Requirements
 ARIA Labels
- All interactive elements must have accessible names
- Form inputs must have associated labels
- Icons used as buttons must have aria-label
- Modals must trap focus and have aria-modal="true"
 Keyboard Navigation
- All interactive elements focusable with Tab
- Enter/Space to activate buttons
- Escape to close modals
- Arrow keys for sliders and radio groups
 Color Contrast
- Text: minimum 4.5:1 contrast ratio
- Large text: minimum 3:1 contrast ratio
- Interactive elements: visible focus indicators
 Screen Reader Support
- Semantic HTML elements (nav, main, article, etc.)
- Heading hierarchy (h1 > h2 > h3)
- Live regions for dynamic content (aria-live)
- Status messages for form submissions