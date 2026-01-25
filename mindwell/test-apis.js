#!/usr/bin/env node

// Test script for API connectivity
async function testGemmaAPI() {
  console.log('Testing Gemma API connectivity...');
  
  try {
    const response = await fetch('https://gemma-3-27b-3ca9s.paas.ai.telus.com/v1/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': 'Bearer dc8704d41888afb2b889a8ebac81d12f',
      },
      body: JSON.stringify({
        model: 'google/gemma-3-27b-it',
        prompt: 'Hello, how are you?',
        temperature: 0.7,
        max_tokens: 100,
      }),
    });

    console.log('Response status:', response.status);
    
    if (response.ok) {
      const data = await response.json();
      console.log('API Response:', data);
      console.log('Generated text:', data.choices?.[0]?.text || data.text);
    } else {
      const errorText = await response.text();
      console.error('API Error:', errorText);
    }
  } catch (error) {
    console.error('Test failed:', error.message);
  }
}

async function testSupabase() {
  console.log('\nTesting Supabase connectivity...');
  
  try {
    const response = await fetch('https://rytbnxzwojiralofyclf.supabase.co/rest/v1/', {
      method: 'GET',
      headers: {
        'apikey': 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InJ5dGJueHp3b2ppcmFsb2Z5Y2xmIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjkyODgwMTUsImV4cCI6MjA4NDg2NDAxNX0.b2Y8EnEZnlK3fZ2MnzN9UhXtg8tU4uf7jXyXSjaeKeM',
      },
    });

    console.log('Supabase Response status:', response.status);
    
    if (response.ok) {
      const data = await response.json();
      console.log('Supabase connection successful');
    } else {
      const errorText = await response.text();
      console.error('Supabase Error:', errorText);
    }
  } catch (error) {
    console.error('Supabase test failed:', error.message);
  }
}

// Run tests
async function runTests() {
  await testSupabase();
  await testGemmaAPI();
  console.log('\nTest completed!');
}

runTests();