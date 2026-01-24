import { NextRequest, NextResponse } from 'next/server';
import { buildContextualPrompt } from '@/lib/ai/therapist-prompt';

const GEMMA_API_URL = process.env.GEMMA_API_URL || 'https://gemma-3-27b-3ca9s.paas.ai.telus.com/v1/chat/completions';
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

export async function POST(request: NextRequest) {
  try {
    const body: ChatRequest = await request.json();
    const { messages, includeUserData, userDataContext } = body;

    if (!messages || messages.length === 0) {
      return NextResponse.json(
        { error: 'Messages are required' },
        { status: 400 }
      );
    }

    // Build the system prompt with optional user data context
    const systemPrompt = buildContextualPrompt(
      includeUserData ? userDataContext : undefined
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
        "I understand you're reaching out. To provide you with real AI responses, please configure the GEMMA_API_KEY environment variable. In development, this typically means adding it to your .env.local file.",
        "I'd love to help you properly! It looks like the AI service isn't fully configured yet. Please check with your development team about setting up the Gemma API key.",
        "Thank you for your message. I'm currently running in development mode without an API key. To enable full AI functionality, configure the GEMMA_API_KEY environment variable."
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
        stream: false,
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
    
    // Extract the assistant's response
    const assistantMessage = data.choices?.[0]?.message?.content;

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
