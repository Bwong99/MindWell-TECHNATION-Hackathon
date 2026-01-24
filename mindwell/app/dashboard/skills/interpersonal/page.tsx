import {
  MessageSquare,
  PieChart,
  Shield,
} from "lucide-react"
import { PageHeader } from "@/components/shared/page-header"
import { ExerciseCard } from "@/components/skills/exercise-card"

const exercises = [
  {
    title: "DEAR MAN Scripting",
    description: "Write effective communication scripts",
    href: "/dashboard/skills/interpersonal/dear-man",
    icon: MessageSquare,
  },
  {
    title: "Relationship Pie Chart",
    description: "Visualize current vs desired priorities",
    href: "/dashboard/skills/interpersonal/relationship-pie",
    icon: PieChart,
  },
  {
    title: "Boundary Audits",
    description: "Assess boundaries with people in your life",
    href: "/dashboard/skills/interpersonal/boundary-audits",
    icon: Shield,
  },
]

export default function InterpersonalPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Interpersonal Skills"
        subtitle="Improve relationships and boundaries"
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
