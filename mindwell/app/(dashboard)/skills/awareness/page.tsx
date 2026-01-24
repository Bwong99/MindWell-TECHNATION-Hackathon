import {
  FileText,
  Smile,
  Calendar,
  Clock,
  Thermometer,
} from "lucide-react"
import { PageHeader } from "@/components/shared/page-header"
import { ExerciseCard } from "@/components/skills/exercise-card"

const exercises = [
  {
    title: "Thought Records",
    description: "Document triggering events, thoughts, and emotions",
    href: "/dashboard/skills/awareness/thought-records",
    icon: FileText,
  },
  {
    title: "Mood Tracking",
    description: "Daily mood charting on a 1-10 scale",
    href: "/dashboard/skills/awareness/mood-tracking",
    icon: Smile,
  },
  {
    title: "Activity Scheduling",
    description: "Log activities and their impact on mood",
    href: "/dashboard/skills/awareness/activity-scheduling",
    icon: Calendar,
  },
  {
    title: "Worry Time",
    description: "Designate a specific time to address worries",
    href: "/dashboard/skills/awareness/worry-time",
    icon: Clock,
  },
  {
    title: "Symptom Diary",
    description: "Track physical symptoms and their context",
    href: "/dashboard/skills/awareness/symptom-diary",
    icon: Thermometer,
  },
]

export default function AwarenessPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Awareness and Monitoring"
        subtitle="Build insight into patterns through observation and logging"
        backHref="/dashboard/skills"
      />

      <div className="space-y-4">
        {exercises.map((exercise) => (
          <ExerciseCard
            key={exercise.title}
            title={exercise.title}
            description={exercise.description}
            href={exercise.href}
            icon={exercise.icon}
          />
        ))}
      </div>
    </div>
  )
}
