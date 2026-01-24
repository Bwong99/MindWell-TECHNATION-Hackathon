export const SKILL_CATEGORIES = {
  AWARENESS: 'awareness',
  EMOTIONAL_REGULATION: 'emotional_regulation',
  COGNITIVE_RESTRUCTURING: 'cognitive_restructuring',
  EXPOSURE: 'exposure',
  INTERPERSONAL: 'interpersonal',
  SELF_COMPASSION: 'self_compassion',
} as const;

export const EXERCISE_TYPES = {
  // Awareness
  THOUGHT_RECORDS: 'thought_records',
  MOOD_TRACKING: 'mood_tracking',
  ACTIVITY_SCHEDULING: 'activity_scheduling',
  WORRY_TIME: 'worry_time',
  SYMPTOM_DIARY: 'symptom_diary',
  
  // Emotional Regulation
  BOX_BREATHING: 'box_breathing',
  GROUNDING_54321: '54321_grounding',
  TIPP_SKILLS: 'tipp',
  BUTTERFLY_HUG: 'butterfly_hug',
  SAFE_PLACE: 'safe_place',
  URGE_SURFING: 'urge_surfing',
  
  // Cognitive Restructuring
  COGNITIVE_DISTORTIONS: 'cognitive_distortions',
  FACT_CHECKING: 'fact_checking',
  DOUBLE_STANDARD: 'double_standard',
  COST_BENEFIT: 'cost_benefit',
  
  // Exposure
  FEAR_HIERARCHY: 'fear_hierarchy',
  COMFORT_ZONE: 'comfort_zone',
  
  // Interpersonal
  DEAR_MAN: 'dear_man',
  RELATIONSHIP_PIE: 'relationship_pie',
  BOUNDARY_AUDITS: 'boundary_audits',
  
  // Self-Compassion
  VALUES_SORT: 'values_sort',
  INNER_CHILD_LETTER: 'inner_child_letter',
  GRATITUDE_JOURNAL: 'gratitude_journal',
  SELF_CARE_MENU: 'self_care_menu',
} as const;