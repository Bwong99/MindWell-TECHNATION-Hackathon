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

// ============================================
// COGNITIVE ENTRIES (Cognitive Restructuring)
// entry_type: 'distortions' | 'fact-checking' | 'double-standard' | 'cost-benefit'
// ============================================

export async function createCognitiveEntry(data: {
  entry_type: string
  original_thought: string
  distortions_identified?: string[]
  evidence_for?: string[]
  evidence_against?: string[]
  balanced_thought?: string
  friend_advice?: string
  pros?: string[]
  cons?: string[]
  decision?: string
  belief_before?: number
  belief_after?: number
}) {
  const { data: { user }, error: authError } = await supabase.auth.getUser()
  if (authError) throw new Error(`Authentication error: ${authError.message}`)
  if (!user) throw new Error('User not authenticated')

  const { data: result, error } = await supabase
    .from('cognitive_entries')
    .insert({
      user_id: user.id,
      ...data,
    })
    .select()
    .single()

  if (error) throw new Error(`Failed to create cognitive entry: ${error.message}`)
  return result
}

export async function getCognitiveEntries(entryType?: string, days: number = 90) {
  const { data: { user }, error: authError } = await supabase.auth.getUser()
  if (authError) {
    console.error('Auth error:', authError.message)
    return []
  }
  if (!user) return []

  const cutoffDate = new Date()
  cutoffDate.setDate(cutoffDate.getDate() - days)
  const cutoffString = cutoffDate.toISOString()

  let query = supabase
    .from('cognitive_entries')
    .select('*')
    .eq('user_id', user.id)
    .gte('created_at', cutoffString)
    .order('created_at', { ascending: false })

  if (entryType) {
    query = query.eq('entry_type', entryType)
  }

  const { data, error } = await query

  if (error) {
    console.error('Failed to fetch cognitive entries:', error.message)
    return []
  }
  return data
}

export async function updateCognitiveEntry(id: string, data: Partial<{
  original_thought: string
  distortions_identified: string[]
  evidence_for: string[]
  evidence_against: string[]
  balanced_thought: string
  friend_advice: string
  pros: string[]
  cons: string[]
  decision: string
  belief_before: number
  belief_after: number
}>) {
  const { data: result, error } = await supabase
    .from('cognitive_entries')
    .update(data)
    .eq('id', id)
    .select()
    .single()

  if (error) throw new Error(`Failed to update cognitive entry: ${error.message}`)
  return result
}

export async function deleteCognitiveEntry(id: string) {
  const { error } = await supabase
    .from('cognitive_entries')
    .delete()
    .eq('id', id)

  if (error) throw new Error(`Failed to delete cognitive entry: ${error.message}`)
}

// ============================================
// FEAR LADDERS (Exposure & Behavioral)
// ============================================

export async function createFearLadder(data: {
  title: string
  description?: string
  is_active?: boolean
}) {
  const { data: { user }, error: authError } = await supabase.auth.getUser()
  if (authError) throw new Error(`Authentication error: ${authError.message}`)
  if (!user) throw new Error('User not authenticated')

  const { data: result, error } = await supabase
    .from('fear_ladders')
    .insert({
      user_id: user.id,
      ...data,
    })
    .select()
    .single()

  if (error) throw new Error(`Failed to create fear ladder: ${error.message}`)
  return result
}

export async function getFearLadders() {
  const { data: { user }, error: authError } = await supabase.auth.getUser()
  if (authError) {
    console.error('Auth error:', authError.message)
    return []
  }
  if (!user) return []

  const { data, error } = await supabase
    .from('fear_ladders')
    .select('*, fear_ladder_items(*)')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false })

  if (error) {
    console.error('Failed to fetch fear ladders:', error.message)
    return []
  }
  return data
}

export async function updateFearLadder(id: string, data: Partial<{
  title: string
  description: string
  is_active: boolean
}>) {
  const { data: result, error } = await supabase
    .from('fear_ladders')
    .update({ ...data, updated_at: new Date().toISOString() })
    .eq('id', id)
    .select()
    .single()

  if (error) throw new Error(`Failed to update fear ladder: ${error.message}`)
  return result
}

