import Link from "next/link"

/**
 * SKILLS OVERVIEW PAGE TEMPLATE
 * 
 * Placeholder Structure:
 * - [PAGE_TITLE]: "Skills"
 * - [PAGE_SUBTITLE]: Description of skills section
 * - [CATEGORY_CARDS]: 6 skill category cards in grid
 */
export default function SkillsPageTemplate() {
  return (
    <div className="space-y-6">
      {/* Page Header */}
      <header className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">[PAGE_TITLE]</h1>
        <p className="text-gray-600 mt-1">[PAGE_SUBTITLE]</p>
      </header>

      {/* Category Cards Grid */}
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {[1, 2, 3, 4, 5, 6].map((i) => (
          <Link 
            key={i} 
            href="/dashboard/skills/[CATEGORY_SLUG]"
            className="block group"
          >
            <div className="bg-white rounded-xl border border-gray-200 p-6 hover:border-emerald-300 hover:shadow-md transition-all">
              {/* Icon */}
              <div className="w-12 h-12 rounded-lg bg-emerald-50 mb-4 flex items-center justify-center text-xs text-gray-500">
                icon
              </div>

              {/* Title */}
              <h3 className="font-semibold text-gray-900 mb-1">[CATEGORY_{i}_TITLE]</h3>

              {/* Description */}
              <p className="text-sm text-gray-600 mb-4">[CATEGORY_{i}_DESCRIPTION]</p>

              {/* Footer */}
              <div className="flex items-center justify-between">
                <span className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded-full">
                  [X] exercises
                </span>
                <div className="flex items-center gap-2">
                  <div className="w-16 h-1.5 bg-gray-200 rounded-full overflow-hidden">
                    <div className="h-full bg-emerald-500 rounded-full w-[X]%" />
                  </div>
                  <span className="text-xs text-gray-500">[X]%</span>
                </div>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  )
}
