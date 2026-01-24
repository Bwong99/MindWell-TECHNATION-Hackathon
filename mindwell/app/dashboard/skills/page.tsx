import {
  Brain,
  Heart,
  Lightbulb,
  Mountain,
  Users,
  Sparkles,
} from "lucide-react"
import { PageHeader } from "@/components/shared/page-header"
import { SkillCategoryCard } from "@/components/skills/skill-category-card"

const categories = [
  {
    title: "Awareness and Monitoring",
    description: "Build insight into patterns through observation and logging",
    href: "/dashboard/skills/awareness",
    icon: Brain,
    exerciseCount: 5,
    progress: 60,
  },
  {
    title: "Emotional Regulation",
    description: "Tools for managing intense emotions",
    href: "/dashboard/skills/emotional-regulation",
    icon: Heart,
    exerciseCount: 6,
    progress: 45,
  },
  {
    title: "Cognitive Restructuring",
    description: "Challenge unhelpful thinking patterns",
    href: "/dashboard/skills/cognitive-restructuring",
    icon: Lightbulb,
    exerciseCount: 5,
    progress: 30,
  },
  {
    title: "Exposure and Behavioral Change",
    description: "Action-oriented exercises to overcome fears",
    href: "/dashboard/skills/exposure-behavioral",
    icon: Mountain,
    exerciseCount: 4,
    progress: 20,
  },
  {
    title: "Interpersonal Skills",
    description: "Improve relationships and boundaries",
    href: "/dashboard/skills/interpersonal",
    icon: Users,
    exerciseCount: 3,
    progress: 40,
  },
  {
    title: "Self-Compassion and Values",
    description: "Build self-worth and direction",
    href: "/dashboard/skills/self-compassion",
    icon: Sparkles,
    exerciseCount: 4,
    progress: 55,
  },
]

export default function SkillsPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Skills"
        subtitle="Evidence-based exercises for mental wellness"
      />

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {categories.map((category) => (
          <SkillCategoryCard
            key={category.title}
            title={category.title}
            description={category.description}
            href={category.href}
            icon={category.icon}
            exerciseCount={category.exerciseCount}
            progress={category.progress}
          />
        ))}
      </div>
    </div>
  )
}