export async function deleteFearLadder(id: string) {
  const { error } = await supabase
    .from('fear_ladders')
    .delete()
    .eq('id', id)

  if (error) throw new Error(`Failed to delete fear ladder: ${error.message}`)
}

// ============================================
// FEAR LADDER ITEMS
// ============================================

export async function createFearLadderItem(data: {
  ladder_id: string
  situation: string
  fear_level: number
  position: number
  attempted?: boolean
  attempted_at?: string
  actual_fear_level?: number
  notes?: string
}) {
  const { data: result, error } = await supabase
    .from('fear_ladder_items')
    .insert(data)
    .select()
    .single()

  if (error) throw new Error(`Failed to create fear ladder item: ${error.message}`)
  return result
}

export async function updateFearLadderItem(id: string, data: Partial<{
  situation: string
  fear_level: number
  position: number
  attempted: boolean
  attempted_at: string
  actual_fear_level: number
  notes: string
}>) {
  const { data: result, error } = await supabase
    .from('fear_ladder_items')
    .update(data)
    .eq('id', id)
    .select()
    .single()

  if (error) throw new Error(`Failed to update fear ladder item: ${error.message}`)
  return result
}

export async function deleteFearLadderItem(id: string) {
  const { error } = await supabase
    .from('fear_ladder_items')
    .delete()
    .eq('id', id)

  if (error) throw new Error(`Failed to delete fear ladder item: ${error.message}`)
}

// ============================================
// COMFORT CHALLENGES (Exposure & Behavioral)
// ============================================

export async function createComfortChallenge(data: {
  challenge_description: string
  anxiety_before?: number
  anxiety_after?: number
  completed?: boolean
  completed_at?: string
  reflection?: string
}) {
  const { data: { user }, error: authError } = await supabase.auth.getUser()
  if (authError) throw new Error(`Authentication error: ${authError.message}`)
  if (!user) throw new Error('User not authenticated')

  const { data: result, error } = await supabase
    .from('comfort_challenges')
    .insert({
      user_id: user.id,
      ...data,
    })
    .select()
    .single()

  if (error) throw new Error(`Failed to create comfort challenge: ${error.message}`)
  return result
}

export async function getComfortChallenges(days: number = 90) {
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
    .from('comfort_challenges')
    .select('*')
    .eq('user_id', user.id)
    .gte('created_at', cutoffString)
    .order('created_at', { ascending: false })

  if (error) {
    console.error('Failed to fetch comfort challenges:', error.message)
    return []
  }
  return data
}

export async function updateComfortChallenge(id: string, data: Partial<{
  challenge_description: string
  anxiety_before: number
  anxiety_after: number
  completed: boolean
  completed_at: string
  reflection: string
}>) {
  const { data: result, error } = await supabase
    .from('comfort_challenges')
    .update(data)
    .eq('id', id)
    .select()
    .single()

  if (error) throw new Error(`Failed to update comfort challenge: ${error.message}`)
  return result
}

export async function deleteComfortChallenge(id: string) {
  const { error } = await supabase
    .from('comfort_challenges')
    .delete()
    .eq('id', id)

  if (error) throw new Error(`Failed to delete comfort challenge: ${error.message}`)
}

// ============================================
// DEAR MAN SCRIPTS (Interpersonal)
// ============================================

export async function createDearManScript(data: {
  title: string
  situation_context?: string
  describe_text?: string
  express_text?: string
  assert_text?: string
  reinforce_text?: string
  mindful_notes?: string
  appear_confident?: string
  negotiate_text?: string
  generated_script?: string
  used?: boolean
  used_at?: string
  outcome_notes?: string
}) {
  const { data: { user }, error: authError } = await supabase.auth.getUser()
  if (authError) {
    console.error('Auth error in createDearManScript:', authError.message)
    throw new Error('Authentication failed')
  }
  if (!user) {
    throw new Error('User not authenticated')
  }

  console.log('Creating DEAR MAN script for user:', user.id);
  console.log('Script data:', data);

  const { data: result, error } = await supabase
    .from('dear_man_scripts')
    .insert({
      user_id: user.id,
      ...data,
    })
    .select()
    .single()

  console.log('Supabase insert result:', { result, error });

  if (error) {
    console.error('Supabase error in createDearManScript:', error);
    throw new Error(`Failed to create DEAR MAN script: ${error.message}`)
  }
  
  console.log('Script created successfully with ID:', result.id);
  return result
}

