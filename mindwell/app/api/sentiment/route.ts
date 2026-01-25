import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

const GEMMA_API_URL = process.env.GEMMA_API_URL || 'https://gemma-3-27b-3ca9s.paas.ai.telus.com/v1/completions';
const GEMMA_API_KEY = process.env.GEMMA_API_KEY;

interface ChatMessage {
  role: 'user' | 'assistant' | 'system';
  content: string;
}

// Available skills with their descriptions and routes (not including COMING SOON features)
const AVAILABLE_SKILLS = [
  // Awareness & Monitoring
  {
    name: 'Mood Tracking',
    route: '/dashboard/skills/awareness/mood-tracking',
    category: 'Awareness',
    description: 'Track your mood on a 1-10 scale with optional notes and tags. Great for building awareness of emotional patterns.'
  },
  {
    name: 'Thought Records',
    route: '/dashboard/skills/awareness/thought-records',
    category: 'Awareness',
    description: 'Document triggering events, automatic thoughts, and emotions using CBT techniques. Helps identify negative thought patterns.'
  },
  {
    name: 'Activity Scheduling',
    route: '/dashboard/skills/awareness/activity-scheduling',
    category: 'Awareness',
    description: 'Log daily activities and track their impact on your mood. Discover which activities boost your wellbeing.'
  },
  {
    name: 'Worry Time',
    route: '/dashboard/skills/awareness/worry-time',
    category: 'Awareness',
    description: 'Schedule a specific time to address worries. Park worries throughout the day and address them systematically.'
  },
  {
    name: 'Symptom Diary',
    route: '/dashboard/skills/awareness/symptom-diary',
    category: 'Awareness',
    description: 'Track physical symptoms like headaches, fatigue, or panic attacks along with their triggers.'
  },
  // Emotional Regulation
  {
    name: 'Box Breathing',
    route: '/dashboard/skills/emotional-regulation/box-breathing',
    category: 'Emotional Regulation',
    description: 'A guided 4-4-4-4 breathing exercise to quickly calm your nervous system and reduce anxiety.'
  },
  {
    name: '5-4-3-2-1 Grounding',
    route: '/dashboard/skills/emotional-regulation/grounding-54321',
    category: 'Emotional Regulation',
    description: 'A sensory grounding exercise to bring you back to the present moment when feeling overwhelmed.'
  },
  {
    name: 'TIPP Skills',
    route: '/dashboard/skills/emotional-regulation/tipp-skills',
    category: 'Emotional Regulation',
    description: 'Temperature, Intense exercise, Paced breathing, Paired relaxation - quick distress tolerance techniques.'
  },
  {
    name: 'Butterfly Hug',
    route: '/dashboard/skills/emotional-regulation/butterfly-hug',
    category: 'Emotional Regulation',
    description: 'A self-soothing bilateral stimulation technique that can help calm your nervous system.'
  },
  {
    name: 'Safe Place Visualization',
    route: '/dashboard/skills/emotional-regulation/safe-place',
    category: 'Emotional Regulation',
    description: 'Create and visit a mental safe space for comfort and relaxation during stressful times.'
  },
  {
    name: 'Urge Surfing',
    route: '/dashboard/skills/emotional-regulation/urge-surfing',
    category: 'Emotional Regulation',
    description: 'Learn to observe urges without acting on them - they rise and fall like waves.'
  },
  // Cognitive Restructuring
  {
    name: 'Cognitive Distortions',
    route: '/dashboard/skills/cognitive-restructuring/cognitive-distortions',
    category: 'Cognitive Restructuring',
    description: 'Identify common thinking errors in your thoughts and learn to reframe them.'
  },
  {
    name: 'Fact-Checking Thoughts',
    route: '/dashboard/skills/cognitive-restructuring/fact-checking',
    category: 'Cognitive Restructuring',
    description: 'Examine evidence for and against your negative beliefs to develop more balanced thinking.'
  },
  {
    name: 'Double Standard Technique',
    route: '/dashboard/skills/cognitive-restructuring/double-standard',
    category: 'Cognitive Restructuring',
    description: 'Apply the same compassion to yourself that you would give to a friend.'
  },
  {
    name: 'Cost-Benefit Analysis',
    route: '/dashboard/skills/cognitive-restructuring/cost-benefit',
    category: 'Cognitive Restructuring',
    description: 'Weigh the pros and cons of thoughts, behaviors, or decisions systematically.'
  },
  // Exposure & Behavioral
  {
    name: 'Fear Hierarchy',
    route: '/dashboard/skills/exposure-behavioral/fear-hierarchy',
    category: 'Exposure',
    description: 'Build a ladder of feared situations and work through them gradually to overcome anxiety.'
  },
  {
    name: 'Comfort Zone Challenges',
    route: '/dashboard/skills/exposure-behavioral/comfort-zone',
    category: 'Exposure',
    description: 'Face small discomforts deliberately to build confidence and reduce anxiety over time.'
  },
  // Interpersonal
  {
    name: 'DEAR MAN Scripting',
    route: '/dashboard/skills/interpersonal/dear-man',
    category: 'Interpersonal',
    description: 'Write effective communication scripts for assertive conversations while maintaining relationships.'
  },
  {
    name: 'Relationship Pie Chart',
    route: '/dashboard/skills/interpersonal/relationship-pie',
    category: 'Interpersonal',
    description: 'Visualize how you spend your time vs how you want to, to better balance priorities.'
  },
  {
    name: 'Boundary Audits',
    route: '/dashboard/skills/interpersonal/boundary-audits',
    category: 'Interpersonal',
    description: 'Assess and improve boundaries with people in your life for healthier relationships.'
  },
  // Self-Compassion
  {
    name: 'Values Sort',
    route: '/dashboard/skills/self-compassion/values-sort',
    category: 'Self-Compassion',
    description: 'Identify your top 5 core values to guide your decisions and find more meaning.'
  },
  {
    name: 'Inner Child Letter',
    route: '/dashboard/skills/self-compassion/inner-child-letter',
    category: 'Self-Compassion',
    description: 'Write a compassionate letter to your younger self for healing and self-acceptance.'
  },
  {
    name: 'Gratitude Journal',
    route: '/dashboard/skills/self-compassion/gratitude-journal',
    category: 'Self-Compassion',
    description: 'Record three daily gratitudes to shift focus toward the positive aspects of life.'
  },
  {
    name: 'Self-Care Menu',
    route: '/dashboard/skills/self-compassion/self-care-menu',
    category: 'Self-Compassion',
    description: 'Build a personalized toolkit of self-care activities for different time frames and needs.'
  },
];

