"use client"

import { useState } from "react"
import { Plus, Filter } from "lucide-react"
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
import { Checkbox } from "@/components/ui/checkbox"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { PageHeader } from "@/components/shared/page-header"

const symptomTypes = [
  "Panic Attack",
  "Headache",
  "Chest Tightness",
  "Nausea",
  "Dizziness",
  "Insomnia",
  "Fatigue",
  "Muscle Tension",
  "Trembling",
  "Sweating",
  "Shortness of Breath",
  "Racing Heart",
  "Other",
]

const triggers = [
  "Work",
  "Conflict",
  "Crowds",
  "Social Situation",
  "Health Concern",
  "Financial",
  "Family",
  "Unknown",
]

interface SymptomEntry {
  id: number
  symptom: string
  severity: number
  duration: number
  triggers: string[]
  context: string
  date: string
  time: string
}

const mockEntries: SymptomEntry[] = [
  {
    id: 1,
    symptom: "Racing Heart",
    severity: 7,
    duration: 15,
    triggers: ["Work", "Social Situation"],
    context: "Before an important presentation",
    date: "Today",
    time: "10:30 AM",
  },
  {
    id: 2,
    symptom: "Headache",
    severity: 5,
    duration: 60,
    triggers: ["Unknown"],
    context: "Started after lunch",
    date: "Yesterday",
    time: "2:00 PM",
  },
  {
    id: 3,
    symptom: "Muscle Tension",
    severity: 6,
    duration: 120,
    triggers: ["Work"],
    context: "Long hours at computer",
    date: "2 days ago",
    time: "6:00 PM",
  },
]

