"use client"

import { useState, useEffect } from "react"
import { Plus, ArrowUp, ArrowDown, Minus, Trash2, Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Slider } from "@/components/ui/slider"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { PageHeader } from "@/components/shared/page-header"
import {
  createActivityEntry,
  getActivityEntries,
  deleteActivityEntry,
  logActivity,
} from "@/hooks/use-entries"

const activityTypes = [
  { value: "mastery", label: "Mastery", description: "Skill-building, accomplishments", color: "bg-blue-500" },
  { value: "pleasure", label: "Pleasure", description: "Enjoyable activities", color: "bg-green-500" },
  { value: "necessary", label: "Necessary", description: "Required tasks", color: "bg-gray-500" },
]

interface Activity {
  id: string
  activity_name: string
  activity_type: string | null
  start_time: string
  end_time: string | null
  mood_before: number | null
  mood_after: number | null
  notes: string | null
}

// Helper to format time from ISO string to HH:MM
function formatTimeFromISO(isoString: string): string {
  const date = new Date(isoString)
  return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", hour12: false })
}

// Helper to create ISO datetime from time string (HH:MM)
function createISOFromTime(timeString: string): string {
  const today = new Date()
  const [hours, minutes] = timeString.split(":")
  today.setHours(parseInt(hours), parseInt(minutes), 0, 0)
  return today.toISOString()
}

