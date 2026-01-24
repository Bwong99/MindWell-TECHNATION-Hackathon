"use client"

import React from "react"

import Link from "next/link"

interface AuthLayoutTemplateProps {
  children: React.ReactNode
  showLoginLink?: boolean
}

/**
 * AUTH LAYOUT TEMPLATE
 * 
 * Placeholder Structure:
 * - [LOGO_PLACEHOLDER]: Replace with actual logo component
 * - [FORM_CONTENT]: Children slot for auth forms
 * - [ALTERNATE_AUTH_LINK]: Link to opposite auth action
 * - [FOOTER_TEXT]: Copyright and legal links
 */
export function AuthLayoutTemplate({ children, showLoginLink = false }: AuthLayoutTemplateProps) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 to-teal-50 flex flex-col items-center justify-center p-4">
      {/* [LOGO_PLACEHOLDER] */}
      <div className="mb-8">
        <div className="w-12 h-12 bg-gray-300 flex items-center justify-center text-xs text-gray-500">
          logo.svg
        </div>
      </div>

      {/* [FORM_CONTENT] - Card wrapper for form content */}
      <div className="w-full max-w-[400px] bg-white rounded-xl shadow-lg p-8">
        {children}
      </div>

      {/* [ALTERNATE_AUTH_LINK] */}
      <div className="mt-6 text-sm text-gray-600">
        {showLoginLink ? (
          <p>
            Already have an account?{" "}
            <Link href="/login" className="text-emerald-600 hover:text-emerald-700 font-medium">
              Log in
            </Link>
          </p>
        ) : (
          <p>
            Don&apos;t have an account?{" "}
            <Link href="/signup" className="text-emerald-600 hover:text-emerald-700 font-medium">
              Sign up
            </Link>
          </p>
        )}
      </div>

      {/* [FOOTER_TEXT] */}
      <footer className="mt-8 text-xs text-gray-400">
        <p>&copy; {new Date().getFullYear()} [COMPANY_NAME]. All rights reserved.</p>
      </footer>
    </div>
  )
}
