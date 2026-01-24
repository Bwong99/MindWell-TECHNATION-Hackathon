"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { ArrowLeft, Info, Play, Waves, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Slider } from "@/components/ui/slider";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { motion, AnimatePresence } from "framer-motion";
import { createExerciseSession, logActivity } from "@/hooks/use-entries";

type Screen = "intro" | "active" | "complete";

const GUIDANCE_TEXTS = [
  "Notice the urge...",
  "Observe without judgment...",
  "The urge will pass...",
  "You are riding the wave...",
  "Stay present with the sensation...",
  "Breathe through the intensity...",
];

export default function UrgeSurfingPage() {
  const [screen, setScreen] = useState<Screen>("intro");
  const [intensity, setIntensity] = useState(5);
  const [timeElapsed, setTimeElapsed] = useState(0);
  const [guidanceIndex, setGuidanceIndex] = useState(0);
  const [reflection, setReflection] = useState("");
  const [moodAfter, setMoodAfter] = useState(5);
  const [isSaving, setIsSaving] = useState(false);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const guidanceRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (screen !== "active") return;

    intervalRef.current = setInterval(() => {
      setTimeElapsed((prev) => prev + 1);
    }, 1000);

    guidanceRef.current = setInterval(() => {
      setGuidanceIndex((prev) => (prev + 1) % GUIDANCE_TEXTS.length);
    }, 5000);

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
      if (guidanceRef.current) clearInterval(guidanceRef.current);
    };
  }, [screen]);

  const startSession = () => {
    setScreen("active");
    setTimeElapsed(0);
    setGuidanceIndex(0);
    setIntensity(5);
  };

  const urgeHasPassed = () => setScreen("complete");

  const endSession = () => setScreen("complete");

  const saveSession = async () => {
    setIsSaving(true);
    try {
      await createExerciseSession({
        exercise_type: "Urge Surfing",
        duration_seconds: timeElapsed,
        mood_after: moodAfter,
        notes: reflection || undefined,
        metadata: { reflection },
      });

      await logActivity("emotional-regulation", "Urge Surfing");

      setScreen("intro");
      setReflection("");
      setMoodAfter(5);
    } catch (error) {
      console.error("Failed to save urge surfing session:", error);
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
              <h1 className="text-2xl font-semibold text-stone-900">Urge Surfing</h1>
              <p className="text-stone-600 text-sm">Observe urges without acting on them</p>
            </div>
          </div>
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button variant="ghost" size="icon" className="bg-transparent">
                  <Info className="h-5 w-5" />
                </Button>
              </TooltipTrigger>
              <TooltipContent className="max-w-xs">
                <p>Urge surfing is a mindfulness technique where you observe urges like waves - they rise, peak, and eventually fall without you having to act on them.</p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        </div>

        <AnimatePresence mode="wait">
          {screen === "intro" && (
            <motion.div
              key="intro"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
            >
              <Card className="border-stone-200">
                <CardHeader>
                  <div className="w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Waves className="h-8 w-8 text-emerald-600" />
                  </div>
                  <CardTitle className="text-stone-900 text-center">Understanding Urge Surfing</CardTitle>
                  <CardDescription className="text-center">
                    Learn to ride the wave of an urge without acting on it.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-4">
                    <h3 className="font-medium text-emerald-800 mb-2">How it works:</h3>
                    <ul className="text-sm text-emerald-700 space-y-2">
                      <li>Urges are like ocean waves - they rise, peak, and fall</li>
                      <li>Most urges last only 15-30 minutes if you don&apos;t act on them</li>
                      <li>By observing without reacting, you build tolerance and control</li>
                      <li>Each time you surf an urge, it becomes easier</li>
                    </ul>
                  </div>

                  <p className="text-stone-600 text-sm text-center">
                    When you feel an urge, start the session and simply observe it without judgment.
                  </p>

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
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <Card className="border-stone-200">
                <CardContent className="pt-6">
                  <div className="text-center mb-6">
                    <p className="text-sm text-stone-500">Time Elapsed</p>
                    <p className="text-3xl font-bold text-stone-900">{formatTime(timeElapsed)}</p>
                  </div>

                  <div className="relative h-48 mb-8 overflow-hidden rounded-lg bg-gradient-to-b from-emerald-100 to-emerald-50">
                    <svg
                      className="absolute inset-0 w-full h-full"
                      viewBox="0 0 400 150"
                      preserveAspectRatio="none"
                    >
                      <motion.path
                        d={`M0,${100 - intensity * 6} Q100,${60 - intensity * 4} 200,${100 - intensity * 6} T400,${100 - intensity * 6}`}
                        fill="none"
                        stroke="#059669"
                        strokeWidth="3"
                        initial={{ pathLength: 0 }}
                        animate={{ pathLength: 1, d: `M0,${100 - intensity * 6} Q100,${60 - intensity * 4} 200,${100 - intensity * 6} T400,${100 - intensity * 6}` }}
                        transition={{ duration: 2, repeat: Number.POSITIVE_INFINITY, repeatType: "reverse" }}
                      />
                      <motion.path
                        d={`M0,${110 - intensity * 5} Q100,${80 - intensity * 3} 200,${110 - intensity * 5} T400,${110 - intensity * 5}`}
                        fill="none"
                        stroke="#10b981"
                        strokeWidth="2"
                        strokeOpacity="0.5"
                        animate={{ d: `M0,${110 - intensity * 5} Q100,${80 - intensity * 3} 200,${110 - intensity * 5} T400,${110 - intensity * 5}` }}
                        transition={{ duration: 2.5, repeat: Number.POSITIVE_INFINITY, repeatType: "reverse", delay: 0.5 }}
                      />
                    </svg>
                  </div>

                  <motion.div
                    key={guidanceIndex}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    className="text-center mb-6"
                  >
                    <p className="text-lg text-emerald-700 italic">{GUIDANCE_TEXTS[guidanceIndex]}</p>
                  </motion.div>

                  <div className="mb-6">
                    <label className="block text-sm font-medium text-stone-700 mb-2 text-center">
                      Current urge intensity: {intensity}/10
                    </label>
                    <Slider
                      value={[intensity]}
                      onValueChange={(v) => setIntensity(v[0])}
                      min={1}
                      max={10}
                      step={1}
                      className="w-full"
                    />
                    <div className="flex justify-between text-xs text-stone-500 mt-1">
                      <span>Mild</span>
                      <span>Intense</span>
                    </div>
                  </div>

                  <div className="flex gap-3">
                    <Button onClick={urgeHasPassed} className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white">
                      <Check className="h-4 w-4 mr-2" />
                      Urge Has Passed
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
                    <Check className="h-8 w-8 text-emerald-600" />
                  </div>
                  <CardTitle className="text-stone-900">Congratulations!</CardTitle>
                  <CardDescription>
                    You successfully surfed the urge for {formatTime(timeElapsed)}.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div>
                    <label className="block text-sm font-medium text-stone-700 mb-2">
                      What did you notice during the experience?
                    </label>
                    <Textarea
                      value={reflection}
                      onChange={(e) => setReflection(e.target.value)}
                      placeholder="Describe what you observed about the urge..."
                      rows={3}
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-stone-700 mb-3">
                      How do you feel now? ({moodAfter}/10)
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
                      <span>Struggling</span>
                      <span>In Control</span>
                    </div>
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