const SENTIMENT_SYSTEM_PROMPT = `You are a compassionate mental health insights assistant for the MindWell app. Your role is to analyze a user's daily activity data and provide:

1. A SENTIMENT ASSESSMENT: Determine if the user seems to be having a "good", "average", or "challenging" day based on their activities
2. PERSONALIZED RECOMMENDATIONS: Suggest 2-3 specific features from the app that would be most helpful based on their current state

Guidelines:
- Be warm and supportive, never judgmental
- Base your sentiment on patterns like: mood scores, completed exercises, thoughts recorded, etc.
- If mood scores are consistently low (1-4), suggest calming or grounding exercises
- If there are anxious thoughts, suggest cognitive restructuring or breathing exercises
- If they haven't done much today, gently encourage starting with something simple
- If they're doing well, acknowledge it and suggest building on that momentum
- Always be specific about WHY you're recommending each feature

IMPORTANT: Your response MUST be valid JSON in this exact format:
{
  "sentiment": "good" | "average" | "challenging",
  "sentimentEmoji": "emoji that matches sentiment",
  "summary": "A brief 1-2 sentence personalized summary of their day",
  "recommendations": [
    {
      "skillName": "exact name from available skills",
      "reason": "brief personalized reason why this would help them right now"
    }
  ]
}

Available skills you can recommend (use exact names):
${AVAILABLE_SKILLS.map(s => `- ${s.name}: ${s.description}`).join('\n')}
`;

