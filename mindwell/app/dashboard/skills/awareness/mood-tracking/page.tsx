"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Slider } from "@/components/ui/slider"
import { Badge } from "@/components/ui/badge"
import { PageHeader } from "@/components/shared/page-header"
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts"
import { createMoodEntry, getMoodEntries, deleteMoodEntry, logActivity } from "@/hooks/use-entries"
import type { Database } from "@/lib/supabase/types"

const tags = ["Work", "Family", "Health", "Social", "Sleep", "Exercise", "Weather"]

function formatEntryDate(dateString: string | null) {
  if (!dateString) return ''
  
  const date = new Date(dateString)
  const now = new Date()
  const diffMs = now.getTime() - date.getTime()
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24))
  
  if (diffDays === 0) {
    return `Today, ${date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true })}`
  } else if (diffDays === 1) {
    return `Yesterday, ${date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true })}`
  } else if (diffDays < 7) {
    return `${diffDays} days ago`
  } else {
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
  }
}

function formatChartData(entries: Database['public']['Tables']['mood_entries']['Row'][]) {
  const last7Days = []
  const today = new Date()
  
  for (let i = 6; i >= 0; i--) {
    const date = new Date(today)
    date.setDate(date.getDate() - i)
    const dayName = date.toLocaleDateString('en-US', { weekday: 'short' })
    
    const dayEntries = entries.filter(entry => {
      const entryDate = new Date(entry.recorded_at || entry.created_at || '')
      return entryDate.toDateString() === date.toDateString()
    })
    
    const avgMood = dayEntries.length > 0 
      ? dayEntries.reduce((sum, entry) => sum + entry.mood_score, 0) / dayEntries.length
      : null
    
    last7Days.push({
      date: dayName,
      mood: avgMood || 0,
    })
  }
  
  return last7Days
}

