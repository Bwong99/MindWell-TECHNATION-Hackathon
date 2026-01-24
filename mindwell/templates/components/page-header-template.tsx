'use client';

import React from "react"

import Link from "next/link"
import { ArrowLeft, Info } from "lucide-react"

interface PageHeaderTemplateProps {
  title: string
  subtitle?: string
  backHref?: string
  showInfo?: boolean
  onInfoClick?: () => void
  rightContent?: React.ReactNode
}

/**
 * PAGE HEADER TEMPLATE
 * 
 * Placeholder Structure:
 * - [BACK_BUTTON]: Optional back navigation
 * - [TITLE]: Page title text
 * - [SUBTITLE]: Optional description
 * - [INFO_BUTTON]: Optional info tooltip trigger
 * - [RIGHT_CONTENT]: Optional right-aligned content slot
 */
export function PageHeaderTemplate({
  title = "[PAGE_TITLE]",
  subtitle = "[PAGE_SUBTITLE]",
  backHref,
  showInfo = false,
  onInfoClick,
  rightContent,
}: PageHeaderTemplateProps) {
  return (
    <header className="mb-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          {/* [BACK_BUTTON] */}
          {backHref && (
            <Link
              href={backHref}
              className="p-2 -ml-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors"
              aria-label="Go back"
            >
              <ArrowLeft size={20} />
            </Link>
          )}

          <div>
            {/* [TITLE] */}
            <h1 className="text-2xl font-bold text-gray-900">{title}</h1>
            
            {/* [SUBTITLE] */}
            {subtitle && (
              <p className="text-gray-600 mt-1">{subtitle}</p>
            )}
          </div>

          {/* [INFO_BUTTON] */}
          {showInfo && (
            <button
              onClick={onInfoClick}
              className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
              aria-label="More information"
            >
              <Info size={18} />
            </button>
          )}
        </div>

        {/* [RIGHT_CONTENT] */}
        {rightContent && (
          <div>{rightContent}</div>
        )}
      </div>
    </header>
  )
}
