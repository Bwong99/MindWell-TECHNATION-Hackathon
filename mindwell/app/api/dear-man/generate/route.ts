import { NextRequest, NextResponse } from 'next/server';

const GEMMA_API_URL = process.env.GEMMA_API_URL || 'https://gemma-3-27b-3ca9s.paas.ai.telus.com/v1/completions';
const GEMMA_API_KEY = process.env.GEMMA_API_KEY;

const DEAR_MAN_PROMPT = `You are a communication expert specializing in the DEAR MAN technique from DBT (Dialectical Behavior Therapy). 

DEAR MAN stands for:
- D: Describe - State the facts objectively 
- E: Express - Use "I feel" statements
- A: Assert - Make clear requests
- R: Reinforce - Explain positive outcomes

When given a situation, generate a complete DEAR MAN script that is:
1. Empathetic and respectful
2. Clear and specific 
3. Focused on win-win outcomes
4. Practical and actionable
5. Concise but comprehensive

Format your response exactly like this:

D: [Describe the objective facts]
E: [Express feelings using "I feel" statements]
A: [Assert clear, specific requests]  
R: [Reinforce the positive outcomes if they comply]

Keep each section 1-2 sentences maximum. Avoid judgmental language. Focus on collaborative solutions.`;

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { context } = body;

    if (!context || typeof context !== 'string') {
      return NextResponse.json(
        { error: 'Context is required and must be a string' },
        { status: 400 }
      );
    }

    // Check for API key
    if (!GEMMA_API_KEY) {
      console.warn('GEMMA_API_KEY environment variable is not set');
      
      // Provide a fallback DEAR MAN script for development
      const fallbackScript = `D: I need to discuss something that's been affecting me recently.
E: I feel concerned about this situation because it impacts our relationship/work.
A: I would like to work together to find a solution that works for both of us.
R: This would help improve our communication and strengthen our collaboration.`;

      return NextResponse.json({
        script: fallbackScript,
        fallback: true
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
        messages: [
          { role: 'system', content: DEAR_MAN_PROMPT },
          { role: 'user', content: `Situation: ${context}` }
        ],
        temperature: 0.7,
        max_tokens: 512,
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
    console.log('Gemma API response:', JSON.stringify(data, null, 2));
    
    // Extract assistant's response - handle the actual structure we're seeing
    let scriptContent = data.choices?.[0]?.text || data.text;
    
    if (!scriptContent && data.choices?.[0]?.message) {
      const messageObj = data.choices[0].message;
      if (typeof messageObj === 'object' && messageObj.content) {
        scriptContent = messageObj.content;
      }
    }

    if (!scriptContent) {
      console.error('No response content from Gemma API:', data);
      return NextResponse.json(
        { error: 'No response from AI' },
        { status: 500 }
      );
    }

    return NextResponse.json({
      script: scriptContent.trim(),
      fallback: false
    });

  } catch (error) {
    console.error('DEAR MAN generation error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}