"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import {
  Flame,
  Smile,
  Wind,
  Heart,
  FileText,
  Clock,
  Brain,
  Mountain,
  Users,
  Sparkles,
  Activity,
  AlertCircle,
  Calendar,
  MessageSquare,
  Scale,
  Shield,
  Baby,
  PieChart,
  type LucideIcon,
} from "lucide-react"
import {
  Radar,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  ResponsiveContainer,
} from "recharts"
import { Button } from "@/components/ui/button"
import { SentimentAnalysis } from "@/components/dashboard/sentiment-analysis"
import { useAuth } from "@/hooks/use-auth"
import { useStreak } from "@/hooks/use-streak"
import { useSkillScores } from "@/hooks/use-skill-scores"
import { getRecentActivity, type RecentActivityEntry } from "@/hooks/use-entries"

function getGreeting() {
  const hour = new Date().getHours()
  if (hour < 12) return "Good morning"
  if (hour < 18) return "Good afternoon"
  return "Good evening"
}

function formatDate() {
  return new Date().toLocaleDateString("en-US", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  })
}

const quickActions = [
  {
    title: "Log Mood",
    description: "Track your current mood",
    href: "/dashboard/skills/awareness/mood-tracking",
    icon: Smile,
  },
  {
    title: "Box Breathing",
    description: "Quick calming exercise",
    href: "/dashboard/skills/emotional-regulation/box-breathing",
    icon: Wind,
  },
  {
    title: "Gratitude Entry",
    description: "Record three gratitudes",
    href: "/dashboard/skills/self-compassion/gratitude-journal",
    icon: Heart,
  },
  {
    title: "Thought Record",
    description: "Log a thought pattern",
    href: "/dashboard/skills/awareness/thought-records",
    icon: FileText,
  },
]

const skillCategories = [
  { name: "Awareness", href: "/dashboard/skills/awareness", icon: Brain },
  { name: "Emotional Regulation", href: "/dashboard/skills/emotional-regulation", icon: Heart },
  { name: "Cognitive", href: "/dashboard/skills/cognitive-restructuring", icon: Brain },
  { name: "Exposure", href: "/dashboard/skills/exposure-behavioral", icon: Mountain },
  { name: "Interpersonal", href: "/dashboard/skills/interpersonal", icon: Users },
  { name: "Self-Compassion", href: "/dashboard/skills/self-compassion", icon: Sparkles },
]

// Map activity types to icons
const activityIconMap: Record<string, LucideIcon> = {
  'Mood Tracking': Smile,
  'Thought Record': FileText,
  'Box Breathing': Wind,
  '5-4-3-2-1 Grounding': Brain,
  'TIPP Skills': Activity,
  'Butterfly Hug': Heart,
  'Safe Place': Mountain,
  'Urge Surfing': Wind,
  'Gratitude Journal': Heart,
  'Symptom Diary': AlertCircle,
  'Activity Scheduling': Calendar,
  'Worry Time': Brain,
  'Cognitive Distortions': Brain,
  'Fact Checking': Scale,
  'Double Standard': MessageSquare,
  'Cost-Benefit Analysis': Scale,
  'Comfort Zone Challenge': Mountain,
  'DEAR MAN Script': MessageSquare,
  'Relationship Pie': PieChart,
  'Boundary Audit': Shield,
  'Inner Child Letter': Baby,
}

// Format relative time (e.g., "2 hours ago", "Yesterday")
function formatRelativeTime(date: Date): string {
  const now = new Date()
  const diffMs = now.getTime() - date.getTime()
  const diffSeconds = Math.floor(diffMs / 1000)
  const diffMinutes = Math.floor(diffSeconds / 60)
  const diffHours = Math.floor(diffMinutes / 60)
  const diffDays = Math.floor(diffHours / 24)

  if (diffMinutes < 1) {
    return 'Just now'
  } else if (diffMinutes < 60) {
    return `${diffMinutes} minute${diffMinutes === 1 ? '' : 's'} ago`
  } else if (diffHours < 24) {
    return `${diffHours} hour${diffHours === 1 ? '' : 's'} ago`
  } else if (diffDays === 1) {
    return 'Yesterday'
  } else if (diffDays < 7) {
    return `${diffDays} days ago`
  } else {
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
  }
}

