'use client'

import { supabase } from '@/lib/supabase/client'
import type { Database } from '@/lib/supabase/types'

export async function createMoodEntry(data: {
  mood_score: number
  energy_level?: number
  anxiety_level?: number
  notes?: string
  tags?: string[]
}) {
  const { data: { user }, error: authError } = await supabase.auth.getUser()
  if (authError) throw new Error(`Authentication error: ${authError.message}`)
  if (!user) throw new Error('User not authenticated')

  const { data: result, error } = await supabase
    .from('mood_entries')
    .insert({
      user_id: user.id,
      ...data,
    })
    .select()
    .single()

  if (error) throw new Error(`Failed to create mood entry: ${error.message}`)
  return result
}

export async function getMoodEntries(days: number = 30) {
  const { data: { user }, error: authError } = await supabase.auth.getUser()
  if (authError) {
    console.error('Auth error:', authError.message)
    return []
  }
  if (!user) return []

  const cutoffDate = new Date()
  cutoffDate.setDate(cutoffDate.getDate() - days)
  const cutoffString = cutoffDate.toISOString()

  const { data, error } = await supabase
    .from('mood_entries')
    .select('*')
    .eq('user_id', user.id)
    .gte('created_at', cutoffString)
    .order('recorded_at', { ascending: false })

  if (error) {
    console.error('Failed to fetch mood entries:', error.message)
    return []
  }
  return data
}

export async function deleteMoodEntry(id: string) {
  const { error } = await supabase
    .from('mood_entries')
    .delete()
    .eq('id', id)

  if (error) throw new Error(`Failed to delete mood entry: ${error.message}`)
}

export async function createThoughtRecord(data: {
  triggering_event: string
  automatic_thought: string
  emotion: string
  emotion_intensity?: number
  behavior?: string
  alternative_thought?: string
  outcome?: string
}) {
  const { data: { user }, error: authError } = await supabase.auth.getUser()
  if (authError) throw new Error(`Authentication error: ${authError.message}`)
  if (!user) throw new Error('User not authenticated')

  const { data: result, error } = await supabase
    .from('thought_records')
    .insert({
      user_id: user.id,
      ...data,
    })
    .select()
    .single()

  if (error) throw new Error(`Failed to create thought record: ${error.message}`)
  return result
}

export async function getThoughtRecords(days: number = 30) {
  const { data: { user }, error: authError } = await supabase.auth.getUser()
  if (authError) {
    console.error('Auth error:', authError.message)
    return []
  }
  if (!user) return []

  const cutoffDate = new Date()
  cutoffDate.setDate(cutoffDate.getDate() - days)
  const cutoffString = cutoffDate.toISOString()

  const { data, error } = await supabase
    .from('thought_records')
    .select('*')
    .eq('user_id', user.id)
    .gte('created_at', cutoffString)
    .order('recorded_at', { ascending: false })

  if (error) {
    console.error('Failed to fetch thought records:', error.message)
    return []
  }
  return data
}

export async function deleteThoughtRecord(id: string) {
  const { error } = await supabase
    .from('thought_records')
    .delete()
    .eq('id', id)

  if (error) throw new Error(`Failed to delete thought record: ${error.message}`)
}

export async function createExerciseSession(data: {
  exercise_type: string
  duration_seconds?: number
  mood_before?: number
  mood_after?: number
  notes?: string
  metadata?: any
}) {
  const { data: { user }, error: authError } = await supabase.auth.getUser()
  if (authError) throw new Error(`Authentication error: ${authError.message}`)
  if (!user) throw new Error('User not authenticated')

  const { data: result, error } = await supabase
    .from('exercise_sessions')
    .insert({
      user_id: user.id,
      ...data,
    })
    .select()
    .single()

  if (error) throw new Error(`Failed to create exercise session: ${error.message}`)
  return result
}

export async function logActivity(skillCategory: string, exerciseType: string) {
  const { data: { user }, error: authError } = await supabase.auth.getUser()
  if (authError) throw new Error(`Authentication error: ${authError.message}`)
  if (!user) throw new Error('User not authenticated')

  const today = new Date().toISOString().split('T')[0]

  // Use upsert to avoid duplicate key errors
  const { error } = await supabase
    .from('daily_activity_log')
    .upsert({
      user_id: user.id,
      activity_date: today,
      skill_category: skillCategory,
      exercise_type: exerciseType,
    }, {
      onConflict: 'user_id,activity_date,skill_category,exercise_type'
    })

  if (error) throw new Error(`Failed to log activity: ${error.message}`)
}

// ============================================
// GRATITUDE ENTRIES
// ============================================

export async function createGratitudeEntry(data: {
  entry_date: string
  item_1: string
  item_2?: string
  item_3?: string
  additional_notes?: string
}) {
  const { data: { user }, error: authError } = await supabase.auth.getUser()
  if (authError) throw new Error(`Authentication error: ${authError.message}`)
  if (!user) throw new Error('User not authenticated')

  const { data: result, error } = await supabase
    .from('gratitude_entries')
    .upsert({
      user_id: user.id,
      ...data,
    }, {
      onConflict: 'user_id,entry_date'
    })
    .select()
    .single()

  if (error) throw new Error(`Failed to save gratitude entry: ${error.message}`)
  return result
}

export async function getGratitudeEntries(days: number = 90) {
  const { data: { user }, error: authError } = await supabase.auth.getUser()
  if (authError) {
    console.error('Auth error:', authError.message)
    return []
  }
  if (!user) return []

  const cutoffDate = new Date()
  cutoffDate.setDate(cutoffDate.getDate() - days)
  const cutoffString = cutoffDate.toISOString().split('T')[0]

  const { data, error } = await supabase
    .from('gratitude_entries')
    .select('*')
    .eq('user_id', user.id)
    .gte('entry_date', cutoffString)
    .order('entry_date', { ascending: false })

  if (error) {
    console.error('Failed to fetch gratitude entries:', error.message)
    return []
  }
  return data
}

