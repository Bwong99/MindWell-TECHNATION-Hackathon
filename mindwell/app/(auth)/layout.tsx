import React from "react"
import Link from "next/link"
import { Leaf } from "lucide-react"

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 to-teal-50 flex flex-col items-center justify-center p-4">
      {/* Logo */}
      <Link href="/" className="mb-8 flex items-center gap-2">
        <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center">
          <Leaf size={24} />
        </div>
        <span className="text-xl font-bold text-gray-900">MindWell</span>
      </Link>

      {/* Form Card */}
      <div className="w-full max-w-[400px] bg-white rounded-xl shadow-lg p-8">
        {children}
      </div>

      {/* Footer */}
      <footer className="mt-8 text-xs text-gray-400 text-center">
        <p>&copy; {new Date().getFullYear()} MindWell. All rights reserved.</p>
        <div className="mt-2 flex gap-4 justify-center">
          <Link href="#" className="hover:text-gray-600">Privacy Policy</Link>
          <Link href="#" className="hover:text-gray-600">Terms of Service</Link>
        </div>
      </footer>
    </div>
  )
}
