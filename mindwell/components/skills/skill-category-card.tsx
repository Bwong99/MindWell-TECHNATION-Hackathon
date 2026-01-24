import Link from "next/link"
import { LucideIcon } from "lucide-react"

interface SkillCategoryCardProps {
  title: string
  description: string
  href: string
  icon: LucideIcon
  exerciseCount: number
  progress?: number
}

export function SkillCategoryCard({
  title,
  description,
  href,
  icon: Icon,
  exerciseCount,
  progress = 0,
}: SkillCategoryCardProps) {
  return (
    <Link href={href} className="block group">
      <div className="bg-white rounded-xl border border-gray-200 p-6 hover:border-emerald-300 hover:shadow-md transition-all h-full">
        <div className="w-12 h-12 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center mb-4 group-hover:bg-emerald-100 transition-colors">
          <Icon size={24} />
        </div>

        <h3 className="font-semibold text-gray-900 mb-1">{title}</h3>
        <p className="text-sm text-gray-600 mb-4 line-clamp-2">{description}</p>

        <div className="flex items-center justify-between">
          <span className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded-full">
            {exerciseCount} exercises
          </span>

          <div className="flex items-center gap-2">
            <div className="w-16 h-1.5 bg-gray-200 rounded-full overflow-hidden">
              <div
                className="h-full bg-emerald-500 rounded-full transition-all"
                style={{ width: `${progress}%` }}
              />
            </div>
            <span className="text-xs text-gray-500">{progress}%</span>
          </div>
        </div>
      </div>
    </Link>
  )
}
