import Link from "next/link"
import { type LucideIcon } from "lucide-react"

interface SkillCategoryCardTemplateProps {
  title: string
  description: string
  href: string
  icon: LucideIcon
  exerciseCount: number
  progress?: number
}

/**
 * SKILL CATEGORY CARD TEMPLATE
 * 
 * Placeholder Structure:
 * - [ICON]: Category icon
 * - [TITLE]: Category name
 * - [DESCRIPTION]: Brief category description
 * - [EXERCISE_COUNT]: Number of exercises badge
 * - [PROGRESS_BAR]: Visual progress indicator
 */
export function SkillCategoryCardTemplate({
  title = "[CATEGORY_TITLE]",
  description = "[CATEGORY_DESCRIPTION]",
  href = "/dashboard/skills/[category]",
  icon: Icon,
  exerciseCount = 0,
  progress = 0,
}: SkillCategoryCardTemplateProps) {
  return (
    <Link href={href} className="block group">
      <div className="bg-white rounded-xl border border-gray-200 p-6 hover:border-emerald-300 hover:shadow-md transition-all">
        {/* [ICON] */}
        <div className="w-12 h-12 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center mb-4 group-hover:bg-emerald-100 transition-colors">
          {Icon ? <Icon size={24} /> : (
            <div className="text-[8px] text-gray-400">icon</div>
          )}
        </div>

        {/* [TITLE] */}
        <h3 className="font-semibold text-gray-900 mb-1">{title}</h3>

        {/* [DESCRIPTION] */}
        <p className="text-sm text-gray-600 mb-4">{description}</p>

        {/* [EXERCISE_COUNT] */}
        <div className="flex items-center justify-between">
          <span className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded-full">
            {exerciseCount} exercises
          </span>

          {/* [PROGRESS_BAR] */}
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
