import {
  Wind,
  Hand,
  Thermometer,
  Heart,
  Home,
  Waves,
} from "lucide-react"
import { PageHeader } from "@/components/shared/page-header"
import { ExerciseCard } from "@/components/skills/exercise-card"

const exercises = [
  {
    title: "Box Breathing",
    description: "4-4-4-4 breathing pattern for calm",
    href: "/dashboard/skills/emotional-regulation/box-breathing",
    icon: Wind,
  },
  {
    title: "5-4-3-2-1 Grounding",
    description: "Engage all senses to ground yourself",
    href: "/dashboard/skills/emotional-regulation/grounding-54321",
    icon: Hand,
  },
  {
    title: "TIPP Skills",
    description: "Temperature, Intense exercise, Paced breathing, Paired relaxation",
    href: "/dashboard/skills/emotional-regulation/tipp-skills",
    icon: Thermometer,
  },
  {
    title: "Butterfly Hug",
    description: "Self-soothing through bilateral stimulation",
    href: "/dashboard/skills/emotional-regulation/butterfly-hug",
    icon: Heart,
  },
  {
    title: "Safe Place Visualization",
    description: "Create and visit a mental safe space",
    href: "/dashboard/skills/emotional-regulation/safe-place",
    icon: Home,
  },
  {
    title: "Urge Surfing",
    description: "Observe urges without acting on them",
    href: "/dashboard/skills/emotional-regulation/urge-surfing",
    icon: Waves,
  },
]

export default function EmotionalRegulationPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Emotional Regulation"
        subtitle="Tools for managing intense emotions"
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
