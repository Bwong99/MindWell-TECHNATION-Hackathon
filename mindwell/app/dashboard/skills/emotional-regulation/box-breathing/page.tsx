"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { ArrowLeft, Volume2, VolumeX, Info, Play, Pause, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Slider } from "@/components/ui/slider";
import { Textarea } from "@/components/ui/textarea";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { motion, AnimatePresence } from "framer-motion";
import { createExerciseSession, logActivity } from "@/hooks/use-entries";

type Phase = "inhale" | "hold1" | "exhale" | "hold2";
type Screen = "pre" | "active" | "complete";

const PHASE_DURATION = 4;
const PHASE_LABELS: Record<Phase, string> = {
  inhale: "Inhale",
  hold1: "Hold",
  exhale: "Exhale",
  hold2: "Hold",
};

export default function BoxBreathingPage() {
  const [screen, setScreen] = useState<Screen>("pre");
  const [audioEnabled, setAudioEnabled] = useState(false);
  const [moodBefore, setMoodBefore] = useState(5);
  const [moodAfter, setMoodAfter] = useState(5);
  const [cycleCount, setCycleCount] = useState(4);
  const [currentCycle, setCurrentCycle] = useState(1);
  const [phase, setPhase] = useState<Phase>("inhale");
  const [timer, setTimer] = useState(PHASE_DURATION);
  const [isPaused, setIsPaused] = useState(false);
  const [notes, setNotes] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [sessionStartTime, setSessionStartTime] = useState<Date | null>(null);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  const phaseOrder: Phase[] = ["inhale", "hold1", "exhale", "hold2"];
  const phaseRef = useRef(phase);
  const currentCycleRef = useRef(currentCycle);
  const cycleCountRef = useRef(cycleCount);
  
  useEffect(() => {
    phaseRef.current = phase;
  }, [phase]);
  
  useEffect(() => {
    currentCycleRef.current = currentCycle;
  }, [currentCycle]);
  
  useEffect(() => {
    cycleCountRef.current = cycleCount;
  }, [cycleCount]);

  useEffect(() => {
    if (screen !== "active" || isPaused) return;

    intervalRef.current = setInterval(() => {
      setTimer((prev) => {
        if (prev <= 1) {
          const currentIndex = phaseOrder.indexOf(phaseRef.current);
          const nextIndex = (currentIndex + 1) % 4;
          const nextPhase = phaseOrder[nextIndex];
          
          if (nextIndex === 0) {
            if (currentCycleRef.current >= cycleCountRef.current) {
              setScreen("complete");
              return PHASE_DURATION;
            }
            setCurrentCycle(currentCycleRef.current + 1);
          }
          
          setPhase(nextPhase);
          return PHASE_DURATION;
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [screen, isPaused]);

  const startExercise = () => {
    setScreen("active");
    setCurrentCycle(1);
    setPhase("inhale");
    setTimer(PHASE_DURATION);
    setIsPaused(false);
    setSessionStartTime(new Date());
  };

  const togglePause = () => setIsPaused(!isPaused);

  const endEarly = () => setScreen("complete");

  const saveSession = async () => {
    setIsSaving(true);
    
    try {
      // Calculate duration in seconds
      const durationSeconds = sessionStartTime 
        ? Math.round((new Date().getTime() - sessionStartTime.getTime()) / 1000)
        : cycleCount * 4 * PHASE_DURATION; // fallback estimate
      
      // Save exercise session to database
      await createExerciseSession({
        exercise_type: "Box Breathing",
        duration_seconds: durationSeconds,
        mood_before: moodBefore,
        mood_after: moodAfter,
        notes: notes || undefined,
        metadata: { cycles_completed: currentCycle, cycles_planned: cycleCount },
      });
      
      // Log activity for streak tracking
      await logActivity("emotional-regulation", "Box Breathing");
      
      // Reset state
      setScreen("pre");
      setMoodBefore(5);
      setMoodAfter(5);
      setNotes("");
      setSessionStartTime(null);
    } catch (error) {
      console.error("Failed to save session:", error);
    } finally {
      setIsSaving(false);
    }
  };

  const getBoxScale = () => {
    if (phase === "inhale") return 1.2;
    if (phase === "exhale") return 0.8;
    return phase === "hold1" ? 1.2 : 0.8;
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
              <h1 className="text-2xl font-semibold text-stone-900">Box Breathing</h1>
              <p className="text-stone-600 text-sm">4-4-4-4 breathing pattern for calm</p>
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
                  <p>Box breathing is a technique used to calm the nervous system by breathing in a square pattern: inhale for 4 seconds, hold for 4, exhale for 4, hold for 4.</p>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          </div>
        </div>

        <AnimatePresence mode="wait">
          {screen === "pre" && (
            <motion.div
              key="pre"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
            >
              <Card className="border-stone-200">
                <CardHeader>
                  <CardTitle className="text-stone-900">Before We Begin</CardTitle>
                  <CardDescription>Find a comfortable position and prepare for your breathing exercise.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div>
                    <label className="block text-sm font-medium text-stone-700 mb-3">
                      How are you feeling right now? ({moodBefore}/10)
                    </label>
                    <Slider
                      value={[moodBefore]}
                      onValueChange={(v) => setMoodBefore(v[0])}
                      min={1}
                      max={10}
                      step={1}
                      className="w-full"
                    />
                    <div className="flex justify-between text-xs text-stone-500 mt-1">
                      <span>Stressed</span>
                      <span>Calm</span>
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-stone-700 mb-3">
                      Number of cycles
                    </label>
                    <div className="flex gap-2">
                      {[4, 6, 8].map((count) => (
                        <Button
                          key={count}
                          variant={cycleCount === count ? "default" : "outline"}
                          onClick={() => setCycleCount(count)}
                          className={cycleCount === count ? "bg-emerald-600 hover:bg-emerald-700" : "bg-transparent"}
                        >
                          {count} cycles
                        </Button>
                      ))}
                    </div>
                  </div>

                  <Button onClick={startExercise} className="w-full bg-emerald-600 hover:bg-emerald-700 text-white">
                    <Play className="h-4 w-4 mr-2" />
                    Start Exercise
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
              className="flex flex-col items-center"
            >
              <Card className="border-stone-200 w-full">
                <CardContent className="pt-6 flex flex-col items-center">
                  <p className="text-sm text-stone-500 mb-2">
                    Cycle {currentCycle} of {cycleCount}
                  </p>
                  
                  <div className="relative w-64 h-64 flex items-center justify-center my-8">
                    <motion.div
                      className="w-48 h-48 rounded-lg bg-emerald-500/20 border-2 border-emerald-500"
                      animate={{ scale: getBoxScale() }}
                      transition={{ duration: PHASE_DURATION, ease: "easeInOut" }}
                    />
                    <div className="absolute inset-0 flex flex-col items-center justify-center">
                      <span className="text-3xl font-bold text-emerald-700">{timer}</span>
                      <span className="text-lg text-emerald-600 mt-2">{PHASE_LABELS[phase]}</span>
                    </div>
                  </div>

                  <div className="flex gap-3 mt-4">
                    <Button
                      variant="outline"
                      onClick={endEarly}
                      className="bg-transparent text-stone-600"
                    >
                      End Early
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
                    <RotateCcw className="h-8 w-8 text-emerald-600" />
                  </div>
                  <CardTitle className="text-stone-900">Exercise Complete!</CardTitle>
                  <CardDescription>Great job completing your breathing exercise.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div>
                    <label className="block text-sm font-medium text-stone-700 mb-3">
                      How are you feeling now? ({moodAfter}/10)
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
                      <span>Stressed</span>
                      <span>Calm</span>
                    </div>
                  </div>

                  {moodAfter > moodBefore && (
                    <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-4 text-center">
                      <p className="text-emerald-700 font-medium">
                        Your mood improved by {moodAfter - moodBefore} points!
                      </p>
                    </div>
                  )}

                  <div>
                    <label className="block text-sm font-medium text-stone-700 mb-2">
                      Any notes? (optional)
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
