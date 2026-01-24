import { createClient } from '@supabase/supabase-js'
import { config } from 'dotenv'

config({ path: '.env' })

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
)

async function testAuth() {
  console.log('Testing Supabase authentication...')
console.log('Supabase URL:', process.env.NEXT_PUBLIC_SUPABASE_URL)
console.log('Supabase Key exists:', !!process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY)
console.log('Supabase Key length:', process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.length)
  
  // Test signup
  const { data: signUpData, error: signUpError } = await supabase.auth.signUp({
    email: 'test@example.com',
    password: 'testpassword123',
    options: {
      data: {
        display_name: 'Test User',
      },
    },
  })

  if (signUpError) {
    console.error('Signup error:', signUpError.message)
  } else {
    console.log('Signup successful:', signUpData)
    
    // Wait a moment for the trigger to create profile
    await new Promise(resolve => setTimeout(resolve, 1000))
    
    // Check if profile was created
    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', signUpData.user?.id)
      .single()
      
    if (profileError) {
      console.error('Profile fetch error:', profileError.message)
    } else {
      console.log('Profile created successfully:', profile)
    }
  }
  
  // Test login
  const { data: signInData, error: signInError } = await supabase.auth.signInWithPassword({
    email: 'test@example.com',
    password: 'testpassword123',
  })

  if (signInError) {
    console.error('Signin error:', signInError.message)
  } else {
    console.log('Signin successful:', signInData)
  }
}

testAuth().catch(console.error)