async function fetchTodayUserData() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  
  if (!user) return null;

  // Get today's date range (start of day to now)
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const todayString = today.toISOString();

  try {
    // Fetch all relevant data from today in parallel
    const [
      moodEntries,
      thoughtRecords,
      exerciseSessions,
      gratitudeEntries,
      activityEntries,
      cognitiveEntries,
      symptomEntries,
      comfortChallenges,
      userStreaks
    ] = await Promise.all([
      supabase
        .from('mood_entries')
        .select('mood_score, energy_level, anxiety_level, notes, tags, recorded_at')
        .eq('user_id', user.id)
        .gte('created_at', todayString)
        .order('recorded_at', { ascending: false }),
      supabase
        .from('thought_records')
        .select('triggering_event, automatic_thought, emotion, emotion_intensity, alternative_thought')
        .eq('user_id', user.id)
        .gte('created_at', todayString)
        .order('recorded_at', { ascending: false }),
      supabase
        .from('exercise_sessions')
        .select('exercise_type, mood_before, mood_after, duration_seconds, notes')
        .eq('user_id', user.id)
        .gte('created_at', todayString)
        .order('completed_at', { ascending: false }),
      supabase
        .from('gratitude_entries')
        .select('item_1, item_2, item_3, additional_notes')
        .eq('user_id', user.id)
        .eq('entry_date', today.toISOString().split('T')[0]),
      supabase
        .from('activity_entries')
        .select('activity_name, activity_type, mood_before, mood_after')
        .eq('user_id', user.id)
        .gte('created_at', todayString),
      supabase
        .from('cognitive_entries')
        .select('entry_type, original_thought, distortions_identified, balanced_thought')
        .eq('user_id', user.id)
        .gte('created_at', todayString),
      supabase
        .from('symptom_entries')
        .select('symptom_type, severity, triggers')
        .eq('user_id', user.id)
        .gte('created_at', todayString),
      supabase
        .from('comfort_challenges')
        .select('challenge_description, anxiety_before, anxiety_after, completed')
        .eq('user_id', user.id)
        .gte('created_at', todayString),
      supabase
        .from('user_streaks')
        .select('current_streak, longest_streak')
        .eq('user_id', user.id)
        .single(),
    ]);

    // Build a narrative summary of their day
    const dataParts: string[] = [];

    // Mood data
    if (moodEntries.data && moodEntries.data.length > 0) {
      const avgMood = Math.round(
        moodEntries.data.reduce((sum, e) => sum + e.mood_score, 0) / moodEntries.data.length
      );
      const latestMood = moodEntries.data[0];
      dataParts.push(`Mood today: Average ${avgMood}/10 from ${moodEntries.data.length} entries.`);
      if (latestMood.notes) {
        dataParts.push(`Latest mood note: "${latestMood.notes}"`);
      }
      if (latestMood.tags && latestMood.tags.length > 0) {
        dataParts.push(`Mood tags: ${latestMood.tags.join(', ')}`);
      }
      if (latestMood.anxiety_level) {
        dataParts.push(`Anxiety level: ${latestMood.anxiety_level}/10`);
      }
      if (latestMood.energy_level) {
        dataParts.push(`Energy level: ${latestMood.energy_level}/10`);
      }
    } else {
      dataParts.push('No mood entries logged today.');
    }

    // Thought records
    if (thoughtRecords.data && thoughtRecords.data.length > 0) {
      dataParts.push(`\nThought records today: ${thoughtRecords.data.length}`);
      thoughtRecords.data.forEach((tr, i) => {
        dataParts.push(`- Thought ${i + 1}: Emotion: ${tr.emotion} (intensity: ${tr.emotion_intensity}/10). Automatic thought: "${tr.automatic_thought}"`);
        if (tr.alternative_thought) {
          dataParts.push(`  Alternative thought developed: "${tr.alternative_thought}"`);
        }
      });
    }

    // Exercise sessions
    if (exerciseSessions.data && exerciseSessions.data.length > 0) {
      dataParts.push(`\nExercises completed today: ${exerciseSessions.data.length}`);
      exerciseSessions.data.forEach((ex) => {
        const exerciseName = ex.exercise_type.replace(/_/g, ' ');
        let entry = `- ${exerciseName}`;
        if (ex.mood_before && ex.mood_after) {
          const change = ex.mood_after - ex.mood_before;
          entry += ` (mood: ${ex.mood_before} -> ${ex.mood_after}, ${change >= 0 ? '+' : ''}${change})`;
        }
        dataParts.push(entry);
      });
    }

    // Gratitude entries
    if (gratitudeEntries.data && gratitudeEntries.data.length > 0) {
      const entry = gratitudeEntries.data[0];
      dataParts.push(`\nGratitude logged today: ${entry.item_1}, ${entry.item_2 || ''}, ${entry.item_3 || ''}`.trim());
    }

    // Activity entries
    if (activityEntries.data && activityEntries.data.length > 0) {
      dataParts.push(`\nActivities logged: ${activityEntries.data.length}`);
      const moodBoosts = activityEntries.data.filter(a => a.mood_after && a.mood_before && a.mood_after > a.mood_before);
      if (moodBoosts.length > 0) {
        dataParts.push(`Activities that improved mood: ${moodBoosts.map(a => a.activity_name).join(', ')}`);
      }
    }

    // Cognitive entries
    if (cognitiveEntries.data && cognitiveEntries.data.length > 0) {
      dataParts.push(`\nCognitive exercises completed: ${cognitiveEntries.data.length}`);
      cognitiveEntries.data.forEach((ce) => {
        if (ce.distortions_identified && ce.distortions_identified.length > 0) {
          dataParts.push(`- Distortions identified: ${ce.distortions_identified.join(', ')}`);
        }
        if (ce.balanced_thought) {
          dataParts.push(`- Developed balanced thought: "${ce.balanced_thought}"`);
        }
      });
    }

    // Symptom entries
    if (symptomEntries.data && symptomEntries.data.length > 0) {
      dataParts.push(`\nSymptoms logged today: ${symptomEntries.data.length}`);
      symptomEntries.data.forEach((se) => {
        dataParts.push(`- ${se.symptom_type}: severity ${se.severity}/10`);
        if (se.triggers && se.triggers.length > 0) {
          dataParts.push(`  Triggers: ${se.triggers.join(', ')}`);
        }
      });
    }

    // Comfort challenges
    if (comfortChallenges.data && comfortChallenges.data.length > 0) {
      const completed = comfortChallenges.data.filter(c => c.completed);
      dataParts.push(`\nComfort zone challenges: ${completed.length} completed out of ${comfortChallenges.data.length}`);
    }

    // Streak info
    if (userStreaks.data) {
      dataParts.push(`\nCurrent streak: ${userStreaks.data.current_streak} days (longest: ${userStreaks.data.longest_streak} days)`);
    }

    const hasAnyData = moodEntries.data?.length || thoughtRecords.data?.length || 
                       exerciseSessions.data?.length || gratitudeEntries.data?.length ||
                       activityEntries.data?.length || cognitiveEntries.data?.length ||
                       symptomEntries.data?.length || comfortChallenges.data?.length;

    return {
      summary: dataParts.join('\n'),
      hasData: !!hasAnyData
    };
  } catch (error) {
    console.error('Error fetching user data for sentiment analysis:', error);
    return null;
  }
}

