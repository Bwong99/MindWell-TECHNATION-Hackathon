#!/usr/bin/env node

// Test DEAR MAN API specifically
async function testDearManAPI() {
  console.log('Testing DEAR MAN API...');
  
  try {
    const response = await fetch('https://gemma-3-27b-3ca9s.paas.ai.telus.com/v1/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': 'Bearer dc8704d41888afb2b889a8ebac81d12f',
      },
      body: JSON.stringify({
        model: 'google/gemma-3-27b-it',
        messages: [
          { role: 'system', content: 'You are a DEAR MAN expert. Generate a response in format D: [text], E: [text], A: [text], R: [text]' },
          { role: 'user', content: 'Situation: My friend keeps canceling plans last minute' }
        ],
        temperature: 0.7,
        max_tokens: 512,
      }),
    });

    console.log('Response status:', response.status);
    
    if (response.ok) {
      const data = await response.json();
      console.log('Full API Response:', JSON.stringify(data, null, 2));
      console.log('Choices structure:', JSON.stringify(data.choices, null, 2));
      
      if (data.choices && data.choices[0]) {
        const choice = data.choices[0];
        console.log('Choice structure:', JSON.stringify(choice, null, 2));
        
        if (choice.message) {
          console.log('Message content:', choice.message.content);
        }
        if (choice.text) {
          console.log('Text content:', choice.text);
        }
      }
    } else {
      const errorText = await response.text();
      console.error('API Error:', errorText);
    }
  } catch (error) {
    console.error('Test failed:', error.message);
  }
}

testDearManAPI();