export default function MoodTrackingPage() {
  const [mood, setMood] = useState([5])
  const [energy, setEnergy] = useState([5])
  const [anxiety, setAnxiety] = useState([5])
  const [selectedTags, setSelectedTags] = useState<string[]>([])
  const [notes, setNotes] = useState("")
  const [showAdditional, setShowAdditional] = useState(false)
  const [chartRange, setChartRange] = useState<"7" | "30" | "90">("7")
  const [entries, setEntries] = useState<Database['public']['Tables']['mood_entries']['Row'][]>([])
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    fetchEntries()
  }, [chartRange])

  const fetchEntries = async () => {
    try {
      const days = chartRange === "7" ? 7 : chartRange === "30" ? 30 : 90
      const data = await getMoodEntries(days)
      setEntries(data || [])
    } catch (error) {
      console.error('Error fetching entries:', error)
    }
  }

  const chartData = formatChartData(entries)

  const getMoodColor = (value: number) => {
    if (value <= 3) return "bg-red-500"
    if (value <= 5) return "bg-yellow-500"
    if (value <= 7) return "bg-emerald-400"
    return "bg-emerald-500"
  }

  const getMoodEmoji = (value: number) => {
    if (value <= 2) return "Very Low"
    if (value <= 4) return "Low"
    if (value <= 6) return "Neutral"
    if (value <= 8) return "Good"
    return "Great"
  }

  const toggleTag = (tag: string) => {
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    )
  }

  const handleSave = async () => {
    setLoading(true)
    
    // Create optimistic entry for immediate UI feedback
    const optimisticEntry: Database['public']['Tables']['mood_entries']['Row'] = {
      id: `temp-${Date.now()}`,
      user_id: '',
      mood_score: mood[0],
      energy_level: showAdditional ? energy[0] : null,
      anxiety_level: showAdditional ? anxiety[0] : null,
      notes: notes || null,
      tags: selectedTags.length > 0 ? selectedTags : null,
      recorded_at: new Date().toISOString(),
      created_at: new Date().toISOString(),
    }
    
    // Optimistically update UI
    setEntries(prev => [optimisticEntry, ...prev])
    
    // Reset form immediately for better UX
    setMood([5])
    setEnergy([5])
    setAnxiety([5])
    setSelectedTags([])
    setNotes("")
    setShowAdditional(false)
    
    try {
      const savedEntry = await createMoodEntry({
        mood_score: optimisticEntry.mood_score,
        energy_level: optimisticEntry.energy_level ?? undefined,
        anxiety_level: optimisticEntry.anxiety_level ?? undefined,
        notes: optimisticEntry.notes ?? undefined,
        tags: optimisticEntry.tags ?? undefined,
      })

      // Replace optimistic entry with real entry from server
      setEntries(prev => prev.map(e => 
        e.id === optimisticEntry.id ? savedEntry : e
      ))

      // Log activity for streak tracking (don't await, fire and forget)
      logActivity('awareness', 'mood_tracking').catch(console.error)
    } catch (error) {
      // Remove optimistic entry on error
      setEntries(prev => prev.filter(e => e.id !== optimisticEntry.id))
      console.error('Error saving mood entry:', error instanceof Error ? error.message : error)
    } finally {
      setLoading(false)
    }
  }

  const handleDeleteEntry = async (id: string) => {
    try {
      await deleteMoodEntry(id)
      await fetchEntries()
    } catch (error) {
      console.error('Error deleting entry:', error)
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Mood Tracking"
        subtitle="Daily mood charting on a 1-10 scale"
        backHref="/dashboard/skills/awareness"
      />

      {/* Quick Mood Entry */}
      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <h2 className="font-semibold text-gray-900 mb-6">How are you feeling?</h2>

        {/* Mood Slider */}
        <div className="text-center mb-8">
          <div
            className={`w-24 h-24 rounded-full mx-auto mb-4 flex items-center justify-center text-white text-3xl font-bold transition-colors ${getMoodColor(mood[0])}`}
          >
            {mood[0]}
          </div>
          <p className="text-lg font-medium text-gray-900">{getMoodEmoji(mood[0])}</p>
        </div>

        <div className="mb-6">
          <Slider
            value={mood}
            onValueChange={setMood}
            min={1}
            max={10}
            step={1}
          />
          <div className="flex justify-between text-xs text-gray-500 mt-2">
            <span>Very Low</span>
            <span>Very High</span>
          </div>
        </div>

        {/* Additional Metrics Toggle */}
        <button
          className="text-sm text-emerald-600 hover:text-emerald-700 mb-4"
          onClick={() => setShowAdditional(!showAdditional)}
        >
          {showAdditional ? "Hide" : "Show"} additional metrics
        </button>

        {showAdditional && (
          <div className="space-y-4 mb-6 pt-4 border-t border-gray-100">
            <div>
              <Label>Energy Level: {energy[0]}/10</Label>
              <Slider
                value={energy}
                onValueChange={setEnergy}
                min={1}
                max={10}
                step={1}
                className="mt-2"
              />
            </div>
            <div>
              <Label>Anxiety Level: {anxiety[0]}/10</Label>
              <Slider
                value={anxiety}
                onValueChange={setAnxiety}
                min={1}
                max={10}
                step={1}
                className="mt-2"
              />
            </div>
          </div>
        )}

        {/* Tags */}
        <div className="mb-6">
          <Label className="mb-2 block">What influenced your mood?</Label>
          <div className="flex flex-wrap gap-2">
            {tags.map((tag) => (
              <Badge
                key={tag}
                variant={selectedTags.includes(tag) ? "default" : "outline"}
                className={`cursor-pointer transition-colors ${
                  selectedTags.includes(tag)
                    ? "bg-emerald-600 hover:bg-emerald-700"
                    : "hover:bg-gray-100"
                }`}
                onClick={() => toggleTag(tag)}
              >
                {tag}
              </Badge>
            ))}
          </div>
        </div>

        {/* Notes */}
        <div className="mb-6">
          <Label>Additional notes (optional)</Label>
          <Textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Any additional notes..."
            className="mt-2"
            rows={3}
          />
        </div>

        <Button
          onClick={handleSave}
          disabled={loading}
          className="w-full bg-emerald-600 hover:bg-emerald-700"
        >
          {loading ? 'Saving...' : 'Log Mood'}
        </Button>
      </div>

      {/* Mood History Chart */}
      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-semibold text-gray-900">Mood History</h2>
          <div className="flex gap-2">
            {(["7", "30", "90"] as const).map((range) => (
              <Button
                key={range}
                variant={chartRange === range ? "default" : "outline"}
                size="sm"
                onClick={() => setChartRange(range)}
                className={chartRange === range ? "bg-emerald-600 hover:bg-emerald-700" : ""}
              >
                {range}d
              </Button>
            ))}
          </div>
        </div>

        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis dataKey="date" stroke="#9ca3af" fontSize={12} />
              <YAxis domain={[0, 10]} stroke="#9ca3af" fontSize={12} />
              <Tooltip />
              <Line
                type="monotone"
                dataKey="mood"
                stroke="#10b981"
                strokeWidth={2}
                dot={{ fill: "#10b981", strokeWidth: 2 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Recent Entries */}
      <div>
        <h2 className="font-semibold text-gray-900 mb-4">Recent Entries</h2>
        <div className="space-y-3">
          {entries.map((entry) => (
            <div
              key={entry.id}
              className="bg-white rounded-xl border border-gray-200 p-4"
            >
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-3">
                  <div
                    className={`w-10 h-10 rounded-full flex items-center justify-center text-white font-bold ${getMoodColor(entry.mood_score)}`}
                  >
                    {entry.mood_score}
                  </div>
                  <div>
                    <p className="font-medium text-gray-900">
                      {getMoodEmoji(entry.mood_score)}
                    </p>
                    <div className="flex gap-1.5 mt-1">
                      {entry.tags?.map((tag) => (
                        <Badge key={tag} variant="secondary" className="text-xs">
                          {tag}
                        </Badge>
                      ))}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-sm text-gray-500">{formatEntryDate(entry.recorded_at || entry.created_at)}</span>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-6 w-6 text-gray-400 hover:text-red-500"
                    onClick={() => handleDeleteEntry(entry.id)}
                  >
                    ×
                  </Button>
                </div>
              </div>
              {entry.notes && (
                <p className="text-sm text-gray-600 mt-2">{entry.notes}</p>
              )}
            </div>
          ))}
          {entries.length === 0 && (
            <div className="bg-white rounded-xl border border-gray-200 p-8 text-center text-gray-500">
              No mood entries yet. Start by logging your first mood above.
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
