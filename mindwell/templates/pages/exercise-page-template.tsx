"use client"

import Link from "next/link"

/**
 * EXERCISE PAGE TEMPLATE
 * 
 * Placeholder Structure:
 * - [PAGE_HEADER]: Title with back button
 * - [EXERCISE_FORM]: Main interactive exercise area
 * - [PAST_ENTRIES]: List of previous entries
 * - [SAVE_BUTTON]: Primary action to save progress
 */
export default function ExercisePageTemplate() {
  return (
    <div className="space-y-6">
      {/* [PAGE_HEADER] */}
      <header className="mb-6">
        <div className="flex items-center gap-3">
          <Link 
            href="/dashboard/skills/[CATEGORY]"
            className="p-2 -ml-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg"
          >
            ← Back
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">[EXERCISE_TITLE]</h1>
            <p className="text-gray-600 mt-1">[EXERCISE_DESCRIPTION]</p>
          </div>
        </div>
      </header>

      {/* [EXERCISE_FORM] */}
      <section className="bg-white rounded-xl border border-gray-200 p-6">
        <h2 className="font-semibold text-gray-900 mb-4">[FORM_TITLE]</h2>
        
        <form className="space-y-4">
          {/* [FORM_FIELD_1] */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              [FIELD_1_LABEL]
            </label>
            <textarea 
              className="w-full px-4 py-2 border border-gray-300 rounded-lg"
              placeholder="[FIELD_1_PLACEHOLDER]"
              rows={3}
            />
            <p className="text-xs text-gray-500 mt-1">[FIELD_1_HELPER]</p>
          </div>

          {/* [FORM_FIELD_2] */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              [FIELD_2_LABEL]
            </label>
            <input 
              type="text"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg"
              placeholder="[FIELD_2_PLACEHOLDER]"
            />
          </div>

          {/* [SLIDER_FIELD] */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              [SLIDER_LABEL]: [SLIDER_VALUE]
            </label>
            <input 
              type="range"
              min="1"
              max="10"
              className="w-full"
            />
            <div className="flex justify-between text-xs text-gray-500">
              <span>1</span>
              <span>10</span>
            </div>
          </div>

          {/* [SAVE_BUTTON] */}
          <button
            type="submit"
            className="w-full bg-emerald-600 text-white py-2.5 rounded-lg font-medium hover:bg-emerald-700"
          >
            [SAVE_BUTTON_TEXT]
          </button>
        </form>
      </section>

      {/* [PAST_ENTRIES] */}
      <section>
        <h2 className="font-semibold text-gray-900 mb-4">[PAST_ENTRIES_TITLE]</h2>
        <div className="bg-white rounded-xl border border-gray-200 divide-y divide-gray-100">
          {[1, 2, 3].map((i) => (
            <div key={i} className="p-4">
              <div className="flex items-start justify-between">
                <div>
                  <div className="font-medium text-gray-900">[ENTRY_{i}_TITLE]</div>
                  <div className="text-sm text-gray-600 mt-1">[ENTRY_{i}_PREVIEW]</div>
                </div>
                <div className="text-sm text-gray-500">[ENTRY_{i}_DATE]</div>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}
