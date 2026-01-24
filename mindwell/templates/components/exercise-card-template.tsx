import Link from "next/link"
import { type LucideIcon, Lock } from "lucide-react"

interface ExerciseCardTemplateProps {
  title: string
  description: string
  href: string
  icon?: LucideIcon
  isComingSoon?: boolean
}

/**
 * EXERCISE CARD TEMPLATE
 * 
 * Placeholder Structure:
 * - [ICON]: Exercise icon
 * - [TITLE]: Exercise name
 * - [DESCRIPTION]: Brief exercise description
 * - [COMING_SOON_BADGE]: Badge for unavailable exercises
 * - [LINK_WRAPPER]: Clickable area (disabled for coming soon)
 */
export function ExerciseCardTemplate({
  title = "[EXERCISE_TITLE]",
  description = "[EXERCISE_DESCRIPTION]",
  href = "/dashboard/skills/[category]/[exercise]",
  icon: Icon,
  isComingSoon = false,
}: ExerciseCardTemplateProps) {
  const CardContent = (
    <div
      className={`bg-white rounded-xl border p-5 transition-all ${
        isComingSoon
          ? "border-gray-200 opacity-60 cursor-not-allowed"
          : "border-gray-200 hover:border-emerald-300 hover:shadow-md cursor-pointer"
      }`}
    >
      <div className="flex items-start gap-4">
        {/* [ICON] */}
        <div
          className={`w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0 ${
            isComingSoon
              ? "bg-gray-100 text-gray-400"
              : "bg-emerald-50 text-emerald-600"
          }`}
        >
          {Icon ? <Icon size={20} /> : (
            <div className="text-[6px] text-gray-400">icon</div>
          )}
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            {/* [TITLE] */}
            <h4 className="font-medium text-gray-900">{title}</h4>

            {/* [COMING_SOON_BADGE] */}
            {isComingSoon && (
              <span className="text-xs bg-gray-100 text-gray-500 px-2 py-0.5 rounded-full flex items-center gap-1">
                <Lock size={10} />
                Coming Soon
              </span>
            )}
          </div>

          {/* [DESCRIPTION] */}
          <p className="text-sm text-gray-600 mt-1">{description}</p>
        </div>
      </div>
    </div>
  )

  if (isComingSoon) {
    return CardContent
  }

  return (
    <Link href={href} className="block">
      {CardContent}
    </Link>
  )
}
