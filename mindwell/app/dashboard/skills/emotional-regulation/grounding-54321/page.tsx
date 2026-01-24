"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, Eye, Hand, Ear, Wind, Apple, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Progress } from "@/components/ui/progress";
import { Slider } from "@/components/ui/slider";
import { motion, AnimatePresence } from "framer-motion";
import { createExerciseSession, logActivity } from "@/hooks/use-entries";

type Step = "intro" | "see" | "feel" | "hear" | "smell" | "taste" | "complete";

const STEPS: { key: Step; count: number; label: string; icon: typeof Eye; prompt: string }[] = [
  { key: "see", count: 5, label: "SEE", icon: Eye, prompt: "Name 5 things you can SEE" },
  { key: "feel", count: 4, label: "FEEL", icon: Hand, prompt: "Name 4 things you can FEEL" },
  { key: "hear", count: 3, label: "HEAR", icon: Ear, prompt: "Name 3 things you can HEAR" },
  { key: "smell", count: 2, label: "SMELL", icon: Wind, prompt: "Name 2 things you can SMELL" },
  { key: "taste", count: 1, label: "TASTE", icon: Apple, prompt: "Name 1 thing you can TASTE" },
];

export default function Grounding54321Page() {
  const [step, setStep] = useState<Step>("intro");
  const [responses, setResponses] = useState<Record<Step, string[]>>({
    intro: [],
    see: Array(5).fill(""),
    feel: Array(4).fill(""),
    hear: Array(3).fill(""),
    smell: Array(2).fill(""),
    taste: Array(1).fill(""),
    complete: [],
  });
  const [observeMentally, setObserveMentally] = useState(false);
  const [moodAfter, setMoodAfter] = useState(5);
  const [isSaving, setIsSaving] = useState(false);
  const [sessionStartTime, setSessionStartTime] = useState<Date | null>(null);

  const currentStepIndex = STEPS.findIndex((s) => s.key === step);
  const currentStepData = STEPS.find((s) => s.key === step);
  const progress = step === "intro" ? 0 : step === "complete" ? 100 : ((currentStepIndex + 1) / STEPS.length) * 100;

  const updateResponse = (index: number, value: string) => {
    if (step === "intro" || step === "complete") return;
    const newResponses = [...responses[step]];
    newResponses[index] = value;
    setResponses({ ...responses, [step]: newResponses });
  };

  const goToNextStep = async () => {
    if (step === "intro") {
      setStep("see");
      setSessionStartTime(new Date());
    } else if (step === "complete") {
      // Save and reset
      setIsSaving(true);
      try {
        const durationSeconds = sessionStartTime
          ? Math.round((new Date().getTime() - sessionStartTime.getTime()) / 1000)
          : 120; // fallback estimate

        await createExerciseSession({
          exercise_type: "Grounding 5-4-3-2-1",
          duration_seconds: durationSeconds,
          mood_after: moodAfter,
          notes: observeMentally ? "Observed mentally" : "Typed responses",
          metadata: { responses, observeMentally },
        });

        await logActivity("emotional-regulation", "Grounding 5-4-3-2-1");
      } catch (error) {
        console.error("Failed to save grounding session:", error);
      } finally {
        setIsSaving(false);
      }

      setStep("intro");
      setResponses({
        intro: [],
        see: Array(5).fill(""),
        feel: Array(4).fill(""),
        hear: Array(3).fill(""),
        smell: Array(2).fill(""),
        taste: Array(1).fill(""),
        complete: [],
      });
      setMoodAfter(5);
      setSessionStartTime(null);
    } else {
      const nextIndex = currentStepIndex + 1;
      if (nextIndex >= STEPS.length) {
        setStep("complete");
      } else {
        setStep(STEPS[nextIndex].key);
      }
    }
  };

  const goToPrevStep = () => {
    if (step === "intro" || step === "complete") return;
    if (currentStepIndex === 0) {
      setStep("intro");
    } else {
      setStep(STEPS[currentStepIndex - 1].key);
    }
  };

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
            <h1 className="text-2xl font-semibold text-stone-900">5-4-3-2-1 Grounding</h1>
            <p className="text-stone-600 text-sm">Engage all senses to ground yourself</p>
          </div>
        </div>

        {step !== "intro" && step !== "complete" && (
          <div className="mb-6">
            <Progress value={progress} className="h-2" />
            <div className="flex justify-between text-xs text-stone-500 mt-1">
              {STEPS.map((s, i) => (
                <span key={s.key} className={currentStepIndex >= i ? "text-emerald-600 font-medium" : ""}>
                  {s.count}
                </span>
              ))}
            </div>
          </div>
        )}

        <AnimatePresence mode="wait">
          {step === "intro" && (
            <motion.div
              key="intro"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
            >
              <Card className="border-stone-200">
                <CardHeader>
                  <CardTitle className="text-stone-900">5-4-3-2-1 Grounding Exercise</CardTitle>
                  <CardDescription>
                    This technique helps you reconnect with the present moment by engaging all five senses.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-4">
                    <h3 className="font-medium text-emerald-800 mb-2">How it works:</h3>
                    <ul className="text-sm text-emerald-700 space-y-1">
                      <li>- Name 5 things you can SEE</li>
                      <li>- Name 4 things you can FEEL</li>
                      <li>- Name 3 things you can HEAR</li>
                      <li>- Name 2 things you can SMELL</li>
                      <li>- Name 1 thing you can TASTE</li>
                    </ul>
                  </div>

                  <p className="text-stone-600 text-sm">
                    Take your time with each step. There are no wrong answers - simply observe your surroundings.
                  </p>

                  <Button onClick={goToNextStep} className="w-full bg-emerald-600 hover:bg-emerald-700 text-white">
                    Start Exercise
                  </Button>
                </CardContent>
              </Card>
            </motion.div>
          )}

          {currentStepData && step !== "intro" && step !== "complete" && (
            <motion.div
              key={step}
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -50 }}
            >
              <Card className="border-stone-200">
                <CardHeader>
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-full bg-emerald-100 flex items-center justify-center">
                      <currentStepData.icon className="h-6 w-6 text-emerald-600" />
                    </div>
                    <div>
                      <CardTitle className="text-stone-900">{currentStepData.prompt}</CardTitle>
                      <CardDescription>Step {currentStepIndex + 1} of 5</CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center space-x-2 mb-4">
                    <Checkbox
                      id="observe-mentally"
                      checked={observeMentally}
                      onCheckedChange={(checked) => setObserveMentally(checked as boolean)}
                    />
                    <label htmlFor="observe-mentally" className="text-sm text-stone-600 cursor-pointer">
                      Just observe mentally (skip typing)
                    </label>
                  </div>

                  {!observeMentally && (
                    <div className="space-y-3">
                      {Array.from({ length: currentStepData.count }).map((_, i) => (
                        <div key={i} className="flex items-center gap-3">
                          <span className="text-stone-400 font-medium w-6">{i + 1}.</span>
                          <Input
                            value={responses[step][i]}
                            onChange={(e) => updateResponse(i, e.target.value)}
                            placeholder={`Something you can ${currentStepData.label.toLowerCase()}...`}
                            className="flex-1"
                          />
                        </div>
                      ))}
                    </div>
                  )}

                  {observeMentally && (
                    <div className="bg-stone-100 rounded-lg p-6 text-center">
                      <p className="text-stone-600">
                        Take a moment to notice {currentStepData.count} thing{currentStepData.count > 1 ? "s" : ""} you can {currentStepData.label.toLowerCase()}...
                      </p>
                    </div>
                  )}

                  <div className="flex gap-3 pt-4">
                    <Button variant="outline" onClick={goToPrevStep} className="flex-1 bg-transparent">
                      Back
                    </Button>
                    <Button onClick={goToNextStep} className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white">
                      {currentStepIndex === STEPS.length - 1 ? "Finish" : "Next"}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          )}

          {step === "complete" && (
            <motion.div
              key="complete"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
            >
              <Card className="border-stone-200">
                <CardHeader className="text-center">
                  <div className="w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Check className="h-8 w-8 text-emerald-600" />
                  </div>
                  <CardTitle className="text-stone-900">Exercise Complete!</CardTitle>
                  <CardDescription>
                    You&apos;ve successfully grounded yourself in the present moment.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div>
                    <label className="block text-sm font-medium text-stone-700 mb-3">
                      How grounded do you feel now? ({moodAfter}/10)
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
                      <span>Disconnected</span>
                      <span>Fully Present</span>
                    </div>
                  </div>

                  <Button 
                    onClick={goToNextStep} 
                    className="w-full bg-emerald-600 hover:bg-emerald-700 text-white"
                    disabled={isSaving}
                  >
                    {isSaving ? "Saving..." : "Save & Close"}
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