export async function getDearManScripts(days: number = 180) {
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
    .from('dear_man_scripts')
    .select('*')
    .eq('user_id', user.id)
    .gte('created_at', cutoffString)
    .order('created_at', { ascending: false })

  if (error) {
    console.error('Failed to fetch DEAR MAN scripts:', error.message)
    return []
  }
  return data
}

export async function updateDearManScript(id: string, data: Partial<{
  title: string
  situation_context: string | null
  describe_text: string | null
  express_text: string | null
  assert_text: string | null
  reinforce_text: string | null
  mindful_notes: string | null
  appear_confident: string | null
  negotiate_text: string | null
  generated_script: string | null
  used: boolean
  used_at: string | null
  outcome_notes: string | null
}>) {
  const { data: result, error } = await supabase
    .from('dear_man_scripts')
    .update(data)
    .eq('id', id)
    .select()
    .single()

  if (error) throw new Error(`Failed to update DEAR MAN script: ${error.message}`)
  return result
}

export async function deleteDearManScript(id: string) {
  const { error } = await supabase
    .from('dear_man_scripts')
    .delete()
    .eq('id', id)

  if (error) throw new Error(`Failed to delete DEAR MAN script: ${error.message}`)
}

// ============================================
// RELATIONSHIP PIES (Interpersonal)
// ============================================

export async function createRelationshipPie(data: {
  title: string
  current_priorities: Record<string, number>
  desired_priorities: Record<string, number>
  reflection?: string
}) {
  const { data: { user }, error: authError } = await supabase.auth.getUser()
  if (authError) throw new Error(`Authentication error: ${authError.message}`)
  if (!user) throw new Error('User not authenticated')

  const { data: result, error } = await supabase
    .from('relationship_pies')
    .insert({
      user_id: user.id,
      ...data,
    })
    .select()
    .single()

  if (error) throw new Error(`Failed to create relationship pie: ${error.message}`)
  return result
}

export async function getRelationshipPies(days: number = 180) {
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
    .from('relationship_pies')
    .select('*')
    .eq('user_id', user.id)
    .gte('created_at', cutoffString)
    .order('created_at', { ascending: false })

  if (error) {
    console.error('Failed to fetch relationship pies:', error.message)
    return []
  }
  return data
}

export async function updateRelationshipPie(id: string, data: Partial<{
  title: string
  current_priorities: Record<string, number>
  desired_priorities: Record<string, number>
  reflection: string
}>) {
  const { data: result, error } = await supabase
    .from('relationship_pies')
    .update(data)
    .eq('id', id)
    .select()
    .single()

  if (error) throw new Error(`Failed to update relationship pie: ${error.message}`)
  return result
}

export async function deleteRelationshipPie(id: string) {
  const { error } = await supabase
    .from('relationship_pies')
    .delete()
    .eq('id', id)

  if (error) throw new Error(`Failed to delete relationship pie: ${error.message}`)
}

// ============================================
// BOUNDARY AUDITS (Interpersonal)
// ============================================

export async function createBoundaryAudit(data: {
  person_name: string
  relationship_type?: string
  boundary_status: string
  specific_boundaries?: string[]
  action_items?: string[]
}) {
  const { data: { user }, error: authError } = await supabase.auth.getUser()
  if (authError) throw new Error(`Authentication error: ${authError.message}`)
  if (!user) throw new Error('User not authenticated')

  const { data: result, error } = await supabase
    .from('boundary_audits')
    .insert({
      user_id: user.id,
      ...data,
    })
    .select()
    .single()

  if (error) throw new Error(`Failed to create boundary audit: ${error.message}`)
  return result
}

export async function getBoundaryAudits(days: number = 365) {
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
    .from('boundary_audits')
    .select('*')
    .eq('user_id', user.id)
    .gte('created_at', cutoffString)
    .order('created_at', { ascending: false })

  if (error) {
    console.error('Failed to fetch boundary audits:', error.message)
    return []
  }
  return data
}

