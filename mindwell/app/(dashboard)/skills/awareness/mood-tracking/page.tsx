"use client"

import { useState } from "react"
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

const tags = ["Work", "Family", "Health", "Social", "Sleep", "Exercise", "Weather"]

const mockChartData = [
  { date: "Mon", mood: 6 },
  { date: "Tue", mood: 5 },
  { date: "Wed", mood: 7 },
  { date: "Thu", mood: 6 },
  { date: "Fri", mood: 8 },
  { date: "Sat", mood: 7 },
  { date: "Sun", mood: 7 },
]

const mockEntries = [
  { id: 1, mood: 7, energy: 6, anxiety: 3, tags: ["Work", "Exercise"], notes: "Good day overall", date: "Today, 2:30 PM" },
  { id: 2, mood: 5, energy: 4, anxiety: 6, tags: ["Sleep"], notes: "Didn't sleep well", date: "Yesterday, 9:00 PM" },
  { id: 3, mood: 8, energy: 8, anxiety: 2, tags: ["Social", "Exercise"], notes: "Great workout and met friends", date: "2 days ago" },
]

export default function MoodTrackingPage() {
  const [mood, setMood] = useState([5])
  const [energy, setEnergy] = useState([5])
  const [anxiety, setAnxiety] = useState([5])
  const [selectedTags, setSelectedTags] = useState<string[]>([])
  const [notes, setNotes] = useState("")
  const [showAdditional, setShowAdditional] = useState(false)
  const [chartRange, setChartRange] = useState<"7" | "30" | "90">("7")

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

  const handleSave = () => {
    // Save logic here
    setMood([5])
    setEnergy([5])
    setAnxiety([5])
    setSelectedTags([])
    setNotes("")
    setShowAdditional(false)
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
          className="w-full bg-emerald-600 hover:bg-emerald-700"
        >
          Log Mood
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
            <LineChart data={mockChartData}>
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
          {mockEntries.map((entry) => (
            <div
              key={entry.id}
              className="bg-white rounded-xl border border-gray-200 p-4"
            >
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-3">
                  <div
                    className={`w-10 h-10 rounded-full flex items-center justify-center text-white font-bold ${getMoodColor(entry.mood)}`}
                  >
                    {entry.mood}
                  </div>
                  <div>
                    <p className="font-medium text-gray-900">
                      {getMoodEmoji(entry.mood)}
                    </p>
                    <div className="flex gap-1.5 mt-1">
                      {entry.tags.map((tag) => (
                        <Badge key={tag} variant="secondary" className="text-xs">
                          {tag}
                        </Badge>
                      ))}
                    </div>
                  </div>
                </div>
                <span className="text-sm text-gray-500">{entry.date}</span>
              </div>
              {entry.notes && (
                <p className="text-sm text-gray-600 mt-2">{entry.notes}</p>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
