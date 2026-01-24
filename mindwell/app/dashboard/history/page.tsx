"use client"

import { useState, useEffect, useMemo } from "react"
import Link from "next/link"
import {
  Smile,
  Wind,
  Heart,
  FileText,
  Brain,
  Filter,
  Calendar,
  Search,
  Activity,
  AlertCircle,
  MessageSquare,
  Users,
  Shield,
  PenTool,
  Target,
  Loader2,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { PageHeader } from "@/components/shared/page-header"
import { Badge } from "@/components/ui/badge"
import { getHistoryEntries, type HistoryEntry } from "@/hooks/use-entries"

const categories = [
  { value: "all", label: "All Categories" },
  { value: "awareness", label: "Awareness" },
  { value: "emotional-regulation", label: "Emotional Regulation" },
  { value: "cognitive-restructuring", label: "Cognitive Restructuring" },
  { value: "exposure-behavioral", label: "Exposure & Behavioral" },
  { value: "interpersonal", label: "Interpersonal" },
  { value: "self-compassion", label: "Self-Compassion" },
]

const dateRanges = [
  { value: "7", label: "Last 7 days" },
  { value: "30", label: "Last 30 days" },
  { value: "90", label: "Last 90 days" },
  { value: "365", label: "All time" },
]

// Map entry types to icons
const getEntryIcon = (type: string) => {
  const iconMap: Record<string, React.ComponentType<{ size?: number }>> = {
    'Mood Tracking': Smile,
    'Thought Record': FileText,
    'Box Breathing': Wind,
    '5-4-3-2-1 Grounding': Brain,
    'TIPP Skills': Activity,
    'Butterfly Hug': Heart,
    'Safe Place': Heart,
    'Urge Surfing': Activity,
    'Gratitude Journal': Heart,
    'Symptom Diary': AlertCircle,
    'Activity Scheduling': Calendar,
    'Worry Time': Brain,
    'Cognitive Distortions': Brain,
    'Fact Checking': FileText,
    'Double Standard': MessageSquare,
    'Cost-Benefit Analysis': FileText,
    'Comfort Zone Challenge': Target,
    'DEAR MAN Script': MessageSquare,
    'Relationship Pie': Users,
    'Boundary Audit': Shield,
    'Inner Child Letter': PenTool,
  }
  return iconMap[type] || FileText
}

// Format timestamp to relative date label
const getDateLabel = (date: Date): string => {
  const now = new Date()
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  const entryDate = new Date(date.getFullYear(), date.getMonth(), date.getDate())
  const diffDays = Math.floor((today.getTime() - entryDate.getTime()) / (1000 * 60 * 60 * 24))

  if (diffDays === 0) return 'Today'
  if (diffDays === 1) return 'Yesterday'
  if (diffDays < 7) return `${diffDays} days ago`
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
}

// Format timestamp to time string
const getTimeLabel = (date: Date): string => {
  return date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true })
}

// Group entries by date
interface GroupedEntries {
  date: string
  entries: HistoryEntry[]
}

const groupEntriesByDate = (entries: HistoryEntry[]): GroupedEntries[] => {
  const groups: Record<string, HistoryEntry[]> = {}
  
  for (const entry of entries) {
    const dateLabel = getDateLabel(entry.timestamp)
    if (!groups[dateLabel]) {
      groups[dateLabel] = []
    }
    groups[dateLabel].push(entry)
  }

  // Convert to array and maintain order
  const result: GroupedEntries[] = []
  const dateOrder = ['Today', 'Yesterday']
  
  // First add Today and Yesterday in order
  for (const date of dateOrder) {
    if (groups[date]) {
      result.push({ date, entries: groups[date] })
      delete groups[date]
    }
  }
  
  // Then add remaining dates sorted by the first entry's timestamp
  const remaining = Object.entries(groups)
    .map(([date, entries]) => ({ date, entries }))
    .sort((a, b) => b.entries[0].timestamp.getTime() - a.entries[0].timestamp.getTime())
  
  result.push(...remaining)
  
  return result
}

