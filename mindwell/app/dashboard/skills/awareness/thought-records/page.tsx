"use client"

import { useState } from "react"
import { ChevronLeft, ChevronRight, Trash2 } from "lucide-react"
import { Button } from "@/components/ui/button"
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

const emotions = [
  "Anxious",
  "Sad",
  "Angry",
  "Fearful",
  "Guilty",
  "Ashamed",
  "Frustrated",
  "Hopeless",
  "Overwhelmed",
  "Lonely",
]

const steps = [
  { title: "Triggering Event", field: "triggeringEvent" },
  { title: "Automatic Thought", field: "automaticThought" },
  { title: "Emotion", field: "emotion" },
  { title: "Behavior", field: "behavior" },
  { title: "Alternative Thought", field: "alternativeThought" },
  { title: "Outcome", field: "outcome" },
]

interface ThoughtRecord {
  id: number
  triggeringEvent: string
  automaticThought: string
  emotion: string
  emotionIntensity: number
  behavior: string
  alternativeThought: string
  outcome: string
  date: string
}

const mockEntries: ThoughtRecord[] = [
  {
    id: 1,
    triggeringEvent: "Meeting at work where I had to present",
    automaticThought: "Everyone will think I'm incompetent",
    emotion: "Anxious",
    emotionIntensity: 7,
    behavior: "Spoke quickly, avoided eye contact",
    alternativeThought: "I've prepared well and know this material",
    outcome: "Felt better after getting positive feedback",
    date: "Today",
  },
  {
    id: 2,
    triggeringEvent: "Friend cancelled plans last minute",
    automaticThought: "They don't actually want to see me",
    emotion: "Sad",
    emotionIntensity: 6,
    behavior: "Stayed home and watched TV",
    alternativeThought: "They might have a valid reason",
    outcome: "They texted explaining they were sick",
    date: "Yesterday",
  },
]

