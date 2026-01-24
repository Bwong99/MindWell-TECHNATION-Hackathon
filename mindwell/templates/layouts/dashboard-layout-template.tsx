"use client"

import React from "react"

import Link from "next/link"
import { Home, Grid3X3, MessageCircle, Clock, Settings, Menu, X, Flame } from "lucide-react"
import { useState } from "react"

interface DashboardLayoutTemplateProps {
  children: React.ReactNode
}

/**
 * DASHBOARD LAYOUT TEMPLATE
 * 
 * Placeholder Structure:
 * - [HEADER]: Top navigation with logo, nav links, user avatar
 * - [SIDEBAR]: Left sidebar with navigation (desktop only)
 * - [MOBILE_NAV]: Bottom tab bar (mobile only)
 * - [MAIN_CONTENT]: Children slot for page content
 * - [USER_AVATAR]: User profile dropdown
 * - [STREAK_DISPLAY]: Current streak count
 */

const navLinks = [
  { href: "/dashboard", label: "Dashboard", icon: Home },
  { href: "/dashboard/skills", label: "Skills", icon: Grid3X3 },
  { href: "/dashboard/chat", label: "Chat", icon: MessageCircle },
  { href: "/dashboard/history", label: "History", icon: Clock },
  { href: "/dashboard/settings", label: "Settings", icon: Settings },
]

export function DashboardLayoutTemplate({ children }: DashboardLayoutTemplateProps) {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  return (
    <div className="min-h-screen bg-gray-50">
      {/* [HEADER] - Top navigation bar */}
      <header className="fixed top-0 left-0 right-0 h-16 bg-white border-b border-gray-200 z-50 flex items-center justify-between px-4 lg:px-6">
        {/* Logo */}
        <Link href="/dashboard" className="flex items-center gap-2">
          <div className="w-8 h-8 bg-gray-300 flex items-center justify-center text-[8px] text-gray-500">
            logo.svg
          </div>
          <span className="font-semibold text-gray-900 hidden sm:block">[APP_NAME]</span>
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden lg:flex items-center gap-6">
          {navLinks.slice(0, 4).map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="text-sm text-gray-600 hover:text-emerald-600 transition-colors"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        {/* User Avatar & Mobile Menu Toggle */}
        <div className="flex items-center gap-4">
          {/* [USER_AVATAR] */}
          <div className="w-8 h-8 rounded-full bg-gray-300 flex items-center justify-center text-[6px] text-gray-500">
            avatar
          </div>
          <button
            className="lg:hidden p-2"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label="Toggle menu"
          >
            {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </header>

      {/* [SIDEBAR] - Left sidebar (desktop only) */}
      <aside
        className={`fixed top-16 left-0 bottom-0 bg-white border-r border-gray-200 z-40 transition-all duration-300 hidden lg:flex flex-col ${
          sidebarCollapsed ? "w-16" : "w-64"
        }`}
      >
        <nav className="flex-1 p-4">
          <ul className="space-y-2">
            {navLinks.map((link) => {
              const Icon = link.icon
              return (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="flex items-center gap-3 px-3 py-2 rounded-lg text-gray-600 hover:bg-emerald-50 hover:text-emerald-600 transition-colors"
                  >
                    <Icon size={20} />
                    {!sidebarCollapsed && <span>{link.label}</span>}
                  </Link>
                </li>
              )
            })}
          </ul>
        </nav>

        {/* [STREAK_DISPLAY] */}
        {!sidebarCollapsed && (
          <div className="p-4 border-t border-gray-200">
            <div className="flex items-center gap-2 text-orange-500">
              <Flame size={20} />
              <span className="font-semibold">[X] day streak</span>
            </div>
          </div>
        )}

        {/* Collapse toggle */}
        <button
          onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
          className="p-4 text-gray-400 hover:text-gray-600 text-sm"
        >
          {sidebarCollapsed ? ">" : "<"}
        </button>
      </aside>

      {/* [MAIN_CONTENT] */}
      <main
        className={`pt-16 pb-20 lg:pb-8 transition-all duration-300 ${
          sidebarCollapsed ? "lg:pl-16" : "lg:pl-64"
        }`}
      >
        <div className="p-4 lg:p-8">{children}</div>
      </main>

      {/* [MOBILE_NAV] - Bottom tab bar (mobile only) */}
      <nav className="fixed bottom-0 left-0 right-0 h-16 bg-white border-t border-gray-200 lg:hidden flex items-center justify-around z-50">
        {navLinks.slice(0, 5).map((link) => {
          const Icon = link.icon
          return (
            <Link
              key={link.href}
              href={link.href}
              className="flex flex-col items-center gap-1 text-gray-600 hover:text-emerald-600"
            >
              <Icon size={20} />
              <span className="text-xs">{link.label}</span>
            </Link>
          )
        })}
      </nav>
    </div>
  )
}
