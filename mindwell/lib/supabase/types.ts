export type Database = {
  public: {
    Tables: {
      activity_entries: {
        Row: {
          activity_name: string
          activity_type: string | null
          created_at: string | null
          end_time: string | null
          id: string
          mood_after: number | null
          mood_before: number | null
          notes: string | null
          start_time: string
          user_id: string
        }
        Insert: {
          activity_name: string
          activity_type?: string | null
          created_at?: string | null
          end_time?: string | null
          id?: string
          mood_after?: number | null
          mood_before?: number | null
          notes?: string | null
          start_time: string
          user_id: string
        }
        Update: {
          activity_name?: string
          activity_type?: string | null
          created_at?: string | null
          end_time?: string | null
          id?: string
          mood_after?: number | null
          mood_before?: number | null
          notes?: string | null
          start_time?: string
          user_id?: string
        }
      }
      boundary_audits: {
        Row: {
          action_items: string[] | null
          boundary_status: string
          created_at: string | null
          id: string
          person_name: string
          relationship_type: string | null
          specific_boundaries: string[] | null
          updated_at: string | null
          user_id: string
        }
        Insert: {
          action_items?: string[] | null
          boundary_status: string
          created_at?: string | null
          id?: string
          person_name: string
          relationship_type?: string | null
          specific_boundaries?: string[] | null
          updated_at?: string | null
          user_id: string
        }
        Update: {
          action_items?: string[] | null
          boundary_status?: string
          created_at?: string | null
          id?: string
          person_name?: string
          relationship_type?: string | null
          specific_boundaries?: string[] | null
          updated_at?: string | null
          user_id?: string
        }
      }
      cognitive_entries: {
        Row: {
          balanced_thought: string | null
          belief_after: number | null
          belief_before: number | null
          cons: string[] | null
          created_at: string | null
          decision: string | null
          distortions_identified: string[] | null
          entry_type: string
          evidence_against: string[] | null
          evidence_for: string[] | null
          friend_advice: string | null
          id: string
          original_thought: string
          pros: string[] | null
          user_id: string
        }
        Insert: {
          balanced_thought?: string | null
          belief_after?: number | null
          belief_before?: number | null
          cons?: string[] | null
          created_at?: string | null
          decision?: string | null
          distortions_identified?: string[] | null
          entry_type: string
          evidence_against?: string[] | null
          evidence_for?: string[] | null
          friend_advice?: string | null
          id?: string
          original_thought: string
          pros?: string[] | null
          user_id: string
        }
        Update: {
          balanced_thought?: string | null
          belief_after?: number | null
          belief_before?: number | null
          cons?: string[] | null
          created_at?: string | null
          decision?: string | null
          distortions_identified?: string[] | null
          entry_type?: string
          evidence_against?: string[] | null
          evidence_for?: string[] | null
          friend_advice?: string | null
          id?: string
          original_thought?: string
          pros?: string[] | null
          user_id?: string
        }
      }
      comfort_challenges: {
        Row: {
          anxiety_after: number | null
          anxiety_before: number | null
          challenge_description: string
          completed: boolean | null
          completed_at: string | null
          created_at: string | null
          id: string
          reflection: string | null
          user_id: string
        }
        Insert: {
          anxiety_after?: number | null
          anxiety_before?: number | null
          challenge_description: string
          completed?: boolean | null
          completed_at?: string | null
          created_at?: string | null
          id?: string
          reflection?: string | null
          user_id: string
        }
        Update: {
          anxiety_after?: number | null
          anxiety_before?: number | null
          challenge_description?: string
          completed?: boolean | null
          completed_at?: string | null
          created_at?: string | null
          id?: string
          reflection?: string | null
          user_id?: string
        }
      }
      daily_activity_log: {
        Row: {
          activity_date: string
          created_at: string | null
          exercise_type: string
          id: string
          skill_category: string
          user_id: string
        }
        Insert: {
          activity_date: string
          created_at?: string | null
          exercise_type: string
          id?: string
          skill_category: string
          user_id: string
        }
        Update: {
          activity_date?: string
          created_at?: string | null
          exercise_type?: string
          id?: string
          skill_category?: string
          user_id?: string
        }
      }
      dear_man_scripts: {
        Row: {
          appear_confident: string | null
          assert_text: string | null
          created_at: string | null
          describe_text: string | null
          express_text: string | null
          id: string
          mindful_notes: string | null
          negotiate_text: string | null
          outcome_notes: string | null
          reinforce_text: string | null
          situation_context: string | null
          title: string
          used: boolean | null
          used_at: string | null
          user_id: string
        }
        Insert: {
          appear_confident?: string | null
          assert_text?: string | null
          created_at?: string | null
          describe_text?: string | null
          express_text?: string | null
          id?: string
          mindful_notes?: string | null
          negotiate_text?: string | null
          outcome_notes?: string | null
          reinforce_text?: string | null
          situation_context?: string | null
          title: string
          used?: boolean | null
          used_at?: string | null
          user_id: string
        }
        Update: {
          appear_confident?: string | null
          assert_text?: string | null
          created_at?: string | null
          describe_text?: string | null
          express_text?: string | null
          id?: string
          mindful_notes?: string | null
          negotiate_text?: string | null
          outcome_notes?: string | null
          reinforce_text?: string | null
          situation_context?: string | null
          title?: string
          used?: boolean | null
          used_at?: string | null
          user_id?: string
        }
      }
      exercise_sessions: {
        Row: {
          completed_at: string | null
          created_at: string | null
          duration_seconds: number | null
          exercise_type: string
          id: string
          metadata: Json | null
          mood_after: number | null
          mood_before: number | null
          notes: string | null
          user_id: string
        }
        Insert: {
          completed_at?: string | null
          created_at?: string | null
          duration_seconds?: number | null
          exercise_type: string
          id?: string
          metadata?: Json | null
          mood_after?: number | null
          mood_before?: number | null
          notes?: string | null
          user_id: string
        }
        Update: {
          completed_at?: string | null
          created_at?: string | null
          duration_seconds?: number | null
          exercise_type?: string
          id?: string
          metadata?: Json | null
          mood_after?: number | null
          mood_before?: number | null
          notes?: string | null
          user_id?: string
        }
      }
      fear_ladder_items: {
        Row: {
          actual_fear_level: number | null
          attempted: boolean | null
          attempted_at: string | null
          created_at: string | null
          fear_level: number
          id: string
          ladder_id: string
          notes: string | null
          position: number
          situation: string
        }
        Insert: {
          actual_fear_level?: number | null
          attempted?: boolean | null
          attempted_at?: string | null
          created_at?: string | null
          fear_level: number
          id?: string
          ladder_id: string
          notes?: string | null
          position: number
          situation: string
        }
        Update: {
          actual_fear_level?: number | null
          attempted?: boolean | null
          attempted_at?: string | null
          created_at?: string | null
          fear_level?: number
          id?: string
          ladder_id?: string
          notes?: string | null
          position?: number
          situation?: string
        }
      }
      fear_ladders: {
        Row: {
          created_at: string | null
          description: string | null
          id: string
          is_active: boolean | null
          title: string
          updated_at: string | null
          user_id: string
        }
        Insert: {
          created_at?: string | null
          description?: string | null
          id?: string
          is_active?: boolean | null
          title: string
          updated_at?: string | null
          user_id: string
        }
        Update: {
          created_at?: string | null
          description?: string | null
          id?: string
          is_active?: boolean | null
          title?: string
          updated_at?: string | null
          user_id?: string
        }
      }
      gratitude_entries: {
        Row: {
          additional_notes: string | null
          created_at: string | null
          entry_date: string
          id: string
          item_1: string
          item_2: string | null
          item_3: string | null
          user_id: string
        }
        Insert: {
          additional_notes?: string | null
          created_at?: string | null
          entry_date: string
          id?: string
          item_1: string
          item_2?: string | null
          item_3?: string | null
          user_id: string
        }
        Update: {
          additional_notes?: string | null
          created_at?: string | null
          entry_date?: string
          id?: string
          item_1?: string
          item_2?: string | null
          item_3?: string | null
          user_id?: string
        }
      }
      inner_child_letters: {
        Row: {
          created_at: string | null
          emotions_felt: string[] | null
          id: string
          letter_content: string
          target_age: number | null
          user_id: string
        }
        Insert: {
          created_at?: string | null
          emotions_felt?: string[] | null
          id?: string
          letter_content: string
          target_age?: number | null
          user_id: string
        }
        Update: {
          created_at?: string | null
          emotions_felt?: string[] | null
          id?: string
          letter_content?: string
          target_age?: number | null
          user_id?: string
        }
      }
      mood_entries: {
        Row: {
          anxiety_level: number | null
          created_at: string | null
          energy_level: number | null
          id: string
          mood_score: number
          notes: string | null
          recorded_at: string | null
          tags: string[] | null
          user_id: string
        }
        Insert: {
          anxiety_level?: number | null
          created_at?: string | null
          energy_level?: number | null
          id?: string
          mood_score: number
          notes?: string | null
          recorded_at?: string | null
          tags?: string[] | null
          user_id: string
        }
        Update: {
          anxiety_level?: number | null
          created_at?: string | null
          energy_level?: number | null
          id?: string
          mood_score?: number
          notes?: string | null
          recorded_at?: string | null
          tags?: string[] | null
          user_id?: string
        }
      }
      profiles: {
        Row: {
          audio_enabled: boolean | null
          avatar_url: string | null
          created_at: string | null
          display_name: string | null
          id: string
          timezone: string | null
          updated_at: string | null
        }
        Insert: {
          audio_enabled?: boolean | null
          avatar_url?: string | null
          created_at?: string | null
          display_name?: string | null
          id: string
          timezone?: string | null
          updated_at?: string | null
        }
        Update: {
          audio_enabled?: boolean | null
          avatar_url?: string | null
          created_at?: string | null
          display_name?: string | null
          id?: string
          timezone?: string | null
          updated_at?: string | null
        }
      }
      relationship_pies: {
        Row: {
          created_at: string | null
          current_priorities: Json
          desired_priorities: Json
          id: string
          reflection: string | null
          title: string
          user_id: string
        }
        Insert: {
          created_at?: string | null
          current_priorities: Json
          desired_priorities: Json
          id?: string
          reflection?: string | null
          title: string
          user_id: string
        }
        Update: {
          created_at?: string | null
          current_priorities?: Json
          desired_priorities?: Json
          id?: string
          reflection?: string | null
          title?: string
          user_id?: string
        }
      }
      saved_insights: {
        Row: {
          id: string
          user_id: string
          content: string
          source: string
          created_at: string | null
        }
        Insert: {
          id?: string
          user_id: string
          content: string
          source?: string
          created_at?: string | null
        }
        Update: {
          id?: string
          user_id?: string
          content?: string
          source?: string
          created_at?: string | null
        }
      }
      self_care_menus: {
        Row: {
          appetizers: string[]
          created_at: string | null
          desserts: string[]
          entrees: string[]
          id: string
          updated_at: string | null
          user_id: string
        }
        Insert: {
          appetizers: string[]
          created_at?: string | null
          desserts: string[]
          entrees: string[]
          id?: string
          updated_at?: string | null
          user_id: string
        }
        Update: {
          appetizers?: string[]
          created_at?: string | null
          desserts?: string[]
          entrees?: string[]
          id?: string
          updated_at?: string | null
          user_id?: string
        }
      }
      symptom_entries: {
        Row: {
          context: string | null
          created_at: string | null
          duration_minutes: number | null
          id: string
          physical_sensations: string[] | null
          recorded_at: string | null
          severity: number
          symptom_type: string
          triggers: string[] | null
          user_id: string
        }
        Insert: {
          context?: string | null
          created_at?: string | null
          duration_minutes?: number | null
          id?: string
          physical_sensations?: string[] | null
          recorded_at?: string | null
          severity: number
          symptom_type: string
          triggers?: string[] | null
          user_id: string
        }
        Update: {
          context?: string | null
          created_at?: string | null
          duration_minutes?: number | null
          id?: string
          physical_sensations?: string[] | null
          recorded_at?: string | null
          severity?: number
          symptom_type?: string
          triggers?: string[] | null
          user_id?: string
        }
      }
      thought_records: {
        Row: {
          alternative_thought: string | null
          automatic_thought: string
          behavior: string | null
          created_at: string | null
          emotion: string
          emotion_intensity: number | null
          id: string
          outcome: string | null
          recorded_at: string | null
          triggering_event: string
          user_id: string
        }
        Insert: {
          alternative_thought?: string | null
          automatic_thought: string
          behavior?: string | null
          created_at?: string | null
          emotion: string
          emotion_intensity?: number | null
          id?: string
          outcome?: string | null
          recorded_at?: string | null
          triggering_event: string
          user_id: string
        }
        Update: {
          alternative_thought?: string | null
          automatic_thought?: string
          behavior?: string | null
          created_at?: string | null
          emotion?: string
          emotion_intensity?: number | null
          id?: string
          outcome?: string | null
          recorded_at?: string | null
          triggering_event?: string
          user_id?: string
        }
      }
      user_streaks: {
        Row: {
          created_at: string | null
          current_streak: number | null
          id: string
          last_activity_date: string | null
          longest_streak: number | null
          updated_at: string | null
          user_id: string
        }
        Insert: {
          created_at?: string | null
          current_streak?: number | null
          id?: string
          last_activity_date?: string | null
          longest_streak?: number | null
          updated_at?: string | null
          user_id: string
        }
        Update: {
          created_at?: string | null
          current_streak?: number | null
          id?: string
          last_activity_date?: string | null
          longest_streak?: number | null
          updated_at?: string | null
          user_id?: string
        }
      }
      user_values: {
        Row: {
          created_at: string | null
          id: string
          notes: string | null
          rank: number
          updated_at: string | null
          user_id: string
          value_name: string
        }
        Insert: {
          created_at?: string | null
          id?: string
          notes?: string | null
          rank: number
          updated_at?: string | null
          user_id: string
          value_name: string
        }
        Update: {
          created_at?: string | null
          id?: string
          notes?: string | null
          rank?: number
          updated_at?: string | null
          user_id?: string
          value_name?: string
        }
      }
      worry_sessions: {
        Row: {
          completed: boolean | null
          created_at: string | null
          duration_minutes: number | null
          id: string
          resolution_notes: string | null
          scheduled_time: string
          session_date: string
          user_id: string
          worries_logged: string[] | null
        }
        Insert: {
          completed?: boolean | null
          created_at?: string | null
          duration_minutes?: number | null
          id?: string
          resolution_notes?: string | null
          scheduled_time: string
          session_date: string
          user_id: string
          worries_logged?: string[] | null
        }
        Update: {
          completed?: boolean | null
          created_at?: string | null
          duration_minutes?: number | null
          id?: string
          resolution_notes?: string | null
          scheduled_time?: string
          session_date?: string
          user_id?: string
          worries_logged?: string[] | null
        }
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      delete_user_account: { Args: never; Returns: undefined }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]