"use client"

import { useState, useEffect } from "react"
import { Plus, Filter, Trash2, Loader2 } from "lucide-react"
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
import { 
  createSymptomEntry, 
  getSymptomEntries, 
  deleteSymptomEntry,
  logActivity 
} from "@/hooks/use-entries"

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
  id: string
  symptom_type: string
  severity: number
  duration_minutes: number | null
  triggers: string[] | null
  context: string | null
  recorded_at: string
}

// Helper to format date for display
function formatDate(dateString: string): { date: string; time: string } {
  const date = new Date(dateString)
  const now = new Date()
  const diffDays = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60 * 24))
  
  let dateLabel: string
  if (diffDays === 0) {
    dateLabel = "Today"
  } else if (diffDays === 1) {
    dateLabel = "Yesterday"
  } else if (diffDays < 7) {
    dateLabel = `${diffDays} days ago`
  } else {
    dateLabel = date.toLocaleDateString()
  }
  
  const time = date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
  return { date: dateLabel, time }
}

export default function SymptomDiaryPage() {
  const [entries, setEntries] = useState<SymptomEntry[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [showForm, setShowForm] = useState(false)
  const [filterSymptom, setFilterSymptom] = useState("all")
  const [formData, setFormData] = useState({
    symptom: "",
    severity: [5],
    duration: "",
    triggers: [] as string[],
    context: "",
  })

  // Fetch entries on mount
  useEffect(() => {
    async function fetchEntries() {
      try {
        const data = await getSymptomEntries(30)
        setEntries(data as SymptomEntry[])
      } catch (error) {
        console.error("Failed to fetch symptom entries:", error)
      } finally {
        setIsLoading(false)
      }
    }
    fetchEntries()
  }, [])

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

  const handleSave = async () => {
    if (!formData.symptom) return
    
    setIsSaving(true)
    
    // Create optimistic entry
    const optimisticEntry: SymptomEntry = {
      id: `temp-${Date.now()}`,
      symptom_type: formData.symptom,
      severity: formData.severity[0],
      duration_minutes: parseInt(formData.duration) || null,
      triggers: formData.triggers.length > 0 ? formData.triggers : null,
      context: formData.context || null,
      recorded_at: new Date().toISOString(),
    }
    
    // Add optimistic entry to UI
    setEntries(prev => [optimisticEntry, ...prev])
    setShowForm(false)
    
    // Reset form
    setFormData({
      symptom: "",
      severity: [5],
      duration: "",
      triggers: [],
      context: "",
    })
    
    try {
      // Save to database
      const savedEntry = await createSymptomEntry({
        symptom_type: optimisticEntry.symptom_type,
        severity: optimisticEntry.severity,
        duration_minutes: optimisticEntry.duration_minutes ?? undefined,
        triggers: optimisticEntry.triggers ?? undefined,
        context: optimisticEntry.context ?? undefined,
      })
      
      // Replace optimistic entry with real entry
      setEntries(prev => 
        prev.map(e => e.id === optimisticEntry.id ? savedEntry as SymptomEntry : e)
      )
      
      // Log activity for streak tracking
      await logActivity("awareness", "symptom-diary")
    } catch (error) {
      console.error("Failed to save symptom entry:", error)
      // Remove optimistic entry on error
      setEntries(prev => prev.filter(e => e.id !== optimisticEntry.id))
    } finally {
      setIsSaving(false)
    }
  }

  const handleDelete = async (id: string) => {
    // Don't delete optimistic entries
    if (id.startsWith("temp-")) return
    
    // Optimistic delete
    const entryToDelete = entries.find(e => e.id === id)
    setEntries(prev => prev.filter(e => e.id !== id))
    
    try {
      await deleteSymptomEntry(id)
    } catch (error) {
      console.error("Failed to delete symptom entry:", error)
      // Restore entry on error
      if (entryToDelete) {
        setEntries(prev => [entryToDelete, ...prev])
      }
    }
  }

  const filteredEntries = filterSymptom === "all"
    ? entries
    : entries.filter((e) => e.symptom_type === filterSymptom)

  // Analytics
  const mostCommon = entries.reduce((acc, e) => {
    acc[e.symptom_type] = (acc[e.symptom_type] || 0) + 1
    return acc
  }, {} as Record<string, number>)

  const sortedSymptoms = Object.entries(mostCommon).sort(([, a], [, b]) => b - a)
  const avgSeverity = entries.length > 0
    ? (entries.reduce((acc, e) => acc + e.severity, 0) / entries.length).toFixed(1)
    : 0

  const commonTriggers = entries.reduce((acc, e) => {
    (e.triggers || []).forEach((t) => {
      acc[t] = (acc[t] || 0) + 1
    })
    return acc
  }, {} as Record<string, number>)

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
          {filteredEntries.map((entry) => {
            const { date, time } = formatDate(entry.recorded_at)
            return (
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
                      <h3 className="font-medium text-gray-900">{entry.symptom_type}</h3>
                      <p className="text-sm text-gray-500">
                        {entry.duration_minutes && entry.duration_minutes > 0 && `${entry.duration_minutes} min • `}
                        {date}, {time}
                      </p>
                    </div>
                  </div>
                  {!entry.id.startsWith("temp-") && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleDelete(entry.id)}
                      className="text-gray-400 hover:text-red-500"
                    >
                      <Trash2 size={16} />
                    </Button>
                  )}
                </div>
                {entry.triggers && entry.triggers.length > 0 && (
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
            )
          })}
        </div>
      )}
    </div>
  )
}