export default function ActivitySchedulingPage() {
  const [activities, setActivities] = useState<Activity[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [showForm, setShowForm] = useState(false)
  const [formData, setFormData] = useState({
    name: "",
    type: "",
    startTime: "",
    endTime: "",
    moodBefore: [5],
    moodAfter: [5],
    notes: "",
  })

  // Fetch entries on mount
  useEffect(() => {
    async function fetchActivities() {
      try {
        const data = await getActivityEntries(30)
        setActivities(data as Activity[])
      } catch (error) {
        console.error("Failed to fetch activities:", error)
      } finally {
        setIsLoading(false)
      }
    }
    fetchActivities()
  }, [])

  const getMoodChange = (before: number, after: number) => {
    const diff = after - before
    if (diff > 0) return { icon: ArrowUp, color: "text-green-500", label: `+${diff}` }
    if (diff < 0) return { icon: ArrowDown, color: "text-red-500", label: `${diff}` }
    return { icon: Minus, color: "text-gray-400", label: "0" }
  }

  const getTypeColor = (type: string) => {
    return activityTypes.find((t) => t.value === type)?.color || "bg-gray-500"
  }

  const handleSave = async () => {
    if (!formData.name || !formData.type || !formData.startTime) return

    setIsSaving(true)

    // Create optimistic entry
    const optimisticEntry: Activity = {
      id: `temp-${Date.now()}`,
      activity_name: formData.name,
      activity_type: formData.type,
      start_time: createISOFromTime(formData.startTime),
      end_time: formData.endTime ? createISOFromTime(formData.endTime) : null,
      mood_before: formData.moodBefore[0],
      mood_after: formData.moodAfter[0],
      notes: formData.notes || null,
    }

    // Add optimistic entry and sort
    setActivities(prev =>
      [...prev, optimisticEntry].sort((a, b) => a.start_time.localeCompare(b.start_time))
    )
    setShowForm(false)

    // Reset form
    setFormData({
      name: "",
      type: "",
      startTime: "",
      endTime: "",
      moodBefore: [5],
      moodAfter: [5],
      notes: "",
    })

    try {
      // Save to database
      const savedEntry = await createActivityEntry({
        activity_name: optimisticEntry.activity_name,
        activity_type: optimisticEntry.activity_type ?? undefined,
        start_time: optimisticEntry.start_time,
        end_time: optimisticEntry.end_time ?? undefined,
        mood_before: optimisticEntry.mood_before ?? undefined,
        mood_after: optimisticEntry.mood_after ?? undefined,
        notes: optimisticEntry.notes ?? undefined,
      })

      // Replace optimistic entry with real entry
      setActivities(prev =>
        prev.map(a => a.id === optimisticEntry.id ? savedEntry as Activity : a)
          .sort((a, b) => a.start_time.localeCompare(b.start_time))
      )

      // Log activity for streak tracking
      await logActivity("awareness", "activity-scheduling")
    } catch (error) {
      console.error("Failed to save activity:", error)
      // Remove optimistic entry on error
      setActivities(prev => prev.filter(a => a.id !== optimisticEntry.id))
    } finally {
      setIsSaving(false)
    }
  }

  const handleDelete = async (id: string) => {
    // Don't delete optimistic entries
    if (id.startsWith("temp-")) return

    // Optimistic delete
    const entryToDelete = activities.find(a => a.id === id)
    setActivities(prev => prev.filter(a => a.id !== id))

    try {
      await deleteActivityEntry(id)
    } catch (error) {
      console.error("Failed to delete activity:", error)
      // Restore entry on error
      if (entryToDelete) {
        setActivities(prev =>
          [...prev, entryToDelete].sort((a, b) => a.start_time.localeCompare(b.start_time))
        )
      }
    }
  }

  // Calculate insights
  const insights = activities.reduce((acc, activity) => {
    const moodBefore = activity.mood_before ?? 5
    const moodAfter = activity.mood_after ?? 5
    const diff = moodAfter - moodBefore
    const type = activity.activity_type || "other"
    if (!acc[type]) {
      acc[type] = { total: 0, count: 0 }
    }
    acc[type].total += diff
    acc[type].count += 1
    return acc
  }, {} as Record<string, { total: number; count: number }>)

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="w-8 h-8 animate-spin text-emerald-600" />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Activity Scheduling"
        subtitle="Log activities and their impact on mood"
        backHref="/dashboard/skills/awareness"
        rightContent={
          <Button
            onClick={() => setShowForm(!showForm)}
            className="bg-emerald-600 hover:bg-emerald-700"
          >
            <Plus size={16} className="mr-1" />
            Add Activity
          </Button>
        }
      />

      {/* Add Activity Form */}
      {showForm && (
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <h2 className="font-semibold text-gray-900 mb-4">Log Activity</h2>
          <div className="space-y-4">
            <div>
              <Label>Activity name</Label>
              <Input
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="What did you do?"
                className="mt-1"
              />
            </div>

            <div>
              <Label>Activity type</Label>
              <Select
                value={formData.type}
                onValueChange={(value) => setFormData({ ...formData, type: value })}
              >
                <SelectTrigger className="mt-1">
                  <SelectValue placeholder="Select type" />
                </SelectTrigger>
                <SelectContent>
                  {activityTypes.map((type) => (
                    <SelectItem key={type.value} value={type.value}>
                      <div className="flex items-center gap-2">
                        <div className={`w-3 h-3 rounded-full ${type.color}`} />
                        <span>{type.label}</span>
                        <span className="text-gray-500 text-xs">- {type.description}</span>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Start time</Label>
                <Input
                  type="time"
                  value={formData.startTime}
                  onChange={(e) => setFormData({ ...formData, startTime: e.target.value })}
                  className="mt-1"
                />
              </div>
              <div>
                <Label>End time (optional)</Label>
                <Input
                  type="time"
                  value={formData.endTime}
                  onChange={(e) => setFormData({ ...formData, endTime: e.target.value })}
                  className="mt-1"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Mood before: {formData.moodBefore[0]}/10</Label>
                <Slider
                  value={formData.moodBefore}
                  onValueChange={(value) => setFormData({ ...formData, moodBefore: value })}
                  min={1}
                  max={10}
                  className="mt-2"
                />
              </div>
              <div>
                <Label>Mood after: {formData.moodAfter[0]}/10</Label>
                <Slider
                  value={formData.moodAfter}
                  onValueChange={(value) => setFormData({ ...formData, moodAfter: value })}
                  min={1}
                  max={10}
                  className="mt-2"
                />
              </div>
            </div>

            <div>
              <Label>Notes (optional)</Label>
              <Textarea
                value={formData.notes}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                placeholder="Any observations..."
                className="mt-1"
                rows={2}
              />
            </div>

            <div className="flex gap-2">
              <Button
                variant="outline"
                onClick={() => setShowForm(false)}
                className="flex-1"
              >
                Cancel
              </Button>
              <Button
                onClick={handleSave}
                className="flex-1 bg-emerald-600 hover:bg-emerald-700"
                disabled={!formData.name || !formData.type || !formData.startTime}
              >
                Save
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Today's Timeline */}
      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <h2 className="font-semibold text-gray-900 mb-4">Today&apos;s Timeline</h2>
        
        {activities.length === 0 ? (
          <p className="text-center text-gray-500 py-8">
            No activities logged yet. Add your first activity above.
          </p>
        ) : (
          <div className="space-y-4">
            {activities.map((activity) => {
              const moodBefore = activity.mood_before ?? 5
              const moodAfter = activity.mood_after ?? 5
              const moodChange = getMoodChange(moodBefore, moodAfter)
              const Icon = moodChange.icon
              const startTime = formatTimeFromISO(activity.start_time)
              const endTime = activity.end_time ? formatTimeFromISO(activity.end_time) : null
              return (
                <div
                  key={activity.id}
                  className="flex items-start gap-4 p-4 bg-gray-50 rounded-lg"
                >
                  <div className={`w-1 h-full min-h-[60px] rounded-full ${getTypeColor(activity.activity_type || "")}`} />
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="font-medium text-gray-900">{activity.activity_name}</h3>
                        <p className="text-sm text-gray-500">
                          {startTime}
                          {endTime && ` - ${endTime}`}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge variant="secondary" className="text-xs">
                          {activityTypes.find((t) => t.value === activity.activity_type)?.label || "Other"}
                        </Badge>
                        <div className={`flex items-center gap-1 ${moodChange.color}`}>
                          <Icon size={16} />
                          <span className="text-sm font-medium">{moodChange.label}</span>
                        </div>
                        {!activity.id.startsWith("temp-") && (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleDelete(activity.id)}
                            className="text-gray-400 hover:text-red-500 ml-1"
                          >
                            <Trash2 size={16} />
                          </Button>
                        )}
                      </div>
                    </div>
                    {activity.notes && (
                      <p className="text-sm text-gray-600 mt-2">{activity.notes}</p>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>

      {/* Insights */}
      {Object.keys(insights).length > 0 && (
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <h2 className="font-semibold text-gray-900 mb-4">Insights</h2>
          <p className="text-sm text-gray-600 mb-4">
            Activities that improve your mood:
          </p>
          <div className="space-y-2">
            {Object.entries(insights)
              .sort(([, a], [, b]) => b.total / b.count - a.total / a.count)
              .map(([type, data]) => {
                const avg = (data.total / data.count).toFixed(1)
                const typeInfo = activityTypes.find((t) => t.value === type)
                return (
                  <div key={type} className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className={`w-3 h-3 rounded-full ${typeInfo?.color}`} />
                      <span className="text-sm text-gray-700">{typeInfo?.label}</span>
                    </div>
                    <span className={`text-sm font-medium ${Number(avg) >= 0 ? "text-green-600" : "text-red-600"}`}>
                      {Number(avg) >= 0 ? "+" : ""}{avg} avg mood change
                    </span>
                  </div>
                )
              })}
          </div>
        </div>
      )}
    </div>
  )
}