export default function SymptomDiaryPage() {
  const [entries, setEntries] = useState<SymptomEntry[]>(mockEntries)
  const [showForm, setShowForm] = useState(false)
  const [filterSymptom, setFilterSymptom] = useState("all")
  const [formData, setFormData] = useState({
    symptom: "",
    severity: [5],
    duration: "",
    triggers: [] as string[],
    context: "",
  })

  const getSeverityColor = (severity: number) => {
    if (severity <= 3) return "bg-green-500"
    if (severity <= 6) return "bg-yellow-500"
    return "bg-red-500"
  }

  const toggleTrigger = (trigger: string) => {
    setFormData((prev) => ({
      ...prev,
      triggers: prev.triggers.includes(trigger)
        ? prev.triggers.filter((t) => t !== trigger)
        : [...prev.triggers, trigger],
    }))
  }

  const handleSave = () => {
    const newEntry: SymptomEntry = {
      id: Date.now(),
      symptom: formData.symptom,
      severity: formData.severity[0],
      duration: parseInt(formData.duration) || 0,
      triggers: formData.triggers,
      context: formData.context,
      date: "Just now",
      time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    }
    setEntries([newEntry, ...entries])
    setFormData({
      symptom: "",
      severity: [5],
      duration: "",
      triggers: [],
      context: "",
    })
    setShowForm(false)
  }

  const filteredEntries = filterSymptom === "all"
    ? entries
    : entries.filter((e) => e.symptom === filterSymptom)

  // Analytics
  const mostCommon = entries.reduce((acc, e) => {
    acc[e.symptom] = (acc[e.symptom] || 0) + 1
    return acc
  }, {} as Record<string, number>)

  const sortedSymptoms = Object.entries(mostCommon).sort(([, a], [, b]) => b - a)
  const avgSeverity = entries.length > 0
    ? (entries.reduce((acc, e) => acc + e.severity, 0) / entries.length).toFixed(1)
    : 0

  const commonTriggers = entries.reduce((acc, e) => {
    e.triggers.forEach((t) => {
      acc[t] = (acc[t] || 0) + 1
    })
    return acc
  }, {} as Record<string, number>)

  return (
    <div className="space-y-6">
      <PageHeader
        title="Symptom Diary"
        subtitle="Track physical symptoms and their context"
        backHref="/dashboard/skills/awareness"
        rightContent={
          <Dialog open={showForm} onOpenChange={setShowForm}>
            <DialogTrigger asChild>
              <Button className="bg-emerald-600 hover:bg-emerald-700">
                <Plus size={16} className="mr-1" />
                Log Symptom
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-md">
              <DialogHeader>
                <DialogTitle>Log Symptom</DialogTitle>
              </DialogHeader>
              <div className="space-y-4 pt-4">
                <div>
                  <Label>Symptom type</Label>
                  <Select
                    value={formData.symptom}
                    onValueChange={(value) => setFormData({ ...formData, symptom: value })}
                  >
                    <SelectTrigger className="mt-1">
                      <SelectValue placeholder="Select symptom" />
                    </SelectTrigger>
                    <SelectContent>
                      {symptomTypes.map((type) => (
                        <SelectItem key={type} value={type}>
                          {type}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label>Severity: {formData.severity[0]}/10</Label>
                  <Slider
                    value={formData.severity}
                    onValueChange={(value) => setFormData({ ...formData, severity: value })}
                    min={1}
                    max={10}
                    className="mt-2"
                  />
                </div>

                <div>
                  <Label>Duration (minutes)</Label>
                  <Input
                    type="number"
                    value={formData.duration}
                    onChange={(e) => setFormData({ ...formData, duration: e.target.value })}
                    placeholder="How long did it last?"
                    className="mt-1"
                  />
                </div>

                <div>
                  <Label className="mb-2 block">Possible triggers</Label>
                  <div className="flex flex-wrap gap-2">
                    {triggers.map((trigger) => (
                      <div key={trigger} className="flex items-center gap-2">
                        <Checkbox
                          id={trigger}
                          checked={formData.triggers.includes(trigger)}
                          onCheckedChange={() => toggleTrigger(trigger)}
                        />
                        <label
                          htmlFor={trigger}
                          className="text-sm text-gray-700 cursor-pointer"
                        >
                          {trigger}
                        </label>
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <Label>Context (optional)</Label>
                  <Textarea
                    value={formData.context}
                    onChange={(e) => setFormData({ ...formData, context: e.target.value })}
                    placeholder="What was happening at the time?"
                    className="mt-1"
                    rows={2}
                  />
                </div>

                <div className="flex gap-2 pt-2">
                  <Button
                    variant="outline"
                    onClick={() => setShowForm(false)}
                    className="flex-1"
                  >
                    Cancel
                  </Button>
                  <Button
                    onClick={handleSave}
                    disabled={!formData.symptom}
                    className="flex-1 bg-emerald-600 hover:bg-emerald-700"
                  >
                    Save
                  </Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        }
      />

      {/* Analytics */}
      <div className="grid md:grid-cols-3 gap-4">
        <div className="bg-white rounded-xl border border-gray-200 p-4">
          <p className="text-sm text-gray-500">Most Common</p>
          <p className="text-lg font-semibold text-gray-900">
            {sortedSymptoms[0]?.[0] || "N/A"}
          </p>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-4">
          <p className="text-sm text-gray-500">Average Severity</p>
          <p className="text-lg font-semibold text-gray-900">{avgSeverity}/10</p>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-4">
          <p className="text-sm text-gray-500">Top Trigger</p>
          <p className="text-lg font-semibold text-gray-900">
            {Object.entries(commonTriggers).sort(([, a], [, b]) => b - a)[0]?.[0] || "N/A"}
          </p>
        </div>
      </div>

      {/* Filter */}
      <div className="flex items-center gap-3">
        <Filter size={16} className="text-gray-400" />
        <Select value={filterSymptom} onValueChange={setFilterSymptom}>
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="Filter by symptom" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Symptoms</SelectItem>
            {symptomTypes.map((type) => (
              <SelectItem key={type} value={type}>
                {type}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Entries */}
      {filteredEntries.length === 0 ? (
        <div className="bg-white rounded-xl border border-gray-200 p-12 text-center">
          <p className="text-gray-500">No symptom entries yet. Log your first symptom above.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredEntries.map((entry) => (
            <div
              key={entry.id}
              className="bg-white rounded-xl border border-gray-200 p-4"
            >
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-3">
                  <div
                    className={`w-10 h-10 rounded-lg flex items-center justify-center text-white font-bold ${getSeverityColor(entry.severity)}`}
                  >
                    {entry.severity}
                  </div>
                  <div>
                    <h3 className="font-medium text-gray-900">{entry.symptom}</h3>
                    <p className="text-sm text-gray-500">
                      {entry.duration > 0 && `${entry.duration} min • `}
                      {entry.date}, {entry.time}
                    </p>
                  </div>
                </div>
              </div>
              {entry.triggers.length > 0 && (
                <div className="flex flex-wrap gap-1.5 mb-2">
                  {entry.triggers.map((trigger) => (
                    <Badge key={trigger} variant="secondary" className="text-xs">
                      {trigger}
                    </Badge>
                  ))}
                </div>
              )}
              {entry.context && (
                <p className="text-sm text-gray-600">{entry.context}</p>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