export default function ThoughtRecordsPage() {
  const [currentStep, setCurrentStep] = useState(0)
  const [formData, setFormData] = useState({
    triggeringEvent: "",
    automaticThought: "",
    emotion: "",
    emotionIntensity: [5],
    behavior: "",
    alternativeThought: "",
    outcome: "",
  })
  const [entries, setEntries] = useState<ThoughtRecord[]>(mockEntries)

  const handleNext = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1)
    }
  }

  const handleBack = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1)
    }
  }

  const handleSave = () => {
    const newEntry: ThoughtRecord = {
      id: Date.now(),
      ...formData,
      emotionIntensity: formData.emotionIntensity[0],
      date: "Just now",
    }
    setEntries([newEntry, ...entries])
    setFormData({
      triggeringEvent: "",
      automaticThought: "",
      emotion: "",
      emotionIntensity: [5],
      behavior: "",
      alternativeThought: "",
      outcome: "",
    })
    setCurrentStep(0)
  }

  const handleDelete = (id: number) => {
    setEntries(entries.filter((e) => e.id !== id))
  }

  const renderStepContent = () => {
    switch (currentStep) {
      case 0:
        return (
          <div>
            <Label>What happened?</Label>
            <Textarea
              value={formData.triggeringEvent}
              onChange={(e) =>
                setFormData({ ...formData, triggeringEvent: e.target.value })
              }
              placeholder="Describe the situation objectively..."
              className="mt-2"
              rows={4}
            />
            <p className="text-xs text-gray-500 mt-2">
              Describe the situation objectively - who, what, when, where
            </p>
          </div>
        )
      case 1:
        return (
          <div>
            <Label>What went through your mind?</Label>
            <Textarea
              value={formData.automaticThought}
              onChange={(e) =>
                setFormData({ ...formData, automaticThought: e.target.value })
              }
              placeholder="What thoughts came up automatically..."
              className="mt-2"
              rows={4}
            />
          </div>
        )
      case 2:
        return (
          <div className="space-y-4">
            <div>
              <Label>What emotion did you feel?</Label>
              <Select
                value={formData.emotion}
                onValueChange={(value) =>
                  setFormData({ ...formData, emotion: value })
                }
              >
                <SelectTrigger className="mt-2">
                  <SelectValue placeholder="Select an emotion" />
                </SelectTrigger>
                <SelectContent>
                  {emotions.map((emotion) => (
                    <SelectItem key={emotion} value={emotion}>
                      {emotion}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Intensity: {formData.emotionIntensity[0]}/10</Label>
              <Slider
                value={formData.emotionIntensity}
                onValueChange={(value) =>
                  setFormData({ ...formData, emotionIntensity: value })
                }
                min={1}
                max={10}
                step={1}
                className="mt-2"
              />
            </div>
          </div>
        )
      case 3:
        return (
          <div>
            <Label>What did you do?</Label>
            <Textarea
              value={formData.behavior}
              onChange={(e) =>
                setFormData({ ...formData, behavior: e.target.value })
              }
              placeholder="How did you react or behave..."
              className="mt-2"
              rows={4}
            />
          </div>
        )
      case 4:
        return (
          <div>
            <Label>Is there another way to see this? (Optional)</Label>
            <Textarea
              value={formData.alternativeThought}
              onChange={(e) =>
                setFormData({ ...formData, alternativeThought: e.target.value })
              }
              placeholder="What would you tell a friend in this situation..."
              className="mt-2"
              rows={4}
            />
          </div>
        )
      case 5:
        return (
          <div>
            <Label>How do you feel now? (Optional)</Label>
            <Textarea
              value={formData.outcome}
              onChange={(e) =>
                setFormData({ ...formData, outcome: e.target.value })
              }
              placeholder="Any shift in how you feel..."
              className="mt-2"
              rows={4}
            />
          </div>
        )
      default:
        return null
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Thought Records"
        subtitle="Document triggering events, thoughts, and emotions"
        backHref="/dashboard/skills/awareness"
        infoText="Thought records help you identify patterns in your thinking and develop more balanced perspectives."
      />

      {/* Progress */}
      <div className="flex items-center gap-2 mb-4">
        {steps.map((_, index) => (
          <div
            key={index}
            className={`h-2 flex-1 rounded-full transition-colors ${
              index <= currentStep ? "bg-emerald-500" : "bg-gray-200"
            }`}
          />
        ))}
      </div>

      {/* Form */}
      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-semibold text-gray-900">
            Step {currentStep + 1}: {steps[currentStep].title}
          </h2>
          <span className="text-sm text-gray-500">
            {currentStep + 1} of {steps.length}
          </span>
        </div>

        {renderStepContent()}

        <div className="flex justify-between mt-6">
          <Button
            variant="outline"
            onClick={handleBack}
            disabled={currentStep === 0}
          >
            <ChevronLeft size={16} className="mr-1" />
            Back
          </Button>

          {currentStep === steps.length - 1 ? (
            <Button
              onClick={handleSave}
              className="bg-emerald-600 hover:bg-emerald-700"
            >
              Save Entry
            </Button>
          ) : (
            <Button
              onClick={handleNext}
              className="bg-emerald-600 hover:bg-emerald-700"
            >
              Next
              <ChevronRight size={16} className="ml-1" />
            </Button>
          )}
        </div>
      </div>

      {/* Past Entries */}
      <section>
        <h2 className="font-semibold text-gray-900 mb-4">Past Entries</h2>
        {entries.length === 0 ? (
          <div className="bg-white rounded-xl border border-gray-200 p-8 text-center text-gray-500">
            No entries yet. Complete your first thought record above.
          </div>
        ) : (
          <div className="space-y-4">
            {entries.map((entry) => (
              <div
                key={entry.id}
                className="bg-white rounded-xl border border-gray-200 p-4"
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <Badge variant="secondary">{entry.emotion}</Badge>
                    <span className="text-sm text-gray-500">
                      Intensity: {entry.emotionIntensity}/10
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm text-gray-500">{entry.date}</span>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 text-gray-400 hover:text-red-500"
                      onClick={() => handleDelete(entry.id)}
                    >
                      <Trash2 size={16} />
                    </Button>
                  </div>
                </div>
                <p className="text-sm text-gray-700 mb-2">
                  <strong>Situation:</strong> {entry.triggeringEvent}
                </p>
                <p className="text-sm text-gray-700 mb-2">
                  <strong>Thought:</strong> {entry.automaticThought}
                </p>
                {entry.alternativeThought && (
                  <p className="text-sm text-gray-700">
                    <strong>Alternative:</strong> {entry.alternativeThought}
                  </p>
                )}
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}
