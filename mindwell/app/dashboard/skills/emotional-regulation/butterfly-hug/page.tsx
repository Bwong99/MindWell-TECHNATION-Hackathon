"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { ArrowLeft, Volume2, VolumeX, Info, Play, Pause, Heart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Slider } from "@/components/ui/slider";
import { Textarea } from "@/components/ui/textarea";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { motion, AnimatePresence } from "framer-motion";
import { createExerciseSession, logActivity } from "@/hooks/use-entries";

type Screen = "instructions" | "active" | "complete";

export default function ButterflyHugPage() {
  const [screen, setScreen] = useState<Screen>("instructions");
  const [audioEnabled, setAudioEnabled] = useState(false);
  const [duration, setDuration] = useState(3);
  const [timeLeft, setTimeLeft] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [activeHand, setActiveHand] = useState<"left" | "right">("left");
  const [moodAfter, setMoodAfter] = useState(5);
  const [notes, setNotes] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [sessionStartTime, setSessionStartTime] = useState<Date | null>(null);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const tapIntervalRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (screen !== "active" || isPaused) return;

    intervalRef.current = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          setScreen("complete");
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    tapIntervalRef.current = setInterval(() => {
      setActiveHand((prev) => (prev === "left" ? "right" : "left"));
    }, 1000);

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
      if (tapIntervalRef.current) clearInterval(tapIntervalRef.current);
    };
  }, [screen, isPaused]);

  const startSession = () => {
    setTimeLeft(duration * 60);
    setScreen("active");
    setIsPaused(false);
    setSessionStartTime(new Date());
  };

  const togglePause = () => setIsPaused(!isPaused);

  const endSession = () => setScreen("complete");

  const saveSession = async () => {
    setIsSaving(true);
    try {
      const durationSeconds = sessionStartTime
        ? Math.round((new Date().getTime() - sessionStartTime.getTime()) / 1000)
        : duration * 60;

      await createExerciseSession({
        exercise_type: "Butterfly Hug",
        duration_seconds: durationSeconds,
        mood_after: moodAfter,
        notes: notes || undefined,
        metadata: { planned_duration: duration },
      });

      await logActivity("emotional-regulation", "Butterfly Hug");

      setScreen("instructions");
      setMoodAfter(5);
      setNotes("");
      setSessionStartTime(null);
    } catch (error) {
      console.error("Failed to save butterfly hug session:", error);
    } finally {
      setIsSaving(false);
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  return (
    <div className="min-h-screen bg-stone-50">
      <div className="max-w-2xl mx-auto p-6">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-4">
            <Link href="/dashboard/skills/emotional-regulation">
              <Button variant="ghost" size="icon" className="bg-transparent">
                <ArrowLeft className="h-5 w-5" />
              </Button>
            </Link>
            <div>
              <h1 className="text-2xl font-semibold text-stone-900">Butterfly Hug</h1>
              <p className="text-stone-600 text-sm">Self-soothing through bilateral stimulation</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setAudioEnabled(!audioEnabled)}
              className="bg-transparent"
            >
              {audioEnabled ? <Volume2 className="h-5 w-5" /> : <VolumeX className="h-5 w-5" />}
            </Button>
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button variant="ghost" size="icon" className="bg-transparent">
                    <Info className="h-5 w-5" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent className="max-w-xs">
                  <p>The Butterfly Hug uses bilateral stimulation to help calm your nervous system and reduce distress.</p>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          </div>
        </div>

        <AnimatePresence mode="wait">
          {screen === "instructions" && (
            <motion.div
              key="instructions"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
            >
              <Card className="border-stone-200">
                <CardHeader>
                  <CardTitle className="text-stone-900">How to Do the Butterfly Hug</CardTitle>
                  <CardDescription>Follow these steps to practice bilateral stimulation</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="flex justify-center mb-6">
                    <div className="w-32 h-32 bg-emerald-100 rounded-full flex items-center justify-center">
                      <div className="text-6xl">🦋</div>
                    </div>
                  </div>

                  <div className="bg-stone-100 rounded-lg p-4 space-y-3">
                    <div className="flex gap-3">
                      <span className="flex-shrink-0 w-6 h-6 bg-emerald-600 text-white rounded-full flex items-center justify-center text-sm font-medium">1</span>
                      <p className="text-stone-700">Cross your arms over your chest, with your hands resting on your upper arms or shoulders</p>
                    </div>
                    <div className="flex gap-3">
                      <span className="flex-shrink-0 w-6 h-6 bg-emerald-600 text-white rounded-full flex items-center justify-center text-sm font-medium">2</span>
                      <p className="text-stone-700">Your thumbs can be interlocked if comfortable</p>
                    </div>
                    <div className="flex gap-3">
                      <span className="flex-shrink-0 w-6 h-6 bg-emerald-600 text-white rounded-full flex items-center justify-center text-sm font-medium">3</span>
                      <p className="text-stone-700">Alternate tapping your hands - left, right, left, right - at a slow, steady pace</p>
                    </div>
                    <div className="flex gap-3">
                      <span className="flex-shrink-0 w-6 h-6 bg-emerald-600 text-white rounded-full flex items-center justify-center text-sm font-medium">4</span>
                      <p className="text-stone-700">Focus on your breathing while you tap</p>
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-stone-700 mb-3">
                      Session duration
                    </label>
                    <div className="flex gap-2">
                      {[1, 3, 5].map((mins) => (
                        <Button
                          key={mins}
                          variant={duration === mins ? "default" : "outline"}
                          onClick={() => setDuration(mins)}
                          className={duration === mins ? "bg-emerald-600 hover:bg-emerald-700" : "bg-transparent"}
                        >
                          {mins} min
                        </Button>
                      ))}
                    </div>
                  </div>

                  <Button onClick={startSession} className="w-full bg-emerald-600 hover:bg-emerald-700 text-white">
                    <Play className="h-4 w-4 mr-2" />
                    Start Session
                  </Button>
                </CardContent>
              </Card>
            </motion.div>
          )}

          {screen === "active" && (
            <motion.div
              key="active"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
            >
              <Card className="border-stone-200">
                <CardContent className="pt-6 flex flex-col items-center">
                  <p className="text-4xl font-bold text-stone-900 mb-8">{formatTime(timeLeft)}</p>

                  <div className="flex gap-8 mb-8">
                    <motion.div
                      className={`w-24 h-24 rounded-full flex items-center justify-center ${
                        activeHand === "left" ? "bg-emerald-500" : "bg-stone-200"
                      }`}
                      animate={{ scale: activeHand === "left" ? 1.1 : 1 }}
                      transition={{ duration: 0.2 }}
                    >
                      <span className="text-2xl font-semibold text-white">L</span>
                    </motion.div>
                    <motion.div
                      className={`w-24 h-24 rounded-full flex items-center justify-center ${
                        activeHand === "right" ? "bg-emerald-500" : "bg-stone-200"
                      }`}
                      animate={{ scale: activeHand === "right" ? 1.1 : 1 }}
                      transition={{ duration: 0.2 }}
                    >
                      <span className="text-2xl font-semibold text-white">R</span>
                    </motion.div>
                  </div>

                  <p className="text-stone-600 mb-6">
                    Tap {activeHand === "left" ? "LEFT" : "RIGHT"} hand
                  </p>

                  <div className="flex gap-3">
                    <Button variant="outline" onClick={togglePause} className="bg-transparent">
                      {isPaused ? <Play className="h-4 w-4 mr-2" /> : <Pause className="h-4 w-4 mr-2" />}
                      {isPaused ? "Resume" : "Pause"}
                    </Button>
                    <Button variant="outline" onClick={endSession} className="bg-transparent text-stone-600">
                      End Session
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          )}

          {screen === "complete" && (
            <motion.div
              key="complete"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
            >
              <Card className="border-stone-200">
                <CardHeader className="text-center">
                  <div className="w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Heart className="h-8 w-8 text-emerald-600" />
                  </div>
                  <CardTitle className="text-stone-900">Session Complete</CardTitle>
                  <CardDescription>Well done on completing your butterfly hug session.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div>
                    <label className="block text-sm font-medium text-stone-700 mb-3">
                      How do you feel? ({moodAfter}/10)
                    </label>
                    <Slider
                      value={[moodAfter]}
                      onValueChange={(v) => setMoodAfter(v[0])}
                      min={1}
                      max={10}
                      step={1}
                      className="w-full"
                    />
                    <div className="flex justify-between text-xs text-stone-500 mt-1">
                      <span>Distressed</span>
                      <span>Calm</span>
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-stone-700 mb-2">
                      Notes (optional)
                    </label>
                    <Textarea
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="How did the exercise feel?"
                      rows={3}
                    />
                  </div>

                  <Button 
                    onClick={saveSession} 
                    className="w-full bg-emerald-600 hover:bg-emerald-700 text-white"
                    disabled={isSaving}
                  >
                    {isSaving ? "Saving..." : "Save Session"}
                  </Button>
                </CardContent>
              </Card>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
