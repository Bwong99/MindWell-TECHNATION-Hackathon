"use client"

import { useState } from "react"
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
  { value: "all", label: "All time" },
]

// Mock data
const historyData = [
  {
    date: "Today",
    entries: [
      {
        id: 1,
        type: "Mood Tracking",
        category: "awareness",
        preview: "Mood: 7/10 - Feeling pretty good today",
        time: "2:30 PM",
        icon: Smile,
        tags: ["Work", "Exercise"],
      },
      {
        id: 2,
        type: "Box Breathing",
        category: "emotional-regulation",
        preview: "4 cycles completed - Mood improved from 5 to 7",
        time: "10:15 AM",
        icon: Wind,
      },
    ],
  },
  {
    date: "Yesterday",
    entries: [
      {
        id: 3,
        type: "Gratitude Journal",
        category: "self-compassion",
        preview: "1. Morning coffee 2. Call with friend 3. Sunny weather",
        time: "9:00 PM",
        icon: Heart,
      },
      {
        id: 4,
        type: "Thought Record",
        category: "awareness",
        preview: "Situation: Meeting at work - Felt anxious about presenting",
        time: "3:45 PM",
        icon: FileText,
      },
    ],
  },
  {
    date: "2 days ago",
    entries: [
      {
        id: 5,
        type: "5-4-3-2-1 Grounding",
        category: "emotional-regulation",
        preview: "Completed full exercise during lunch break",
        time: "12:30 PM",
        icon: Brain,
      },
      {
        id: 6,
        type: "Mood Tracking",
        category: "awareness",
        preview: "Mood: 5/10 - Feeling a bit stressed",
        time: "8:00 AM",
        icon: Smile,
        tags: ["Sleep", "Stress"],
      },
    ],
  },
]

export default function HistoryPage() {
  const [selectedCategory, setSelectedCategory] = useState("all")
  const [selectedDateRange, setSelectedDateRange] = useState("30")
  const [searchQuery, setSearchQuery] = useState("")

  const filteredData = historyData
    .map((group) => ({
      ...group,
      entries: group.entries.filter((entry) => {
        const matchesCategory =
          selectedCategory === "all" || entry.category === selectedCategory
        const matchesSearch =
          !searchQuery ||
          entry.type.toLowerCase().includes(searchQuery.toLowerCase()) ||
          entry.preview.toLowerCase().includes(searchQuery.toLowerCase())
        return matchesCategory && matchesSearch
      }),
    }))
    .filter((group) => group.entries.length > 0)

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

      {/* Entry List */}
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
                  const Icon = entry.icon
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
                              {entry.time}
                            </span>
                          </div>
                          <p className="text-sm text-gray-600 mt-1 line-clamp-1">
                            {entry.preview}
                          </p>
                          {entry.tags && (
                            <div className="flex gap-1.5 mt-2">
                              {entry.tags.map((tag) => (
                                <Badge key={tag} variant="secondary" className="text-xs">
                                  {tag}
                                </Badge>
                              ))}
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
    </div>
  )
}