export async function updateBoundaryAudit(id: string, data: Partial<{
  person_name: string
  relationship_type: string
  boundary_status: string
  specific_boundaries: string[]
  action_items: string[]
}>) {
  const { data: result, error } = await supabase
    .from('boundary_audits')
    .update({ ...data, updated_at: new Date().toISOString() })
    .eq('id', id)
    .select()
    .single()

  if (error) throw new Error(`Failed to update boundary audit: ${error.message}`)
  return result
}

export async function deleteBoundaryAudit(id: string) {
  const { error } = await supabase
    .from('boundary_audits')
    .delete()
    .eq('id', id)

  if (error) throw new Error(`Failed to delete boundary audit: ${error.message}`)
}

// ============================================
// USER VALUES (Self-Compassion)
// ============================================

export async function saveUserValues(values: Array<{
  value_name: string
  rank: number
  notes?: string
}>) {
  const { data: { user }, error: authError } = await supabase.auth.getUser()
  if (authError) throw new Error(`Authentication error: ${authError.message}`)
  if (!user) throw new Error('User not authenticated')

  // Delete existing values and insert new ones
  const { error: deleteError } = await supabase
    .from('user_values')
    .delete()
    .eq('user_id', user.id)

  if (deleteError) throw new Error(`Failed to clear user values: ${deleteError.message}`)

  if (values.length === 0) return []

  const { data: result, error } = await supabase
    .from('user_values')
    .insert(values.map(v => ({ user_id: user.id, ...v })))
    .select()

  if (error) throw new Error(`Failed to save user values: ${error.message}`)
  return result
}

export async function getUserValues() {
  const { data: { user }, error: authError } = await supabase.auth.getUser()
  if (authError) {
    console.error('Auth error:', authError.message)
    return []
  }
  if (!user) return []

  const { data, error } = await supabase
    .from('user_values')
    .select('*')
    .eq('user_id', user.id)
    .order('rank', { ascending: true })

  if (error) {
    console.error('Failed to fetch user values:', error.message)
    return []
  }
  return data
}

// ============================================
// INNER CHILD LETTERS (Self-Compassion)
// ============================================

export async function createInnerChildLetter(data: {
  target_age?: number
  letter_content: string
  emotions_felt?: string[]
}) {
  const { data: { user }, error: authError } = await supabase.auth.getUser()
  if (authError) throw new Error(`Authentication error: ${authError.message}`)
  if (!user) throw new Error('User not authenticated')

  const { data: result, error } = await supabase
    .from('inner_child_letters')
    .insert({
      user_id: user.id,
      ...data,
    })
    .select()
    .single()

  if (error) throw new Error(`Failed to create inner child letter: ${error.message}`)
  return result
}

export async function getInnerChildLetters(days: number = 365) {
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
    .from('inner_child_letters')
    .select('*')
    .eq('user_id', user.id)
    .gte('created_at', cutoffString)
    .order('created_at', { ascending: false })

  if (error) {
    console.error('Failed to fetch inner child letters:', error.message)
    return []
  }
  return data
}

export async function deleteInnerChildLetter(id: string) {
  const { error } = await supabase
    .from('inner_child_letters')
    .delete()
    .eq('id', id)

  if (error) throw new Error(`Failed to delete inner child letter: ${error.message}`)
}

// ============================================
// SELF CARE MENUS (Self-Compassion) - Single record per user
// ============================================

export async function saveSelfCareMenu(data: {
  appetizers: string[]
  entrees: string[]
  desserts: string[]
}) {
  const { data: { user }, error: authError } = await supabase.auth.getUser()
  if (authError) throw new Error(`Authentication error: ${authError.message}`)
  if (!user) throw new Error('User not authenticated')

  const { data: result, error } = await supabase
    .from('self_care_menus')
    .upsert({
      user_id: user.id,
      ...data,
      updated_at: new Date().toISOString(),
    }, {
      onConflict: 'user_id'
    })
    .select()
    .single()

  if (error) throw new Error(`Failed to save self care menu: ${error.message}`)
  return result
}

