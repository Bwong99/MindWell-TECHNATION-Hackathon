import {
  Brain,
  Search,
  Users,
  Scale,
  Heart,
} from "lucide-react"
import { PageHeader } from "@/components/shared/page-header"
import { ExerciseCard } from "@/components/skills/exercise-card"

const exercises = [
  {
    title: "Cognitive Distortions",
    description: "Identify thinking errors in your thoughts",
    href: "/dashboard/skills/cognitive-restructuring/cognitive-distortions",
    icon: Brain,
  },
  {
    title: "Fact-Checking Thoughts",
    description: "Examine evidence for and against beliefs",
    href: "/dashboard/skills/cognitive-restructuring/fact-checking",
    icon: Search,
  },
  {
    title: "Double Standard",
    description: "Apply friend-level compassion to yourself",
    href: "/dashboard/skills/cognitive-restructuring/double-standard",
    icon: Users,
  },
  {
    title: "Cost-Benefit Analysis",
    description: "Weigh pros and cons of thoughts/behaviors",
    href: "/dashboard/skills/cognitive-restructuring/cost-benefit",
    icon: Scale,
  },
  {
    title: "Core Belief Work",
    description: "Challenge deep \"I am...\" statements",
    href: "#",
    icon: Heart,
    isComingSoon: true,
  },
]

export default function CognitiveRestructuringPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Cognitive Restructuring"
        subtitle="Challenge unhelpful thinking patterns"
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
