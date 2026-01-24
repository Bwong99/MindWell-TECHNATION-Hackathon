"use client"

import { useState } from "react"
import { Plus, ArrowUp, ArrowDown, Minus } from "lucide-react"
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

const activityTypes = [
  { value: "mastery", label: "Mastery", description: "Skill-building, accomplishments", color: "bg-blue-500" },
  { value: "pleasure", label: "Pleasure", description: "Enjoyable activities", color: "bg-green-500" },
  { value: "necessary", label: "Necessary", description: "Required tasks", color: "bg-gray-500" },
]

interface Activity {
  id: number
  name: string
  type: string
  startTime: string
  endTime: string
  moodBefore: number
  moodAfter: number
  notes: string
}

const mockActivities: Activity[] = [
  { id: 1, name: "Morning workout", type: "mastery", startTime: "07:00", endTime: "08:00", moodBefore: 5, moodAfter: 8, notes: "Felt energized after" },
  { id: 2, name: "Work meetings", type: "necessary", startTime: "09:00", endTime: "12:00", moodBefore: 6, moodAfter: 5, notes: "Long but productive" },
  { id: 3, name: "Lunch with friend", type: "pleasure", startTime: "12:30", endTime: "13:30", moodBefore: 5, moodAfter: 7, notes: "Great conversation" },
]

export default function ActivitySchedulingPage() {
  const [activities, setActivities] = useState<Activity[]>(mockActivities)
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

  const getMoodChange = (before: number, after: number) => {
    const diff = after - before
    if (diff > 0) return { icon: ArrowUp, color: "text-green-500", label: `+${diff}` }
    if (diff < 0) return { icon: ArrowDown, color: "text-red-500", label: `${diff}` }
    return { icon: Minus, color: "text-gray-400", label: "0" }
  }

  const getTypeColor = (type: string) => {
    return activityTypes.find((t) => t.value === type)?.color || "bg-gray-500"
  }

  const handleSave = () => {
    const newActivity: Activity = {
      id: Date.now(),
      name: formData.name,
      type: formData.type,
      startTime: formData.startTime,
      endTime: formData.endTime,
      moodBefore: formData.moodBefore[0],
      moodAfter: formData.moodAfter[0],
      notes: formData.notes,
    }
    setActivities([...activities, newActivity].sort((a, b) => a.startTime.localeCompare(b.startTime)))
    setFormData({
      name: "",
      type: "",
      startTime: "",
      endTime: "",
      moodBefore: [5],
      moodAfter: [5],
      notes: "",
    })
    setShowForm(false)
  }

  // Calculate insights
  const insights = activities.reduce((acc, activity) => {
    const diff = activity.moodAfter - activity.moodBefore
    if (!acc[activity.type]) {
      acc[activity.type] = { total: 0, count: 0 }
    }
    acc[activity.type].total += diff
    acc[activity.type].count += 1
    return acc
  }, {} as Record<string, { total: number; count: number }>)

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
              const moodChange = getMoodChange(activity.moodBefore, activity.moodAfter)
              const Icon = moodChange.icon
              return (
                <div
                  key={activity.id}
                  className="flex items-start gap-4 p-4 bg-gray-50 rounded-lg"
                >
                  <div className={`w-1 h-full min-h-[60px] rounded-full ${getTypeColor(activity.type)}`} />
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="font-medium text-gray-900">{activity.name}</h3>
                        <p className="text-sm text-gray-500">
                          {activity.startTime}
                          {activity.endTime && ` - ${activity.endTime}`}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge variant="secondary" className="text-xs">
                          {activityTypes.find((t) => t.value === activity.type)?.label}
                        </Badge>
                        <div className={`flex items-center gap-1 ${moodChange.color}`}>
                          <Icon size={16} />
                          <span className="text-sm font-medium">{moodChange.label}</span>
                        </div>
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
