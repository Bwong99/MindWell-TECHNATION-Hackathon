import Link from "next/link"
import { LucideIcon, Lock } from "lucide-react"

interface ExerciseCardProps {
  title: string
  description: string
  href: string
  icon: LucideIcon
  isComingSoon?: boolean
}

export function ExerciseCard({
  title,
  description,
  href,
  icon: Icon,
  isComingSoon = false,
}: ExerciseCardProps) {
  const CardContent = (
    <div
      className={`bg-white rounded-xl border p-5 transition-all ${
        isComingSoon
          ? "border-gray-200 opacity-60"
          : "border-gray-200 hover:border-emerald-300 hover:shadow-md"
      }`}
    >
      <div className="flex items-start gap-4">
        <div
          className={`w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0 ${
            isComingSoon
              ? "bg-gray-100 text-gray-400"
              : "bg-emerald-50 text-emerald-600"
          }`}
        >
          <Icon size={20} />
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <h4 className="font-medium text-gray-900">{title}</h4>
            {isComingSoon && (
              <span className="text-xs bg-gray-100 text-gray-500 px-2 py-0.5 rounded-full flex items-center gap-1">
                <Lock size={10} />
                Coming Soon
              </span>
            )}
          </div>
          <p className="text-sm text-gray-600 mt-1">{description}</p>
        </div>
      </div>
    </div>
  )

  if (isComingSoon) {
    return <div className="cursor-not-allowed">{CardContent}</div>
  }

  return (
    <Link href={href} className="block">
      {CardContent}
    </Link>
  )
}
