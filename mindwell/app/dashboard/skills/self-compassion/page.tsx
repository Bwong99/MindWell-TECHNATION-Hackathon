import {
  Compass,
  Mail,
  Heart,
  Coffee,
} from "lucide-react"
import { PageHeader } from "@/components/shared/page-header"
import { ExerciseCard } from "@/components/skills/exercise-card"

const exercises = [
  {
    title: "Letter to Inner Child",
    description: "Write to your younger self",
    href: "/dashboard/skills/self-compassion/inner-child-letter",
    icon: Mail,
  },
  {
    title: "Gratitude Journal",
    description: "Record three daily gratitudes",
    href: "/dashboard/skills/self-compassion/gratitude-journal",
    icon: Heart,
  },
  {
    title: "Self-Care Menu",
    description: "Build a personalized self-care toolkit",
    href: "/dashboard/skills/self-compassion/self-care-menu",
    icon: Coffee,
  },
  {
    title: "Values Sort",
    description: "Identify your top 5 core values",
    href: "#",
    icon: Compass,
    isComingSoon: true,
  },
]

export default function SelfCompassionPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Self-Compassion and Values"
        subtitle="Build self-worth and direction"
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
