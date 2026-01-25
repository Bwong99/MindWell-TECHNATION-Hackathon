'use client'

import { useEffect, useState, useCallback } from 'react'
import { supabase } from '@/lib/supabase/client'
import type { Database } from '@/lib/supabase/types'

type UserStreak = Database['public']['Tables']['user_streaks']['Row']

export function useStreak() {
  const [streak, setStreak] = useState<UserStreak | null>(null)
  const [loading, setLoading] = useState(true)
  const [userId, setUserId] = useState<string | null>(null)

  const fetchStreak = useCallback(async () => {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
      setLoading(false)
      return
    }

    setUserId(user.id)

    const { data, error } = await supabase
      .from('user_streaks')
      .select('*')
      .eq('user_id', user.id)
      .single()

    if (error && error.code !== 'PGRST116') { // Not found is ok
      console.error('Error fetching streak:', error)
    }

    setStreak(data)
    setLoading(false)
  }, [])

  useEffect(() => {
    fetchStreak()
  }, [fetchStreak])

  // Set up realtime subscription only after we have the userId
  useEffect(() => {
    if (!userId) return

    // Listen to streak changes for this specific user
    const channel = supabase
      .channel(`user_streaks_${userId}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'user_streaks',
          filter: `user_id=eq.${userId}`,
        },
        (payload) => {
          if (payload.eventType === 'UPDATE' || payload.eventType === 'INSERT') {
            setStreak(payload.new as UserStreak)
          }
        }
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [userId])

  const logActivity = async (skillCategory: string, exerciseType: string) => {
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

    if (error) {
      console.error('Error logging activity:', error.message)
      throw new Error(`Failed to log activity: ${error.message}`)
    }

    // Refetch streak to ensure we have the latest data
    // (the trigger should update it, but this ensures UI consistency)
    await fetchStreak()
  }

  return {
    streak,
    loading,
    logActivity,
    refetch: fetchStreak,
  }
}