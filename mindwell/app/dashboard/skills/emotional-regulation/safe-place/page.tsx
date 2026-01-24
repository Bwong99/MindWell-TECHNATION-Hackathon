"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { ArrowLeft, Edit, Play, Pause, Eye, Ear, Wind, Hand, Heart, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Slider } from "@/components/ui/slider";
import { motion, AnimatePresence } from "framer-motion";
import { createExerciseSession, logActivity } from "@/hooks/use-entries";

type Screen = "builder" | "visit" | "active" | "complete";

interface SafePlace {
  description: string;
  see: string;
  hear: string;
  smell: string;
  feel: string;
  emotions: string;
}

const PROMPTS = [
  { key: "description", label: "Describe your safe place", icon: MapPin, placeholder: "A quiet beach at sunset, a cozy cabin in the woods..." },
  { key: "see", label: "What do you see there?", icon: Eye, placeholder: "Golden sunlight, gentle waves, tall trees..." },
  { key: "hear", label: "What do you hear?", icon: Ear, placeholder: "Birds singing, waves lapping, leaves rustling..." },
  { key: "smell", label: "What do you smell?", icon: Wind, placeholder: "Fresh ocean air, pine trees, flowers..." },
  { key: "feel", label: "What can you feel/touch?", icon: Hand, placeholder: "Warm sand, soft blanket, cool breeze..." },
  { key: "emotions", label: "What emotions do you feel there?", icon: Heart, placeholder: "Peace, safety, contentment, freedom..." },
] as const;

export default function SafePlacePage() {
  const [screen, setScreen] = useState<Screen>("builder");
  const [safePlace, setSafePlace] = useState<SafePlace>({
    description: "",
    see: "",
    hear: "",
    smell: "",
    feel: "",
    emotions: "",
  });
  const [, setHasSavedPlace] = useState(false);
  const [duration, setDuration] = useState(5);
  const [timeLeft, setTimeLeft] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [currentPromptIndex, setCurrentPromptIndex] = useState(0);
  const [moodAfter, setMoodAfter] = useState(5);
  const [isSaving, setIsSaving] = useState(false);
  const [sessionStartTime, setSessionStartTime] = useState<Date | null>(null);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const promptIntervalRef = useRef<NodeJS.Timeout | null>(null);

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

    const promptDuration = (duration * 60) / PROMPTS.length;
    promptIntervalRef.current = setInterval(() => {
      setCurrentPromptIndex((prev) => (prev + 1) % PROMPTS.length);
    }, promptDuration * 1000);

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
      if (promptIntervalRef.current) clearInterval(promptIntervalRef.current);
    };
  }, [screen, isPaused, duration]);

  const updateSafePlace = (key: keyof SafePlace, value: string) => {
    setSafePlace({ ...safePlace, [key]: value });
  };

  const saveSafePlace = () => {
    console.log("Saving safe place:", safePlace);
    setHasSavedPlace(true);
    setScreen("visit");
  };

  const startSession = () => {
    setTimeLeft(duration * 60);
    setCurrentPromptIndex(0);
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
        exercise_type: "Safe Place",
        duration_seconds: durationSeconds,
        mood_after: moodAfter,
        metadata: { planned_duration: duration, safePlace },
      });

      await logActivity("emotional-regulation", "Safe Place");

      setScreen("visit");
      setMoodAfter(5);
      setSessionStartTime(null);
    } catch (error) {
      console.error("Failed to save visualization session:", error);
    } finally {
      setIsSaving(false);
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  const currentPrompt = PROMPTS[currentPromptIndex];

  return (
    <div className="min-h-screen bg-stone-50">
      <div className="max-w-2xl mx-auto p-6">
        <div className="flex items-center gap-4 mb-6">
          <Link href="/dashboard/skills/emotional-regulation">
            <Button variant="ghost" size="icon" className="bg-transparent">
              <ArrowLeft className="h-5 w-5" />
            </Button>
          </Link>
          <div>
            <h1 className="text-2xl font-semibold text-stone-900">Safe Place Visualization</h1>
            <p className="text-stone-600 text-sm">Create and visit a mental safe space</p>
          </div>
        </div>

        <AnimatePresence mode="wait">
          {screen === "builder" && (
            <motion.div
              key="builder"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
            >
              <Card className="border-stone-200">
                <CardHeader>
                  <CardTitle className="text-stone-900">Create Your Safe Place</CardTitle>
                  <CardDescription>
                    Build a detailed mental image of a place where you feel completely safe and at peace.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-5">
                  {PROMPTS.map((prompt) => (
                    <div key={prompt.key}>
                      <label className="flex items-center gap-2 text-sm font-medium text-stone-700 mb-2">
                        <prompt.icon className="h-4 w-4 text-emerald-600" />
                        {prompt.label}
                      </label>
                      <Textarea
                        value={safePlace[prompt.key]}
                        onChange={(e) => updateSafePlace(prompt.key, e.target.value)}
                        placeholder={prompt.placeholder}
                        rows={2}
                      />
                    </div>
                  ))}

                  <Button onClick={saveSafePlace} className="w-full bg-emerald-600 hover:bg-emerald-700 text-white">
                    Save Safe Place
                  </Button>
                </CardContent>
              </Card>
            </motion.div>
          )}

          {screen === "visit" && (
            <motion.div
              key="visit"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
            >
              <Card className="border-stone-200">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle className="text-stone-900">Visit Your Safe Place</CardTitle>
                      <CardDescription>Take a moment to relax and visit your mental sanctuary.</CardDescription>
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => setScreen("builder")}
                      className="bg-transparent"
                    >
                      <Edit className="h-5 w-5" />
                    </Button>
                  </div>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="bg-gradient-to-br from-emerald-50 to-teal-50 rounded-lg p-6 border border-emerald-100">
                    <p className="text-emerald-800 italic leading-relaxed">
                      &ldquo;{safePlace.description || "Your safe place awaits..."}&rdquo;
                    </p>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-stone-700 mb-3">
                      Session duration
                    </label>
                    <div className="flex gap-2">
                      {[3, 5, 10].map((mins) => (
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
                    Begin Visualization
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
              <Card className="border-stone-200 overflow-hidden">
                <div className="bg-gradient-to-br from-emerald-600 to-teal-600 p-8 text-white">
                  <div className="text-center mb-8">
                    <p className="text-emerald-100 text-sm mb-2">Time Remaining</p>
                    <p className="text-5xl font-light">{formatTime(timeLeft)}</p>
                  </div>

                  <motion.div
                    key={currentPromptIndex}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20 }}
                    className="bg-white/10 backdrop-blur-sm rounded-lg p-6"
                  >
                    <div className="flex items-center gap-3 mb-3">
                      <currentPrompt.icon className="h-6 w-6" />
                      <span className="text-emerald-100 text-sm">{currentPrompt.label}</span>
                    </div>
                    <p className="text-lg leading-relaxed">
                      {safePlace[currentPrompt.key] || "Take a moment to imagine..."}
                    </p>
                  </motion.div>
                </div>

                <CardContent className="pt-6">
                  <div className="flex gap-3 justify-center">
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
                    <MapPin className="h-8 w-8 text-emerald-600" />
                  </div>
                  <CardTitle className="text-stone-900">Session Complete</CardTitle>
                  <CardDescription>You&apos;ve returned from your safe place.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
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
                      <span>Anxious</span>
                      <span>Peaceful</span>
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
