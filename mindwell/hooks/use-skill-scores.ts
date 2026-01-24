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
      const emotionalExerciseTypes = ['box_breathing', '54321_grounding', 'tipp', 'butterfly_hug', 'safe_place', 'urge_surfing']
      const emotionalSessions = exerciseSessions.data?.filter(s => emotionalExerciseTypes.includes(s.exercise_type)) || []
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

      // Normalize scores to 0-100 scale
      const maxScore = Math.max(...Object.values(newScores), 1)
      const normalizedScores: SkillScores = {
        awareness: Math.round((newScores.awareness / maxScore) * 100),
        emotionalRegulation: Math.round((newScores.emotionalRegulation / maxScore) * 100),
        cognitiveRestructuring: Math.round((newScores.cognitiveRestructuring / maxScore) * 100),
        exposure: Math.round((newScores.exposure / maxScore) * 100),
        interpersonal: Math.round((newScores.interpersonal / maxScore) * 100),
        selfCompassion: Math.round((newScores.selfCompassion / maxScore) * 100),
      }

      setScores(normalizedScores)
      setLoading(false)
    }

    fetchSkillScores()
  }, [days])

  return {
    scores,
    loading,
  }
}