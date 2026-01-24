'use client'

import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase/client'
import type { Database } from '@/lib/supabase/types'

type UserStreak = Database['public']['Tables']['user_streaks']['Row']

export function useStreak() {
  const [streak, setStreak] = useState<UserStreak | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchStreak = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return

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
    }

    fetchStreak()

    // Listen to streak changes
    const channel = supabase
      .channel('user_streaks_changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'user_streaks',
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
  }, [])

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
  }

  return {
    streak,
    loading,
    logActivity,
  }
}