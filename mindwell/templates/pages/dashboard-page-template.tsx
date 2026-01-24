"use client"

import Link from "next/link"

/**
 * DASHBOARD PAGE TEMPLATE
 * 
 * Placeholder Structure:
 * - [GREETING]: Time-based greeting with user name
 * - [STREAK_DISPLAY]: Flame icon with streak count
 * - [RADAR_CHART]: 6-axis spider chart for skills
 * - [QUICK_ACTIONS]: Grid of shortcut cards
 * - [RECENT_ACTIVITY]: List of recent entries
 */
export default function DashboardPageTemplate() {
  return (
    <div className="space-y-8">
      {/* [GREETING] */}
      <section>
        <h1 className="text-2xl font-bold text-gray-900">[GREETING], [USER_NAME]</h1>
        <p className="text-gray-600">[CURRENT_DATE]</p>
      </section>

      {/* [STREAK_DISPLAY] */}
      <section className="bg-white rounded-xl border border-gray-200 p-6">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 bg-orange-100 rounded-full flex items-center justify-center">
            <span className="text-2xl">🔥</span>
          </div>
          <div>
            <div className="text-4xl font-bold text-gray-900">[STREAK_COUNT]</div>
            <div className="text-gray-600">day streak</div>
            <div className="text-sm text-gray-500">Longest: [LONGEST_STREAK] days</div>
          </div>
        </div>
      </section>

      {/* [RADAR_CHART] */}
      <section className="bg-white rounded-xl border border-gray-200 p-6">
        <h2 className="font-semibold text-gray-900 mb-4">[SKILLS_PROGRESS_TITLE]</h2>
        <div className="h-64 bg-gray-100 rounded-lg flex items-center justify-center text-gray-500">
          [RADAR_CHART_PLACEHOLDER]
        </div>
      </section>

      {/* [QUICK_ACTIONS] */}
      <section>
        <h2 className="font-semibold text-gray-900 mb-4">[QUICK_ACTIONS_TITLE]</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <Link 
              key={i} 
              href="[QUICK_ACTION_HREF]"
              className="bg-white rounded-xl border border-gray-200 p-4 hover:border-emerald-300 transition-colors"
            >
              <div className="w-10 h-10 bg-gray-100 rounded-lg mb-3 flex items-center justify-center text-xs text-gray-500">
                icon
              </div>
              <h3 className="font-medium text-gray-900">[QUICK_ACTION_{i}_TITLE]</h3>
              <p className="text-sm text-gray-600">[QUICK_ACTION_{i}_DESC]</p>
            </Link>
          ))}
        </div>
      </section>

      {/* [RECENT_ACTIVITY] */}
      <section>
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-semibold text-gray-900">[RECENT_ACTIVITY_TITLE]</h2>
          <Link href="/dashboard/history" className="text-sm text-emerald-600 hover:text-emerald-700">
            [VIEW_ALL_LINK]
          </Link>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 divide-y divide-gray-100">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="p-4 flex items-center gap-4">
              <div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center text-xs text-gray-500">
                icon
              </div>
              <div className="flex-1">
                <div className="font-medium text-gray-900">[ACTIVITY_{i}_NAME]</div>
                <div className="text-sm text-gray-500">[ACTIVITY_{i}_TIME]</div>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}
