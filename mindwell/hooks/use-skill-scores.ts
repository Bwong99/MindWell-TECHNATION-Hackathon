'use client'

import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase/client'
import type { Database } from '@/lib/supabase/types'

interface SkillScores {
  awareness: number
  emotionalRegulation: number
  cognitiveRestructuring: number
  exposure: number
  interpersonal: number
  selfCompassion: number
}

export function useSkillScores(days: number = 30) {
  const [scores, setScores] = useState<SkillScores>({
    awareness: 0,
    emotionalRegulation: 0,
    cognitiveRestructuring: 0,
    exposure: 0,
    interpersonal: 0,
    selfCompassion: 0,
  })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchSkillScores = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return

      const cutoffDate = new Date()
      cutoffDate.setDate(cutoffDate.getDate() - days)
      const cutoffString = cutoffDate.toISOString()

      // Fetch data from all relevant tables
      const [
        moodEntries,
        thoughtRecords,
        activityEntries,
        worrySessions,
        symptomEntries,
        exerciseSessions,
        cognitiveEntries,
        fearLadderItems,
        comfortChallenges,
        dearManScripts,
        relationshipPies,
        boundaryAudits,
        userValues,
        innerChildLetters,
        gratitudeEntries,
        selfCareMenus,
      ] = await Promise.all([
        supabase
          .from('mood_entries')
          .select('id')
          .eq('user_id', user.id)
          .gte('created_at', cutoffString),
        supabase
          .from('thought_records')
          .select('id')
          .eq('user_id', user.id)
          .gte('created_at', cutoffString),
        supabase
          .from('activity_entries')
          .select('id')
          .eq('user_id', user.id)
          .gte('created_at', cutoffString),
        supabase
          .from('worry_sessions')
          .select('id')
          .eq('user_id', user.id)
          .gte('created_at', cutoffString),
        supabase
          .from('symptom_entries')
          .select('id')
          .eq('user_id', user.id)
          .gte('created_at', cutoffString),
        supabase
          .from('exercise_sessions')
          .select('id, exercise_type')
          .eq('user_id', user.id)
          .gte('created_at', cutoffString),
        supabase
          .from('cognitive_entries')
          .select('id')
          .eq('user_id', user.id)
          .gte('created_at', cutoffString),
        supabase
          .from('fear_ladder_items')
          .select('id, attempted')
          .eq('user_id', user.id) // This will be handled by RLS
          .gte('created_at', cutoffString),
        supabase
          .from('comfort_challenges')
          .select('id, completed')
          .eq('user_id', user.id)
          .gte('created_at', cutoffString),
        supabase
          .from('dear_man_scripts')
          .select('id')
          .eq('user_id', user.id)
          .gte('created_at', cutoffString),
        supabase
          .from('relationship_pies')
          .select('id')
          .eq('user_id', user.id)
          .gte('created_at', cutoffString),
        supabase
          .from('boundary_audits')
          .select('id')
          .eq('user_id', user.id)
          .gte('created_at', cutoffString),
        supabase
          .from('user_values')
          .select('id')
          .eq('user_id', user.id)
          .gte('created_at', cutoffString),
        supabase
          .from('inner_child_letters')
          .select('id')
          .eq('user_id', user.id)
          .gte('created_at', cutoffString),
        supabase
          .from('gratitude_entries')
          .select('id')
          .eq('user_id', user.id)
          .gte('created_at', cutoffString),
        supabase
          .from('self_care_menus')
          .select('id')
          .eq('user_id', user.id)
          .gte('created_at', cutoffString),
      ])

      // Calculate scores
      // Match exercise types that are saved by the emotional regulation exercises
      // These include variations like "Box Breathing", "Grounding 5-4-3-2-1", "TIPP temperature", etc.
      const emotionalExercisePatterns = [
        'box_breathing', 'box breathing',
        '54321_grounding', 'grounding 5-4-3-2-1', 'grounding',
        'tipp',
        'butterfly_hug', 'butterfly hug',
        'safe_place', 'safe place',
        'urge_surfing', 'urge surfing'
      ]
      const emotionalSessions = exerciseSessions.data?.filter(s => {
        const exerciseTypeLower = s.exercise_type.toLowerCase()
        return emotionalExercisePatterns.some(pattern => exerciseTypeLower.includes(pattern))
      }) || []
      const attemptedFearItems = fearLadderItems.data?.filter(item => item.attempted) || []
      const completedChallenges = comfortChallenges.data?.filter(challenge => challenge.completed) || []

      const newScores: SkillScores = {
        awareness: (moodEntries.data?.length || 0) + 
                 (thoughtRecords.data?.length || 0) + 
                 (activityEntries.data?.length || 0) + 
                 (worrySessions.data?.length || 0) + 
                 (symptomEntries.data?.length || 0),
        emotionalRegulation: emotionalSessions.length,
        cognitiveRestructuring: cognitiveEntries.data?.length || 0,
        exposure: attemptedFearItems.length + completedChallenges.length,
        interpersonal: (dearManScripts.data?.length || 0) + 
                    (relationshipPies.data?.length || 0) + 
                    (boundaryAudits.data?.length || 0),
        selfCompassion: (userValues.data?.length || 0) + 
                       (innerChildLetters.data?.length || 0) + 
                       (gratitudeEntries.data?.length || 0) + 
                       (selfCareMenus.data?.length || 0),
      }

      // Cap scores at 50 (max bounds per architecture.md)
      // Each activity counts as 1, capped at 50 for each category
      const MAX_SCORE = 50
      const cappedScores: SkillScores = {
        awareness: Math.min(newScores.awareness, MAX_SCORE),
        emotionalRegulation: Math.min(newScores.emotionalRegulation, MAX_SCORE),
        cognitiveRestructuring: Math.min(newScores.cognitiveRestructuring, MAX_SCORE),
        exposure: Math.min(newScores.exposure, MAX_SCORE),
        interpersonal: Math.min(newScores.interpersonal, MAX_SCORE),
        selfCompassion: Math.min(newScores.selfCompassion, MAX_SCORE),
      }

      setScores(cappedScores)
      setLoading(false)
    }

    fetchSkillScores()
  }, [days])

  return {
    scores,
    loading,
  }
}