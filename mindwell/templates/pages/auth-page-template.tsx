"use client"

import Link from "next/link"

/**
 * AUTH PAGE TEMPLATE
 * 
 * Placeholder Structure:
 * - [PAGE_TITLE]: Welcome Back / Create Account / Reset Password
 * - [PAGE_SUBTITLE]: Context for the page
 * - [FORM_FIELDS]: Email, password, etc.
 * - [SUBMIT_BUTTON]: Primary action button
 * - [ALTERNATE_LINK]: Link to opposite auth action
 */
export default function AuthPageTemplate() {
  return (
    <div>
      {/* [PAGE_TITLE] */}
      <h1 className="text-2xl font-bold text-gray-900 mb-2">[PAGE_TITLE]</h1>
      
      {/* [PAGE_SUBTITLE] */}
      <p className="text-gray-600 mb-6">[PAGE_SUBTITLE]</p>

      {/* [FORM] */}
      <form className="space-y-4">
        {/* [EMAIL_FIELD] */}
        <div>
          <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">
            Email
          </label>
          <input
            type="email"
            id="email"
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none"
            placeholder="[EMAIL_PLACEHOLDER]"
          />
        </div>

        {/* [PASSWORD_FIELD] */}
        <div>
          <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-1">
            Password
          </label>
          <input
            type="password"
            id="password"
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none"
            placeholder="[PASSWORD_PLACEHOLDER]"
          />
        </div>

        {/* [FORGOT_PASSWORD_LINK] - Show only on login */}
        <div className="text-right">
          <Link href="/forgot-password" className="text-sm text-emerald-600 hover:text-emerald-700">
            [FORGOT_PASSWORD_TEXT]
          </Link>
        </div>

        {/* [SUBMIT_BUTTON] */}
        <button
          type="submit"
          className="w-full bg-emerald-600 text-white py-2.5 rounded-lg font-medium hover:bg-emerald-700 transition-colors"
        >
          [SUBMIT_BUTTON_TEXT]
        </button>
      </form>

      {/* [ALTERNATE_LINK] */}
      <p className="text-center text-sm text-gray-600 mt-6">
        [ALTERNATE_TEXT]{" "}
        <Link href="[ALTERNATE_HREF]" className="text-emerald-600 hover:text-emerald-700 font-medium">
          [ALTERNATE_LINK_TEXT]
        </Link>
      </p>
    </div>
  )
}