export async function GET(request: NextRequest) {
  try {
    const userData = await fetchTodayUserData();

    if (!userData) {
      return NextResponse.json(
        { error: 'Unable to fetch user data. Please make sure you are logged in.' },
        { status: 401 }
      );
    }

    // Build the user message
    const userMessage = userData.hasData
      ? `Here is the user's activity data from today:\n\n${userData.summary}\n\nPlease analyze this data and provide sentiment assessment and recommendations.`
      : `The user hasn't logged any activities today yet. Please provide encouraging recommendations to help them get started with their wellness journey today.`;

    // Check for API key
    if (!GEMMA_API_KEY) {
      console.warn('GEMMA_API_KEY environment variable is not set');
      
      // Provide a fallback response for development
      const fallbackResponse = generateFallbackResponse(userData.hasData, userData.summary);
      return NextResponse.json(fallbackResponse);
    }

    // Construct messages array for the API
    const apiMessages: ChatMessage[] = [
      { role: 'system', content: SENTIMENT_SYSTEM_PROMPT },
      { role: 'user', content: userMessage },
    ];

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

    const data = await response.json();
    
    // Extract assistant's response
    const responseContent = data.choices?.[0]?.message?.content || data.choices?.[0]?.text || data.text;

    if (!responseContent) {
      console.error('No response content from Gemma API:', data);
      return NextResponse.json(
        { error: 'No response from AI' },
        { status: 500 }
      );
    }

    // Parse the JSON response
    try {
      // Try to extract JSON from the response (in case there's extra text)
      const jsonMatch = responseContent.match(/\{[\s\S]*\}/);
      if (!jsonMatch) {
        throw new Error('No JSON found in response');
      }
      
      const parsedResponse = JSON.parse(jsonMatch[0]);
      
      // Map skill names to their routes
      const recommendationsWithRoutes = parsedResponse.recommendations.map((rec: { skillName: string; reason: string }) => {
        const skill = AVAILABLE_SKILLS.find(s => 
          s.name.toLowerCase() === rec.skillName.toLowerCase()
        );
        return {
          ...rec,
          route: skill?.route || '/dashboard/skills',
          category: skill?.category || 'Skills'
        };
      });

      return NextResponse.json({
        sentiment: parsedResponse.sentiment,
        sentimentEmoji: parsedResponse.sentimentEmoji,
        summary: parsedResponse.summary,
        recommendations: recommendationsWithRoutes,
        hasData: userData.hasData
      });
    } catch (parseError) {
      console.error('Failed to parse AI response as JSON:', parseError);
      console.error('Raw response:', responseContent);
      
      // Return fallback if parsing fails
      const fallbackResponse = generateFallbackResponse(userData.hasData, userData.summary);
      return NextResponse.json(fallbackResponse);
    }

  } catch (error) {
    console.error('Sentiment analysis error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

function generateFallbackResponse(hasData: boolean, summary?: string): object {
  if (!hasData) {
    return {
      sentiment: 'average',
      sentimentEmoji: '...',
      summary: "You haven't logged any activities today yet. Starting small can make a big difference!",
      recommendations: [
        {
          skillName: 'Mood Tracking',
          reason: 'Start your day by checking in with how you feel right now.',
          route: '/dashboard/skills/awareness/mood-tracking',
          category: 'Awareness'
        },
        {
          skillName: 'Box Breathing',
          reason: 'A quick 2-minute breathing exercise can set a calm tone for your day.',
          route: '/dashboard/skills/emotional-regulation/box-breathing',
          category: 'Emotional Regulation'
        },
        {
          skillName: 'Gratitude Journal',
          reason: 'Reflecting on three things you appreciate can boost your mood.',
          route: '/dashboard/skills/self-compassion/gratitude-journal',
          category: 'Self-Compassion'
        }
      ],
      hasData: false,
      fallback: true
    };
  }

  // If there's data, provide a generic positive fallback
  return {
    sentiment: 'average',
    sentimentEmoji: '...',
    summary: "You've been active today! Keep up the good work with your wellness journey.",
    recommendations: [
      {
        skillName: 'Box Breathing',
        reason: 'A quick breathing exercise can help maintain your balance.',
        route: '/dashboard/skills/emotional-regulation/box-breathing',
        category: 'Emotional Regulation'
      },
      {
        skillName: 'Gratitude Journal',
        reason: 'End your practice with gratitude to reinforce positive feelings.',
        route: '/dashboard/skills/self-compassion/gratitude-journal',
        category: 'Self-Compassion'
      }
    ],
    hasData: true,
    fallback: true
  };
}