export async function getSelfCareMenu() {
  const { data: { user }, error: authError } = await supabase.auth.getUser()
  if (authError) {
    console.error('Auth error:', authError.message)
    return null
  }
  if (!user) return null

  const { data, error } = await supabase
    .from('self_care_menus')
    .select('*')
    .eq('user_id', user.id)
    .single()

  if (error) {
    if (error.code === 'PGRST116') {
      // No rows returned - this is fine, user hasn't created a menu yet
      return null
    }
    console.error('Failed to fetch self care menu:', error.message)
    return null
  }
  return data
}

// ============================================
// UNIFIED HISTORY ENTRIES
// ============================================

export interface HistoryEntry {
  id: string
  type: string
  category: 'awareness' | 'emotional-regulation' | 'cognitive-restructuring' | 'exposure-behavioral' | 'interpersonal' | 'self-compassion'
  preview: string
  timestamp: Date
  tags?: string[]
  rawData: any
}

export async function getHistoryEntries(days: number = 30): Promise<HistoryEntry[]> {
  const { data: { user }, error: authError } = await supabase.auth.getUser()
  if (authError) {
    console.error('Auth error:', authError.message)
    return []
  }
  if (!user) return []

  const cutoffDate = new Date()
  cutoffDate.setDate(cutoffDate.getDate() - days)
  const cutoffString = cutoffDate.toISOString()
  const cutoffDateString = cutoffDate.toISOString().split('T')[0]

  const entries: HistoryEntry[] = []

  // Fetch all entry types in parallel
  const [
    moodEntries,
    thoughtRecords,
    exerciseSessions,
    gratitudeEntries,
    symptomEntries,
    activityEntries,
    worrySessions,
    cognitiveEntries,
    comfortChallenges,
    dearManScripts,
    relationshipPies,
    boundaryAudits,
    innerChildLetters,
  ] = await Promise.all([
    // Mood entries (Awareness)
    supabase
      .from('mood_entries')
      .select('*')
      .eq('user_id', user.id)
      .gte('created_at', cutoffString)
      .order('recorded_at', { ascending: false }),
    
    // Thought records (Awareness)
    supabase
      .from('thought_records')
      .select('*')
      .eq('user_id', user.id)
      .gte('created_at', cutoffString)
      .order('recorded_at', { ascending: false }),
    
    // Exercise sessions (Emotional Regulation)
    supabase
      .from('exercise_sessions')
      .select('*')
      .eq('user_id', user.id)
      .gte('created_at', cutoffString)
      .order('completed_at', { ascending: false }),
    
    // Gratitude entries (Self-Compassion)
    supabase
      .from('gratitude_entries')
      .select('*')
      .eq('user_id', user.id)
      .gte('entry_date', cutoffDateString)
      .order('entry_date', { ascending: false }),
    
    // Symptom entries (Awareness)
    supabase
      .from('symptom_entries')
      .select('*')
      .eq('user_id', user.id)
      .gte('created_at', cutoffString)
      .order('recorded_at', { ascending: false }),
    
    // Activity entries (Awareness)
    supabase
      .from('activity_entries')
      .select('*')
      .eq('user_id', user.id)
      .gte('created_at', cutoffString)
      .order('start_time', { ascending: false }),
    
    // Worry sessions (Awareness)
    supabase
      .from('worry_sessions')
      .select('*')
      .eq('user_id', user.id)
      .gte('session_date', cutoffDateString)
      .order('session_date', { ascending: false }),
    
    // Cognitive entries (Cognitive Restructuring)
    supabase
      .from('cognitive_entries')
      .select('*')
      .eq('user_id', user.id)
      .gte('created_at', cutoffString)
      .order('created_at', { ascending: false }),
    
    // Comfort challenges (Exposure & Behavioral)
    supabase
      .from('comfort_challenges')
      .select('*')
      .eq('user_id', user.id)
      .gte('created_at', cutoffString)
      .order('created_at', { ascending: false }),
    
    // DEAR MAN scripts (Interpersonal)
    supabase
      .from('dear_man_scripts')
      .select('*')
      .eq('user_id', user.id)
      .gte('created_at', cutoffString)
      .order('created_at', { ascending: false }),
    
    // Relationship pies (Interpersonal)
    supabase
      .from('relationship_pies')
      .select('*')
      .eq('user_id', user.id)
      .gte('created_at', cutoffString)
      .order('created_at', { ascending: false }),
    
    // Boundary audits (Interpersonal)
    supabase
      .from('boundary_audits')
      .select('*')
      .eq('user_id', user.id)
      .gte('created_at', cutoffString)
      .order('created_at', { ascending: false }),
    
    // Inner child letters (Self-Compassion)
    supabase
      .from('inner_child_letters')
      .select('*')
      .eq('user_id', user.id)
      .gte('created_at', cutoffString)
      .order('created_at', { ascending: false }),
  ])

  // Process mood entries
  if (moodEntries.data) {
    for (const entry of moodEntries.data) {
      entries.push({
        id: entry.id,
        type: 'Mood Tracking',
        category: 'awareness',
        preview: `Mood: ${entry.mood_score}/10${entry.notes ? ` - ${entry.notes}` : ''}`,
        timestamp: new Date(entry.recorded_at || entry.created_at),
        tags: entry.tags || undefined,
        rawData: entry,
      })
    }
  }

  // Process thought records
  if (thoughtRecords.data) {
    for (const entry of thoughtRecords.data) {
      entries.push({
        id: entry.id,
        type: 'Thought Record',
        category: 'awareness',
        preview: `Situation: ${entry.triggering_event} - ${entry.emotion}`,
        timestamp: new Date(entry.recorded_at || entry.created_at),
        rawData: entry,
      })
    }
  }

  // Process exercise sessions
  if (exerciseSessions.data) {
    for (const entry of exerciseSessions.data) {
      const exerciseTypeLabels: Record<string, string> = {
        'box_breathing': 'Box Breathing',
        '54321_grounding': '5-4-3-2-1 Grounding',
        'tipp': 'TIPP Skills',
        'butterfly_hug': 'Butterfly Hug',
        'safe_place': 'Safe Place',
        'urge_surfing': 'Urge Surfing',
      }
      const label = exerciseTypeLabels[entry.exercise_type] || entry.exercise_type
      let preview = ''
      if (entry.mood_before && entry.mood_after) {
        preview = `Mood changed from ${entry.mood_before} to ${entry.mood_after}`
      } else if (entry.duration_seconds) {
        preview = `Duration: ${Math.round(entry.duration_seconds / 60)} minutes`
      } else {
        preview = 'Session completed'
      }
      if (entry.notes) {
        preview += ` - ${entry.notes}`
      }
      entries.push({
        id: entry.id,
        type: label,
        category: 'emotional-regulation',
        preview,
        timestamp: new Date(entry.completed_at || entry.created_at),
        rawData: entry,
      })
    }
  }

  // Process gratitude entries
  if (gratitudeEntries.data) {
    for (const entry of gratitudeEntries.data) {
      const items = [entry.item_1, entry.item_2, entry.item_3].filter(Boolean)
      entries.push({
        id: entry.id,
        type: 'Gratitude Journal',
        category: 'self-compassion',
        preview: items.map((item, i) => `${i + 1}. ${item}`).join(' '),
        timestamp: new Date(entry.entry_date + 'T12:00:00'),
        rawData: entry,
      })
    }
  }

  // Process symptom entries
  if (symptomEntries.data) {
    for (const entry of symptomEntries.data) {
      entries.push({
        id: entry.id,
        type: 'Symptom Diary',
        category: 'awareness',
        preview: `${entry.symptom_type}: Severity ${entry.severity}/10${entry.context ? ` - ${entry.context}` : ''}`,
        timestamp: new Date(entry.recorded_at || entry.created_at),
        tags: entry.triggers || undefined,
        rawData: entry,
      })
    }
  }

  // Process activity entries
  if (activityEntries.data) {
    for (const entry of activityEntries.data) {
      let preview = entry.activity_name
      if (entry.mood_before && entry.mood_after) {
        preview += ` - Mood: ${entry.mood_before} -> ${entry.mood_after}`
      }
      entries.push({
        id: entry.id,
        type: 'Activity Scheduling',
        category: 'awareness',
        preview,
        timestamp: new Date(entry.start_time),
        rawData: entry,
      })
    }
  }

  // Process worry sessions
  if (worrySessions.data) {
    for (const entry of worrySessions.data) {
      const worryCount = entry.worries_logged?.length || 0
      entries.push({
        id: entry.id,
        type: 'Worry Time',
        category: 'awareness',
        preview: `${worryCount} worries logged${entry.completed ? ' - Completed' : ''}`,
        timestamp: new Date(entry.session_date + 'T' + entry.scheduled_time),
        rawData: entry,
      })
    }
  }

  // Process cognitive entries
  if (cognitiveEntries.data) {
    for (const entry of cognitiveEntries.data) {
      const typeLabels: Record<string, string> = {
        'distortions': 'Cognitive Distortions',
        'fact-checking': 'Fact Checking',
        'double-standard': 'Double Standard',
        'cost-benefit': 'Cost-Benefit Analysis',
      }
      entries.push({
        id: entry.id,
        type: typeLabels[entry.entry_type] || entry.entry_type,
        category: 'cognitive-restructuring',
        preview: entry.original_thought,
        timestamp: new Date(entry.created_at),
        tags: entry.distortions_identified || undefined,
        rawData: entry,
      })
    }
  }

  // Process comfort challenges
  if (comfortChallenges.data) {
    for (const entry of comfortChallenges.data) {
      let preview = entry.challenge_description
      if (entry.completed) {
        preview += ' - Completed'
        if (entry.anxiety_before && entry.anxiety_after) {
          preview += ` (Anxiety: ${entry.anxiety_before} -> ${entry.anxiety_after})`
        }
      }
      entries.push({
        id: entry.id,
        type: 'Comfort Zone Challenge',
        category: 'exposure-behavioral',
        preview,
        timestamp: new Date(entry.completed_at || entry.created_at),
        rawData: entry,
      })
    }
  }

  // Process DEAR MAN scripts
  if (dearManScripts.data) {
    for (const entry of dearManScripts.data) {
      entries.push({
        id: entry.id,
        type: 'DEAR MAN Script',
        category: 'interpersonal',
        preview: `${entry.title}${entry.used ? ' - Used' : ''}`,
        timestamp: new Date(entry.used_at || entry.created_at),
        rawData: entry,
      })
    }
  }

  // Process relationship pies
  if (relationshipPies.data) {
    for (const entry of relationshipPies.data) {
      entries.push({
        id: entry.id,
        type: 'Relationship Pie',
        category: 'interpersonal',
        preview: entry.title,
        timestamp: new Date(entry.created_at),
        rawData: entry,
      })
    }
  }

  // Process boundary audits
  if (boundaryAudits.data) {
    for (const entry of boundaryAudits.data) {
      entries.push({
        id: entry.id,
        type: 'Boundary Audit',
        category: 'interpersonal',
        preview: `${entry.person_name} (${entry.relationship_type || 'Relationship'}) - ${entry.boundary_status}`,
        timestamp: new Date(entry.updated_at || entry.created_at),
        rawData: entry,
      })
    }
  }

  // Process inner child letters
  if (innerChildLetters.data) {
    for (const entry of innerChildLetters.data) {
      const ageText = entry.target_age ? `Letter to ${entry.target_age}-year-old self` : 'Letter to inner child'
      entries.push({
        id: entry.id,
        type: 'Inner Child Letter',
        category: 'self-compassion',
        preview: `${ageText} - ${entry.letter_content.substring(0, 50)}...`,
        timestamp: new Date(entry.created_at),
        tags: entry.emotions_felt || undefined,
        rawData: entry,
      })
    }
  }

  // Sort all entries by timestamp (most recent first)
  entries.sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime())

  return entries
}

// ============================================
// RECENT ACTIVITY (for Dashboard)
// ============================================

export interface RecentActivityEntry {
  id: string
  name: string
  type: string
  timestamp: Date
}

export async function getRecentActivity(limit: number = 5): Promise<RecentActivityEntry[]> {
  // Reuse getHistoryEntries with a 30-day window, then take the most recent entries
  const allEntries = await getHistoryEntries(30)
  
  return allEntries.slice(0, limit).map(entry => ({
    id: entry.id,
    name: entry.type,
    type: entry.category,
    timestamp: entry.timestamp,
  }))
}