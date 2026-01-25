import { NextRequest, NextResponse } from 'next/server';
import { buildContextualPrompt } from '@/lib/ai/therapist-prompt';
import { createClient } from '@/lib/supabase/server';

const GEMMA_API_URL = process.env.GEMMA_API_URL || 'https://gemma-3-27b-3ca9s.paas.ai.telus.com/v1/completions';
const GEMMA_API_KEY = process.env.GEMMA_API_KEY;

interface ChatMessage {
  role: 'user' | 'assistant' | 'system';
  content: string;
}

interface ChatRequest {
  messages: Array<{ role: 'user' | 'assistant'; content: string }>;
  includeUserData: boolean;
  userDataContext?: string;
}

async function fetchUserDataContext() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  
  if (!user) return null;

  const sevenDaysAgo = new Date();
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
  const cutoffString = sevenDaysAgo.toISOString();

  try {
    const [moodEntries, thoughtRecords, exerciseSessions, userStreaks] = await Promise.all([
      supabase
        .from('mood_entries')
        .select('mood_score, recorded_at')
        .eq('user_id', user.id)
        .gte('created_at', cutoffString)
        .order('recorded_at', { ascending: false })
        .limit(7),
      supabase
        .from('thought_records')
        .select('triggering_event, automatic_thought, emotion')
        .eq('user_id', user.id)
        .gte('created_at', cutoffString)
        .order('recorded_at', { ascending: false })
        .limit(5),
      supabase
        .from('exercise_sessions')
        .select('exercise_type, completed_at')
        .eq('user_id', user.id)
        .gte('created_at', cutoffString)
        .order('completed_at', { ascending: false })
        .limit(5),
      supabase
        .from('user_streaks')
        .select('current_streak, longest_streak')
        .eq('user_id', user.id)
        .single(),
    ]);

    const avgMood = moodEntries.data?.length 
      ? Math.round(moodEntries.data.reduce((sum, entry) => sum + entry.mood_score, 0) / moodEntries.data.length)
      : null;

    const recentThoughts = thoughtRecords.data?.map(record => 
      `${record.emotion}: ${record.automatic_thought}`
    ).join('; ') || null;

    const recentExercises = exerciseSessions.data?.map(session => 
      session.exercise_type.replace(/_/g, ' ')
    ).join(', ') || null;

    const streakInfo = userStreaks.data 
      ? `Current streak: ${userStreaks.data.current_streak} days (longest: ${userStreaks.data.longest_streak} days)`
      : null;

    const contextParts = [
      avgMood ? `Average mood (last 7 days): ${avgMood}/10` : null,
      streakInfo,
      recentThoughts ? `Recent thought patterns: ${recentThoughts}` : null,
      recentExercises ? `Recent exercises completed: ${recentExercises}` : null,
    ].filter(Boolean);

    return contextParts.length > 0 ? contextParts.join('\n') : null;
  } catch (error) {
    console.error('Error fetching user data context:', error);
    return null;
  }
}

export async function POST(request: NextRequest) {
  try {
    const body: ChatRequest = await request.json();
    const { messages, includeUserData } = body;

    if (!messages || messages.length === 0) {
      return NextResponse.json(
        { error: 'Messages are required' },
        { status: 400 }
      );
    }

    // Fetch user data context if requested
    let userDataContext = null;
    if (includeUserData) {
      userDataContext = await fetchUserDataContext();
    }

    // Build system prompt with optional user data context
    const systemPrompt = buildContextualPrompt(
      includeUserData ? userDataContext || undefined : undefined
    );

    // Construct messages array for the API
    const apiMessages: ChatMessage[] = [
      { role: 'system', content: systemPrompt },
      ...messages.map((msg) => ({
        role: msg.role as 'user' | 'assistant',
        content: msg.content,
      })),
    ];

    // Debug: Check if API key is available
    console.log('GEMMA_API_KEY exists:', !!GEMMA_API_KEY);
    console.log('GEMMA_API_URL:', GEMMA_API_URL);
    
    // Check for API key - provide fallback for development
    if (!GEMMA_API_KEY) {
      console.warn('GEMMA_API_KEY environment variable is not set, using fallback response');
      
      // Return a helpful message when no API key is configured
      const fallbackResponses = [
        "I understand you're reaching out. To provide you with real AI responses, please configure GEMMA_API_KEY environment variable. In development, this typically means adding it to your .env.local file.",
        "I'd love to help you properly! It looks like AI service isn't fully configured yet. Please check with your development team about setting up Gemma API key.",
        "Thank you for your message. I'm currently running in development mode without an API key. To enable full AI functionality, configure GEMMA_API_KEY environment variable."
      ];
      
      const fallbackMessage = fallbackResponses[Math.floor(Math.random() * fallbackResponses.length)];
      
      return NextResponse.json({
        message: fallbackMessage,
      });
    }

    // Call Gemma API
    const response = await fetch(GEMMA_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${GEMMA_API_KEY}`,
      },
      body: JSON.stringify({
        model: 'google/gemma-3-27b-it',
        messages: apiMessages,
        temperature: 0.7,
        max_tokens: 1024,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('Gemma API error:', response.status, errorText);
      return NextResponse.json(
        { error: `API error: ${response.status} - ${errorText}` },
        { status: 500 }
      );
    }

    let data;
    try {
      data = await response.json();
    } catch (parseError) {
      console.error('Failed to parse API response:', parseError);
      const responseText = await response.text();
      console.error('Response text:', responseText);
      return NextResponse.json(
        { error: 'Invalid API response format' },
        { status: 500 }
      );
    }
    
    // Extract assistant's response (handle both formats)
    const assistantMessage = data.choices?.[0]?.message?.content || data.choices?.[0]?.text || data.text;

    if (!assistantMessage) {
      console.error('No response content from Gemma API:', data);
      return NextResponse.json(
        { error: 'No response from AI' },
        { status: 500 }
      );
    }

    return NextResponse.json({
      message: assistantMessage,
    });
  } catch (error) {
    console.error('Chat API error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}