"use client"

import { useState, useEffect } from "react"
import { Plus, X, Clock, Check, Play, Pause, RotateCcw } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Checkbox } from "@/components/ui/checkbox"
import { PageHeader } from "@/components/shared/page-header"

interface Worry {
  id: number
  text: string
  addressed: boolean
}

export default function WorryTimePage() {
  const [worryTime, setWorryTime] = useState<string | null>("18:00")
  const [worries, setWorries] = useState<Worry[]>([
    { id: 1, text: "Upcoming presentation at work", addressed: false },
    { id: 2, text: "Need to call the doctor", addressed: false },
    { id: 3, text: "Bills due this week", addressed: true },
  ])
  const [newWorry, setNewWorry] = useState("")
  const [isSessionActive, setIsSessionActive] = useState(false)
  const [timeRemaining, setTimeRemaining] = useState(15 * 60) // 15 minutes in seconds
  const [isPaused, setIsPaused] = useState(false)
  const [tempWorryTime, setTempWorryTime] = useState("18:00")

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

  const addWorry = () => {
    if (newWorry.trim()) {
      setWorries([...worries, { id: Date.now(), text: newWorry.trim(), addressed: false }])
      setNewWorry("")
    }
  }

  const removeWorry = (id: number) => {
    setWorries(worries.filter((w) => w.id !== id))
  }

  const toggleAddressed = (id: number) => {
    setWorries(worries.map((w) => (w.id === id ? { ...w, addressed: !w.addressed } : w)))
  }

  const startSession = () => {
    setIsSessionActive(true)
    setTimeRemaining(15 * 60)
    setIsPaused(false)
  }

  const endSession = () => {
    setIsSessionActive(false)
    setTimeRemaining(15 * 60)
  }

  const saveWorryTime = () => {
    setWorryTime(tempWorryTime)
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