export default function DashboardPage() {
  const { user, profile } = useAuth()
  const { streak, loading: streakLoading } = useStreak()
  const { scores, loading: scoresLoading } = useSkillScores()
  const [recentActivity, setRecentActivity] = useState<RecentActivityEntry[]>([])
  const [activityLoading, setActivityLoading] = useState(true)

  // Fetch recent activity on mount
  useEffect(() => {
    const fetchActivity = async () => {
      setActivityLoading(true)
      try {
        const data = await getRecentActivity(5)
        setRecentActivity(data)
      } catch (err) {
        console.error('Failed to fetch recent activity:', err)
      } finally {
        setActivityLoading(false)
      }
    }
    fetchActivity()
  }, [])

  // Get display name: prefer profile.display_name, fallback to user_metadata, then email prefix
  const displayName = profile?.display_name || user?.user_metadata?.display_name || user?.email?.split('@')[0] || 'User'

  // Max bounds of the graph are 50 for every category (per architecture.md)
  const skillData = [
    { skill: "Awareness", value: scores.awareness, fullMark: 50 },
    { skill: "Emotional", value: scores.emotionalRegulation, fullMark: 50 },
    { skill: "Cognitive", value: scores.cognitiveRestructuring, fullMark: 50 },
    { skill: "Exposure", value: scores.exposure, fullMark: 50 },
    { skill: "Interpersonal", value: scores.interpersonal, fullMark: 50 },
    { skill: "Self-Compassion", value: scores.selfCompassion, fullMark: 50 },
  ]

  return (
    <div className="space-y-8">
      {/* Greeting */}
      <section>
        <h1 className="text-2xl font-bold text-gray-900">
          {getGreeting()}, {displayName}
        </h1>
        <p className="text-gray-600">{formatDate()}</p>
      </section>

      {/* Streak Display */}
      <section className="bg-white rounded-xl border border-gray-200 p-6">
        {streakLoading ? (
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center">
              <Flame size={32} className="text-gray-400" />
            </div>
            <div>
              <div className="text-4xl font-bold text-gray-900">--</div>
              <div className="text-gray-600">day streak</div>
              <div className="text-sm text-gray-500">Loading...</div>
            </div>
          </div>
        ) : (
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 bg-orange-100 rounded-full flex items-center justify-center text-orange-500">
              <Flame size={32} />
            </div>
            <div>
              <div className="text-4xl font-bold text-gray-900">{streak?.current_streak || 0}</div>
              <div className="text-gray-600">day streak</div>
              {streak?.longest_streak && (
                <div className="text-sm text-gray-500">Longest: {streak.longest_streak} days</div>
              )}
            </div>
          </div>
        )}
      </section>

      {/* Skills Radar Chart */}
      <section className="bg-white rounded-xl border border-gray-200 p-6">
        <h2 className="font-semibold text-gray-900 mb-4">Skills Progress (Last 30 Days)</h2>
        {scoresLoading ? (
          <div className="h-72 flex items-center justify-center">
            <div className="text-gray-500">Loading skill data...</div>
          </div>
        ) : (
          <>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart cx="50%" cy="50%" outerRadius="80%" data={skillData}>
                  <PolarGrid stroke="#e5e7eb" />
                  <PolarAngleAxis
                    dataKey="skill"
                    tick={{ fill: "#6b7280", fontSize: 12 }}
                  />
                  {/* the radius for the radar chart is hardcoded to 7 rn, can change later */}
                  <PolarRadiusAxis domain={[0, 7]} tick={false} axisLine={false} />
                  <Radar
                    name="Skills"
                    dataKey="value"
                    stroke="#10b981"
                    fill="#10b981"
                    fillOpacity={0.3}
                  />
                </RadarChart>
              </ResponsiveContainer>
            </div>
            <div className="mt-4 flex flex-wrap justify-center gap-4">
              {skillCategories.map((cat) => (
                <Link
                  key={cat.name}
                  href={cat.href}
                  className="text-xs text-gray-500 hover:text-emerald-600 transition-colors"
                >
                  {cat.name}
                </Link>
              ))}
            </div>
          </>
        )}
      </section>

      {/* Daily Sentiment Analysis (AI) */}
      <SentimentAnalysis />

      {/* Quick Actions */}
      <section>
        <h2 className="font-semibold text-gray-900 mb-4">Quick Actions</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {quickActions.map((action) => {
            const Icon = action.icon
            return (
              <Link
                key={action.title}
                href={action.href}
                className="bg-white rounded-xl border border-gray-200 p-4 hover:border-emerald-300 hover:shadow-sm transition-all group"
              >
                <div className="w-10 h-10 bg-emerald-50 rounded-lg mb-3 flex items-center justify-center text-emerald-600 group-hover:bg-emerald-100 transition-colors">
                  <Icon size={20} />
                </div>
                <h3 className="font-medium text-gray-900">{action.title}</h3>
                <p className="text-sm text-gray-600">{action.description}</p>
              </Link>
            )
          })}
        </div>
      </section>

      {/* Recent Activity */}
      <section>
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-semibold text-gray-900">Recent Activity</h2>
          <Button variant="ghost" size="sm" asChild>
            <Link href="/dashboard/history">View all</Link>
          </Button>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 divide-y divide-gray-100">
          {activityLoading ? (
            <div className="p-8 text-center text-gray-500">
              Loading recent activity...
            </div>
          ) : recentActivity.length === 0 ? (
            <div className="p-8 text-center">
              <div className="text-gray-500 mb-2">No recent activity</div>
              <p className="text-sm text-gray-400">
                Complete a skill exercise to see your activity here
              </p>
            </div>
          ) : (
            recentActivity.map((activity) => {
              const Icon = activityIconMap[activity.name] || Brain
              return (
                <div key={activity.id} className="p-4 flex items-center gap-4">
                  <div className="w-10 h-10 bg-gray-50 rounded-lg flex items-center justify-center text-gray-600">
                    <Icon size={18} />
                  </div>
                  <div className="flex-1">
                    <div className="font-medium text-gray-900">{activity.name}</div>
                    <div className="text-sm text-gray-500 flex items-center gap-1">
                      <Clock size={12} />
                      {formatRelativeTime(activity.timestamp)}
                    </div>
                  </div>
                </div>
              )
            })
          )}
        </div>
      </section>
    </div>
  )
}