export default function HistoryPage() {
  const [selectedCategory, setSelectedCategory] = useState("all")
  const [selectedDateRange, setSelectedDateRange] = useState("30")
  const [searchQuery, setSearchQuery] = useState("")
  const [entries, setEntries] = useState<HistoryEntry[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // Fetch entries when date range changes
  useEffect(() => {
    const fetchEntries = async () => {
      setIsLoading(true)
      setError(null)
      try {
        const days = selectedDateRange === 'all' ? 365 : parseInt(selectedDateRange)
        const data = await getHistoryEntries(days)
        setEntries(data)
      } catch (err) {
        console.error('Failed to fetch history entries:', err)
        setError('Failed to load history entries')
      } finally {
        setIsLoading(false)
      }
    }

    fetchEntries()
  }, [selectedDateRange])

  // Filter and group entries
  const filteredData = useMemo(() => {
    const filtered = entries.filter((entry) => {
      const matchesCategory = selectedCategory === "all" || entry.category === selectedCategory
      const matchesSearch = !searchQuery ||
        entry.type.toLowerCase().includes(searchQuery.toLowerCase()) ||
        entry.preview.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (entry.tags && entry.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase())))
      return matchesCategory && matchesSearch
    })

    return groupEntriesByDate(filtered)
  }, [entries, selectedCategory, searchQuery])

  return (
    <div className="space-y-6">
      <PageHeader
        title="History"
        subtitle="View and filter your past entries"
      />

      {/* Filters */}
      <div className="bg-white rounded-xl border border-gray-200 p-4">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <Input
              placeholder="Search entries..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
          <div className="flex gap-2">
            <Select value={selectedCategory} onValueChange={setSelectedCategory}>
              <SelectTrigger className="w-[180px]">
                <Filter size={16} className="mr-2 text-gray-400" />
                <SelectValue placeholder="Category" />
              </SelectTrigger>
              <SelectContent>
                {categories.map((cat) => (
                  <SelectItem key={cat.value} value={cat.value}>
                    {cat.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={selectedDateRange} onValueChange={setSelectedDateRange}>
              <SelectTrigger className="w-[150px]">
                <Calendar size={16} className="mr-2 text-gray-400" />
                <SelectValue placeholder="Date range" />
              </SelectTrigger>
              <SelectContent>
                {dateRanges.map((range) => (
                  <SelectItem key={range.value} value={range.value}>
                    {range.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>

      {/* Loading State */}
      {isLoading && (
        <div className="bg-white rounded-xl border border-gray-200 p-12 text-center">
          <Loader2 className="w-8 h-8 animate-spin text-emerald-600 mx-auto mb-4" />
          <p className="text-gray-600">Loading your history...</p>
        </div>
      )}

      {/* Error State */}
      {error && !isLoading && (
        <div className="bg-white rounded-xl border border-red-200 p-12 text-center">
          <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <AlertCircle className="text-red-500" size={24} />
          </div>
          <h3 className="text-lg font-semibold text-gray-900 mb-2">
            Error Loading History
          </h3>
          <p className="text-gray-600 mb-4">{error}</p>
          <Button 
            onClick={() => window.location.reload()} 
            className="bg-emerald-600 hover:bg-emerald-700"
          >
            Try Again
          </Button>
        </div>
      )}

      {/* Entry List */}
      {!isLoading && !error && (
        <>
          {filteredData.length === 0 ? (
            <div className="bg-white rounded-xl border border-gray-200 p-12 text-center">
              <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <FileText className="text-gray-400" size={24} />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                No entries found
              </h3>
              <p className="text-gray-600 mb-4">
                {searchQuery || selectedCategory !== "all"
                  ? "Try adjusting your filters"
                  : "Start tracking to see your history here"}
              </p>
              <Button asChild className="bg-emerald-600 hover:bg-emerald-700">
                <Link href="/dashboard/skills">Start Tracking</Link>
              </Button>
            </div>
          ) : (
            <div className="space-y-6">
              {filteredData.map((group) => (
                <div key={group.date}>
                  <h3 className="text-sm font-medium text-gray-500 mb-3">
                    {group.date}
                  </h3>
                  <div className="bg-white rounded-xl border border-gray-200 divide-y divide-gray-100">
                    {group.entries.map((entry) => {
                      const Icon = getEntryIcon(entry.type)
                      return (
                        <div
                          key={entry.id}
                          className="p-4 hover:bg-gray-50 transition-colors cursor-pointer"
                        >
                          <div className="flex items-start gap-4">
                            <div className="w-10 h-10 bg-emerald-50 rounded-lg flex items-center justify-center text-emerald-600 flex-shrink-0">
                              <Icon size={18} />
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center justify-between gap-2">
                                <h4 className="font-medium text-gray-900">
                                  {entry.type}
                                </h4>
                                <span className="text-sm text-gray-500">
                                  {getTimeLabel(entry.timestamp)}
                                </span>
                              </div>
                              <p className="text-sm text-gray-600 mt-1 line-clamp-1">
                                {entry.preview}
                              </p>
                              {entry.tags && entry.tags.length > 0 && (
                                <div className="flex gap-1.5 mt-2 flex-wrap">
                                  {entry.tags.slice(0, 3).map((tag) => (
                                    <Badge key={tag} variant="secondary" className="text-xs">
                                      {tag}
                                    </Badge>
                                  ))}
                                  {entry.tags.length > 3 && (
                                    <Badge variant="secondary" className="text-xs">
                                      +{entry.tags.length - 3} more
                                    </Badge>
                                  )}
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      )
                    })}
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  )
}
