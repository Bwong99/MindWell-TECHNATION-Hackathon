"use client"

import { useState, useEffect } from "react"
import { Plus, X, Clock, Check, Play, Pause, RotateCcw, Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Checkbox } from "@/components/ui/checkbox"
import { PageHeader } from "@/components/shared/page-header"
import {
  createWorrySession,
  getWorrySessions,
  updateWorrySession,
  logActivity,
} from "@/hooks/use-entries"

interface Worry {
  id: string
  text: string
  addressed: boolean
}

interface WorrySession {
  id: string
  scheduled_time: string
  duration_minutes: number | null
  worries_logged: string[] | null
  resolution_notes: string | null
  session_date: string
  completed: boolean | null
}

export default function WorryTimePage() {
  const [isLoading, setIsLoading] = useState(true)
  const [worryTime, setWorryTime] = useState<string | null>(null)
  const [worries, setWorries] = useState<Worry[]>([])
  const [newWorry, setNewWorry] = useState("")
  const [isSessionActive, setIsSessionActive] = useState(false)
  const [currentSessionId, setCurrentSessionId] = useState<string | null>(null)
  const [timeRemaining, setTimeRemaining] = useState(15 * 60) // 15 minutes in seconds
  const [isPaused, setIsPaused] = useState(false)
  const [tempWorryTime, setTempWorryTime] = useState("18:00")
  const [pastSessions, setPastSessions] = useState<WorrySession[]>([])

  // Fetch past sessions on mount
  useEffect(() => {
    async function fetchSessions() {
      try {
        const data = await getWorrySessions(30)
        setPastSessions(data as WorrySession[])
        
        // Restore worry time from most recent session if available
        if (data.length > 0) {
          const latestSession = data[0] as WorrySession
          setWorryTime(latestSession.scheduled_time)
          setTempWorryTime(latestSession.scheduled_time)
          
          // Restore worries from the most recent incomplete session
          const incompleteSession = data.find((s: WorrySession) => !s.completed)
          if (incompleteSession && incompleteSession.worries_logged) {
            setWorries(
              incompleteSession.worries_logged.map((text: string, idx: number) => ({
                id: `loaded-${idx}`,
                text,
                addressed: false,
              }))
            )
            setCurrentSessionId(incompleteSession.id)
          }
        }
      } catch (error) {
        console.error("Failed to fetch worry sessions:", error)
      } finally {
        setIsLoading(false)
      }
    }
    fetchSessions()
  }, [])

  useEffect(() => {
    let interval: NodeJS.Timeout | null = null
    if (isSessionActive && !isPaused && timeRemaining > 0) {
      interval = setInterval(() => {
        setTimeRemaining((prev) => prev - 1)
      }, 1000)
    } else if (timeRemaining === 0) {
      setIsSessionActive(false)
    }
    return () => {
      if (interval) clearInterval(interval)
    }
  }, [isSessionActive, isPaused, timeRemaining])

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`
  }

  const addWorry = async () => {
    if (newWorry.trim()) {
      const newWorryItem: Worry = {
        id: `worry-${Date.now()}`,
        text: newWorry.trim(),
        addressed: false,
      }
      setWorries([...worries, newWorryItem])
      setNewWorry("")
      
      // Update session in database if we have one
      if (currentSessionId) {
        try {
          await updateWorrySession(currentSessionId, {
            worries_logged: [...worries.map(w => w.text), newWorryItem.text],
          })
        } catch (error) {
          console.error("Failed to update worry session:", error)
        }
      }
    }
  }

  const removeWorry = async (id: string) => {
    const updatedWorries = worries.filter((w) => w.id !== id)
    setWorries(updatedWorries)
    
    // Update session in database if we have one
    if (currentSessionId) {
      try {
        await updateWorrySession(currentSessionId, {
          worries_logged: updatedWorries.map(w => w.text),
        })
      } catch (error) {
        console.error("Failed to update worry session:", error)
      }
    }
  }

  const toggleAddressed = (id: string) => {
    setWorries(worries.map((w) => (w.id === id ? { ...w, addressed: !w.addressed } : w)))
  }

  const startSession = async () => {
    setIsSessionActive(true)
    setTimeRemaining(15 * 60)
    setIsPaused(false)
    
    // Create a new session in database
    try {
      const today = new Date().toISOString().split("T")[0]
      const session = await createWorrySession({
        scheduled_time: worryTime || "18:00",
        duration_minutes: 15,
        worries_logged: worries.map(w => w.text),
        session_date: today,
        completed: false,
      })
      setCurrentSessionId(session.id)
    } catch (error) {
      console.error("Failed to create worry session:", error)
    }
  }

  const endSession = async () => {
    setIsSessionActive(false)
    setTimeRemaining(15 * 60)
    
    // Mark session as completed
    if (currentSessionId) {
      try {
        await updateWorrySession(currentSessionId, {
          completed: true,
          worries_logged: worries.map(w => w.text),
        })
        
        // Log activity for streak tracking
        await logActivity("awareness", "worry-time")
        
        // Clear addressed worries
        setWorries(worries.filter(w => !w.addressed))
        setCurrentSessionId(null)
      } catch (error) {
        console.error("Failed to complete worry session:", error)
      }
    }
  }

  const saveWorryTime = async () => {
    setWorryTime(tempWorryTime)
    
    // Create initial session record
    try {
      const today = new Date().toISOString().split("T")[0]
      const session = await createWorrySession({
        scheduled_time: tempWorryTime,
        duration_minutes: 15,
        worries_logged: [],
        session_date: today,
        completed: false,
      })
      setCurrentSessionId(session.id)
    } catch (error) {
      console.error("Failed to create initial session:", error)
    }
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="w-8 h-8 animate-spin text-emerald-600" />
      </div>
    )
  }

  // Setup mode (no worry time set)
  if (!worryTime) {
    return (
      <div className="space-y-6">
        <PageHeader
          title="Worry Time"
          subtitle="Designate a specific time to address worries"
          backHref="/dashboard/skills/awareness"
        />

        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-2">Set Your Worry Time</h2>
          <p className="text-gray-600 mb-6">
            Choose a 15-minute window each day to address your worries. Outside this time,
            you can &quot;park&quot; worries to deal with later.
          </p>

          <div className="max-w-xs">
            <Label>Daily worry time</Label>
            <Input
              type="time"
              value={tempWorryTime}
              onChange={(e) => setTempWorryTime(e.target.value)}
              className="mt-1"
            />
          </div>

          <Button
            onClick={saveWorryTime}
            className="mt-4 bg-emerald-600 hover:bg-emerald-700"
          >
            Set Worry Time
          </Button>
        </div>
      </div>
    )
  }

  // Active session mode
  if (isSessionActive) {
    return (
      <div className="space-y-6">
        <PageHeader
          title="Worry Time Session"
          backHref="/dashboard/skills/awareness"
        />

        <div className="bg-white rounded-xl border border-gray-200 p-6 text-center">
          {/* Timer */}
          <div className="mb-6">
            <div className="text-6xl font-mono font-bold text-gray-900 mb-2">
              {formatTime(timeRemaining)}
            </div>
            <p className="text-gray-600">Time remaining</p>
          </div>

          {/* Controls */}
          <div className="flex justify-center gap-3 mb-8">
            <Button
              variant="outline"
              size="lg"
              onClick={() => setIsPaused(!isPaused)}
            >
              {isPaused ? <Play size={20} /> : <Pause size={20} />}
            </Button>
            <Button
              variant="outline"
              size="lg"
              onClick={() => setTimeRemaining(15 * 60)}
            >
              <RotateCcw size={20} />
            </Button>
            <Button
              variant="destructive"
              size="lg"
              onClick={endSession}
            >
              End Session
            </Button>
          </div>

          {/* Worries to address */}
          <div className="text-left">
            <h3 className="font-semibold text-gray-900 mb-4">Worries to Address</h3>
            <div className="space-y-3">
              {worries.map((worry) => (
                <div
                  key={worry.id}
                  className={`flex items-center gap-3 p-3 rounded-lg border transition-colors ${
                    worry.addressed
                      ? "bg-emerald-50 border-emerald-200"
                      : "bg-gray-50 border-gray-200"
                  }`}
                >
                  <Checkbox
                    checked={worry.addressed}
                    onCheckedChange={() => toggleAddressed(worry.id)}
                  />
                  <span
                    className={`flex-1 ${
                      worry.addressed ? "text-gray-500 line-through" : "text-gray-900"
                    }`}
                  >
                    {worry.text}
                  </span>
                  {worry.addressed && (
                    <Check size={16} className="text-emerald-600" />
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    )
  }

  // Collection mode (normal state)
  return (
    <div className="space-y-6">
      <PageHeader
        title="Worry Time"
        subtitle="Designate a specific time to address worries"
        backHref="/dashboard/skills/awareness"
        rightContent={
          <Button
            onClick={startSession}
            className="bg-emerald-600 hover:bg-emerald-700"
          >
            <Clock size={16} className="mr-1" />
            Start Session
          </Button>
        }
      />

      {/* Scheduled Time */}
      <div className="bg-emerald-50 rounded-xl border border-emerald-200 p-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Clock className="text-emerald-600" size={20} />
          <div>
            <p className="font-medium text-gray-900">Daily Worry Time</p>
            <p className="text-sm text-gray-600">{worryTime}</p>
          </div>
        </div>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setWorryTime(null)}
        >
          Change
        </Button>
      </div>

      {/* Worry Parking Lot */}
      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <h2 className="font-semibold text-gray-900 mb-2">Worry Parking Lot</h2>
        <p className="text-sm text-gray-600 mb-4">
          When worries arise during the day, add them here to address during your worry time.
        </p>

        {/* Add worry input */}
        <div className="flex gap-2 mb-4">
          <Input
            value={newWorry}
            onChange={(e) => setNewWorry(e.target.value)}
            placeholder="Add a worry..."
            onKeyDown={(e) => e.key === "Enter" && addWorry()}
          />
          <Button onClick={addWorry} className="bg-emerald-600 hover:bg-emerald-700">
            <Plus size={16} />
          </Button>
        </div>

        {/* Worries list */}
        {worries.length === 0 ? (
          <p className="text-center text-gray-500 py-8">
            No worries parked. When worries come up, add them here.
          </p>
        ) : (
          <div className="space-y-2">
            {worries.map((worry) => (
              <div
                key={worry.id}
                className={`flex items-center justify-between p-3 rounded-lg border ${
                  worry.addressed
                    ? "bg-gray-50 border-gray-200 opacity-60"
                    : "bg-white border-gray-200"
                }`}
              >
                <div className="flex items-center gap-3">
                  {worry.addressed && (
                    <Check size={16} className="text-emerald-600" />
                  )}
                  <span className={worry.addressed ? "line-through text-gray-500" : "text-gray-900"}>
                    {worry.text}
                  </span>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8 text-gray-400 hover:text-red-500"
                  onClick={() => removeWorry(worry.id)}
                >
                  <X size={16} />
                </Button>
              </div>
            ))}
          </div>
        )}

        <div className="mt-4 pt-4 border-t border-gray-100 flex justify-between text-sm text-gray-500">
          <span>{worries.filter((w) => !w.addressed).length} pending</span>
          <span>{worries.filter((w) => w.addressed).length} addressed</span>
        </div>
      </div>

      {/* How it works */}
      <div className="bg-gray-50 rounded-xl p-6">
        <h3 className="font-semibold text-gray-900 mb-3">How Worry Time Works</h3>
        <ol className="space-y-2 text-sm text-gray-600">
          <li className="flex gap-2">
            <span className="font-medium text-gray-900">1.</span>
            When worries pop up during the day, add them to your parking lot
          </li>
          <li className="flex gap-2">
            <span className="font-medium text-gray-900">2.</span>
            At your scheduled worry time, start a 15-minute session
          </li>
          <li className="flex gap-2">
            <span className="font-medium text-gray-900">3.</span>
            Work through your parked worries during the session
          </li>
          <li className="flex gap-2">
            <span className="font-medium text-gray-900">4.</span>
            When time is up, stop worrying until your next session
          </li>
        </ol>
      </div>
    </div>
  )
}
