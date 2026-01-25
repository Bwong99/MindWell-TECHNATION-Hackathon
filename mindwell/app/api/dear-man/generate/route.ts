import { NextRequest, NextResponse } from 'next/server';

const GEMMA_API_URL = process.env.GEMMA_API_URL || 'https://gemma-3-27b-3ca9s.paas.ai.telus.com/v1/completions';
const GEMMA_API_KEY = process.env.GEMMA_API_KEY;

interface DearManInputs {
  context?: string;
  describe?: string;
  express?: string;
  assert?: string;
  reinforce?: string;
  mindful?: string;
  appearConfident?: string;
  negotiate?: string;
}

interface ChatMessage {
  role: 'user' | 'assistant' | 'system';
  content: string;
}

const DEAR_MAN_SYSTEM_PROMPT = `You are a communication expert specializing in the DEAR MAN technique from DBT (Dialectical Behavior Therapy). 

DEAR MAN is an interpersonal effectiveness skill that helps people communicate assertively while maintaining relationships. The acronym stands for:

- D (Describe): State the facts objectively without judgment
- E (Express): Use "I feel" statements to share emotions
- A (Assert): Make clear, specific requests
- R (Reinforce): Explain positive outcomes if they comply
- M (Mindful): Stay focused on the goal, don't get distracted
- A (Appear Confident): Maintain confident body language and tone
- N (Negotiate): Be willing to give and take

When given user inputs for each step, your job is to:
1. Take their raw notes/ideas and transform them into a polished, natural-sounding conversation script
2. Maintain the user's core message and intent
3. Make the language more diplomatic, clear, and effective
4. Create a cohesive script that flows naturally from one section to the next
5. Keep the script practical and actionable

Format your response as a complete, ready-to-use script that the person can practice or reference before their conversation. Use natural language, not bullet points. The script should read like what they would actually say to the other person.
Do not include any explanations or extra commentary—just provide the script itself.`;

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const inputs: DearManInputs = body;

    // At minimum, we need some context or inputs
    const hasContent = inputs.context || inputs.describe || inputs.express || 
                       inputs.assert || inputs.reinforce || inputs.mindful || 
                       inputs.appearConfident || inputs.negotiate;

    if (!hasContent) {
      return NextResponse.json(
        { error: 'Please provide at least some context or step inputs' },
        { status: 400 }
      );
    }

    // Build the user message from all inputs
    let userMessage = '';
    
    if (inputs.context) {
      userMessage += `Situation Context: ${inputs.context}\n\n`;
    }
    
    userMessage += "Here are the notes for each DEAR MAN step:\n\n";
    
    if (inputs.describe) {
      userMessage += `D (Describe - the facts): ${inputs.describe}\n\n`;
    }
    if (inputs.express) {
      userMessage += `E (Express - my feelings): ${inputs.express}\n\n`;
    }
    if (inputs.assert) {
      userMessage += `A (Assert - my request): ${inputs.assert}\n\n`;
    }
    if (inputs.reinforce) {
      userMessage += `R (Reinforce - positive outcomes): ${inputs.reinforce}\n\n`;
    }
    if (inputs.mindful) {
      userMessage += `M (Mindful - staying focused): ${inputs.mindful}\n\n`;
    }
    if (inputs.appearConfident) {
      userMessage += `A (Appear Confident - body language reminders): ${inputs.appearConfident}\n\n`;
    }
    if (inputs.negotiate) {
      userMessage += `N (Negotiate - what I can offer/compromise on): ${inputs.negotiate}\n\n`;
    }

    userMessage += "Please generate a complete, polished DEAR MAN script based on these inputs that I can use or practice.";

    // Check for API key
    if (!GEMMA_API_KEY) {
      console.warn('GEMMA_API_KEY environment variable is not set');
      
      // Provide a fallback DEAR MAN script for development
      const fallbackScript = generateFallbackScript(inputs);

      return NextResponse.json({
        script: fallbackScript,
        fallback: true
      });
    }

    // Construct messages array for the API (same format as chat endpoint)
    const apiMessages: ChatMessage[] = [
      { role: 'system', content: DEAR_MAN_SYSTEM_PROMPT },
      { role: 'user', content: userMessage },
    ];

    // Call Gemma API with messages format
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
    console.log('Gemma API response:', JSON.stringify(data, null, 2));
    
    // Extract assistant's response (handle both formats, same as chat endpoint)
    const scriptContent = data.choices?.[0]?.message?.content || data.choices?.[0]?.text || data.text;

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

function generateFallbackScript(inputs: DearManInputs): string {
  const parts: string[] = [];
  
  parts.push("--- DEAR MAN Script ---\n");
  
  if (inputs.context) {
    parts.push(`[Context: ${inputs.context}]\n`);
  }
  
  parts.push("\nHere's what you might say:\n");
  
  if (inputs.describe) {
    parts.push(`"${inputs.describe}"`);
  } else {
    parts.push('"I wanted to talk to you about something that\'s been on my mind."');
  }
  
  if (inputs.express) {
    parts.push(`\n\n"${inputs.express}"`);
  } else {
    parts.push('\n\n"I feel concerned about this situation because it affects our relationship."');
  }
  
  if (inputs.assert) {
    parts.push(`\n\n"${inputs.assert}"`);
  } else {
    parts.push('\n\n"I would appreciate it if we could work together to find a solution."');
  }
  
  if (inputs.reinforce) {
    parts.push(`\n\n"${inputs.reinforce}"`);
  } else {
    parts.push('\n\n"I think this would really help improve things between us."');
  }
  
  if (inputs.mindful) {
    parts.push(`\n\n[Stay mindful: ${inputs.mindful}]`);
  }
  
  if (inputs.appearConfident) {
    parts.push(`\n\n[Body language: ${inputs.appearConfident}]`);
  }
  
  if (inputs.negotiate) {
    parts.push(`\n\n"I'm open to discussing this further. ${inputs.negotiate}"`);
  }
  
  parts.push("\n\n--- End of Script ---");
  parts.push("\n\n(Note: This is a template script. The AI service will generate a more personalized version when available.)");
  
  return parts.join('');
}
