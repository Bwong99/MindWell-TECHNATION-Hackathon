# Google OAuth Setup Guide for MindWell

## Current Status
✅ Supabase authentication infrastructure is set up
✅ Email/password authentication is implemented
✅ Google OAuth UI components are ready
❌ Google OAuth provider needs to be configured in Supabase dashboard

## Steps to Complete Google OAuth Setup

### 1. Configure Google OAuth App

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select existing one
3. Go to "APIs & Services" > "Credentials"
4. Click "Create Credentials" > "OAuth client ID"
5. Select "Web application"
6. Add authorized redirect URIs:
   - `http://localhost:3000/auth/callback` (for development)
   - `https://your-production-domain.com/auth/callback` (for production)
7. Copy the Client ID and Client Secret

### 2. Configure Supabase

1. Go to your [Supabase Dashboard](https://rytbnxzwojiralofyclf.supabase.co)
2. Navigate to "Authentication" > "Providers"
3. Find Google in the list and click to configure
4. Enable the Google provider
5. Enter the Client ID and Client Secret from Google
6. Save the configuration

### 3. Update Environment Variables (if needed)

The following should already be in your `.env` file:
```env
NEXT_PUBLIC_SUPABASE_URL=https://rytbnxzwojiralofyclf.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

## Current Implementation

### Authentication Features
- ✅ Email/password signup and login
- ✅ Google OAuth UI (ready once provider is configured)
- ✅ Automatic profile creation on signup
- ✅ Protected routes middleware
- ✅ Auth callback handling

### Files Modified/Created
- `lib/supabase/server.ts` - Server-side client
- `lib/supabase/middleware.ts` - Auth middleware helper
- `middleware.ts` - Main middleware
- `app/(auth)/login/page.tsx` - Login with Supabase auth
- `app/(auth)/signup/page.tsx` - Signup with Supabase auth
- `app/auth/callback/route.ts` - OAuth callback handler

### Database Schema
All tables are properly set up with RLS policies and the trigger for automatic profile creation is working.

## Testing

Once Google OAuth is configured in the Supabase dashboard, the following will work:
1. Click "Continue with Google" on login/signup pages
2. Complete Google OAuth flow
3. User will be redirected back to the app
4. Profile will be automatically created in the database
5. User will be logged in and redirected to dashboard

## Security Notes

- All routes under `/dashboard` are protected
- Auth state is managed securely with HTTP-only cookies
- Row Level Security (RLS) is enabled on all tables
- Profile creation is handled automatically via database trigger