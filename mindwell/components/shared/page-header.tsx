"use client"

import React from "react"

import Link from "next/link"
import { ArrowLeft, Info } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"

interface PageHeaderProps {
  title: string
  subtitle?: string
  backHref?: string
  infoText?: string
  rightContent?: React.ReactNode
}

export function PageHeader({
  title,
  subtitle,
  backHref,
  infoText,
  rightContent,
}: PageHeaderProps) {
  return (
    <header className="mb-6">
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-start gap-3">
          {backHref && (
            <Link href={backHref}>
              <Button
                variant="ghost"
                size="icon"
                className="h-9 w-9 -ml-2 mt-0.5"
                aria-label="Go back"
              >
                <ArrowLeft size={18} />
              </Button>
            </Link>
          )}

          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-bold text-gray-900 text-balance">{title}</h1>
              {infoText && (
                <TooltipProvider>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <button className="text-gray-400 hover:text-gray-600">
                        <Info size={16} />
                      </button>
                    </TooltipTrigger>
                    <TooltipContent className="max-w-xs">
                      <p>{infoText}</p>
                    </TooltipContent>
                  </Tooltip>
                </TooltipProvider>
              )}
            </div>
            {subtitle && (
              <p className="text-gray-600 mt-1 text-pretty">{subtitle}</p>
            )}
          </div>
        </div>

        {rightContent && <div className="flex-shrink-0">{rightContent}</div>}
      </div>
    </header>
  )
}
