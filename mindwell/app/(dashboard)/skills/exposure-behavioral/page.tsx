import {
  TrendingUp,
  Target,
  Play,
  RefreshCw,
} from "lucide-react"
import { PageHeader } from "@/components/shared/page-header"
import { ExerciseCard } from "@/components/skills/exercise-card"

const exercises = [
  {
    title: "Fear Hierarchy",
    description: "Build a ladder of feared situations",
    href: "/dashboard/skills/exposure-behavioral/fear-hierarchy",
    icon: TrendingUp,
  },
  {
    title: "Comfort Zone Challenges",
    description: "Deliberately face minor discomforts",
    href: "/dashboard/skills/exposure-behavioral/comfort-zone",
    icon: Target,
  },
  {
    title: "Behavioral Activation",
    description: "Plan small tasks even with low motivation",
    href: "#",
    icon: Play,
    isComingSoon: true,
  },
  {
    title: "Opposite Action",
    description: "Do the opposite of emotion-driven urges",
    href: "#",
    icon: RefreshCw,
    isComingSoon: true,
  },
]

export default function ExposureBehavioralPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Exposure and Behavioral Change"
        subtitle="Action-oriented exercises to overcome fears"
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
            isComingSoon={exercise.isComingSoon}
          />
        ))}
      </div>
    </div>
  )
}