export async function deleteGratitudeEntry(id: string) {
  const { error } = await supabase
    .from('gratitude_entries')
    .delete()
    .eq('id', id)

  if (error) throw new Error(`Failed to delete gratitude entry: ${error.message}`)
}

// ============================================
// SYMPTOM ENTRIES
// ============================================

export async function createSymptomEntry(data: {
  symptom_type: string
  severity: number
  duration_minutes?: number
  triggers?: string[]
  physical_sensations?: string[]
  context?: string
}) {
  const { data: { user }, error: authError } = await supabase.auth.getUser()
  if (authError) throw new Error(`Authentication error: ${authError.message}`)
  if (!user) throw new Error('User not authenticated')

  const { data: result, error } = await supabase
    .from('symptom_entries')
    .insert({
      user_id: user.id,
      ...data,
    })
    .select()
    .single()

  if (error) throw new Error(`Failed to create symptom entry: ${error.message}`)
  return result
}

export async function getSymptomEntries(days: number = 30) {
  const { data: { user }, error: authError } = await supabase.auth.getUser()
  if (authError) {
    console.error('Auth error:', authError.message)
    return []
  }
  if (!user) return []

  const cutoffDate = new Date()
  cutoffDate.setDate(cutoffDate.getDate() - days)
  const cutoffString = cutoffDate.toISOString()

  const { data, error } = await supabase
    .from('symptom_entries')
    .select('*')
    .eq('user_id', user.id)
    .gte('created_at', cutoffString)
    .order('recorded_at', { ascending: false })

  if (error) {
    console.error('Failed to fetch symptom entries:', error.message)
    return []
  }
  return data
}

export async function deleteSymptomEntry(id: string) {
  const { error } = await supabase
    .from('symptom_entries')
    .delete()
    .eq('id', id)

  if (error) throw new Error(`Failed to delete symptom entry: ${error.message}`)
}

// ============================================
// ACTIVITY ENTRIES (Activity Scheduling)
// ============================================

export async function createActivityEntry(data: {
  activity_name: string
  activity_type?: string
  start_time: string
  end_time?: string
  mood_before?: number
  mood_after?: number
  notes?: string
}) {
  const { data: { user }, error: authError } = await supabase.auth.getUser()
  if (authError) throw new Error(`Authentication error: ${authError.message}`)
  if (!user) throw new Error('User not authenticated')

  const { data: result, error } = await supabase
    .from('activity_entries')
    .insert({
      user_id: user.id,
      ...data,
    })
    .select()
    .single()

  if (error) throw new Error(`Failed to create activity entry: ${error.message}`)
  return result
}

export async function getActivityEntries(days: number = 30) {
  const { data: { user }, error: authError } = await supabase.auth.getUser()
  if (authError) {
    console.error('Auth error:', authError.message)
    return []
  }
  if (!user) return []

  const cutoffDate = new Date()
  cutoffDate.setDate(cutoffDate.getDate() - days)
  const cutoffString = cutoffDate.toISOString()

  const { data, error } = await supabase
    .from('activity_entries')
    .select('*')
    .eq('user_id', user.id)
    .gte('created_at', cutoffString)
    .order('start_time', { ascending: false })

  if (error) {
    console.error('Failed to fetch activity entries:', error.message)
    return []
  }
  return data
}

export async function deleteActivityEntry(id: string) {
  const { error } = await supabase
    .from('activity_entries')
    .delete()
    .eq('id', id)

  if (error) throw new Error(`Failed to delete activity entry: ${error.message}`)
}

// ============================================
// WORRY SESSIONS
// ============================================

export async function createWorrySession(data: {
  scheduled_time: string
  duration_minutes?: number
  worries_logged?: string[]
  resolution_notes?: string
  session_date: string
  completed?: boolean
}) {
  const { data: { user }, error: authError } = await supabase.auth.getUser()
  if (authError) throw new Error(`Authentication error: ${authError.message}`)
  if (!user) throw new Error('User not authenticated')

  const { data: result, error } = await supabase
    .from('worry_sessions')
    .insert({
      user_id: user.id,
      ...data,
    })
    .select()
    .single()

  if (error) throw new Error(`Failed to create worry session: ${error.message}`)
  return result
}

export async function getWorrySessions(days: number = 30) {
  const { data: { user }, error: authError } = await supabase.auth.getUser()
  if (authError) {
    console.error('Auth error:', authError.message)
    return []
  }
  if (!user) return []

  const cutoffDate = new Date()
  cutoffDate.setDate(cutoffDate.getDate() - days)
  const cutoffString = cutoffDate.toISOString().split('T')[0]

  const { data, error } = await supabase
    .from('worry_sessions')
    .select('*')
    .eq('user_id', user.id)
    .gte('session_date', cutoffString)
    .order('session_date', { ascending: false })

  if (error) {
    console.error('Failed to fetch worry sessions:', error.message)
    return []
  }
  return data
}

export async function updateWorrySession(id: string, data: Partial<{
  worries_logged: string[]
  resolution_notes: string
  completed: boolean
}>) {
  const { data: result, error } = await supabase
    .from('worry_sessions')
    .update(data)
    .eq('id', id)
    .select()
    .single()

  if (error) throw new Error(`Failed to update worry session: ${error.message}`)
  return result
}

export async function deleteWorrySession(id: string) {
  const { error } = await supabase
    .from('worry_sessions')
    .delete()
    .eq('id', id)

  if (error) throw new Error(`Failed to delete worry session: ${error.message}`)
}