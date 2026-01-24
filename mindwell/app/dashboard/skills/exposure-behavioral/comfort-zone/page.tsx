"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { ArrowLeft, Plus, Sparkles, Clock, MessageSquare, Hand, Shirt, Tag, Phone, Check, Trophy, Loader2, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Slider } from "@/components/ui/slider";
import { Badge } from "@/components/ui/badge";
import { motion, AnimatePresence } from "framer-motion";
import {
  createComfortChallenge,
  getComfortChallenges,
  updateComfortChallenge,
  deleteComfortChallenge,
  logActivity,
} from "@/hooks/use-entries";

interface Challenge {
  id: string;
  challenge_description: string;
  anxiety_before?: number;
  anxiety_after?: number;
  reflection?: string;
  completed_at?: string;
  completed: boolean;
  created_at: string;
}

const SUGGESTED_CHALLENGES = [
  { icon: Clock, text: "Ask a stranger for the time" },
  { icon: Sparkles, text: "Give a stranger a compliment" },
  { icon: Hand, text: "Sit in the front row" },
  { icon: MessageSquare, text: "Send food back at a restaurant" },
  { icon: Shirt, text: "Wear something bold" },
  { icon: Tag, text: "Ask for a discount" },
  { icon: MessageSquare, text: "Start a conversation with someone new" },
  { icon: Phone, text: "Make a phone call instead of texting" },
];

export default function ComfortZonePage() {
  const [challenges, setChallenges] = useState<Challenge[]>([]);
  const [activeChallenge, setActiveChallenge] = useState<Challenge | null>(null);
  const [customChallenge, setCustomChallenge] = useState("");
  const [anxietyBefore, setAnxietyBefore] = useState(5);
  const [anxietyAfter, setAnxietyAfter] = useState(5);
  const [reflection, setReflection] = useState("");
  const [phase, setPhase] = useState<"select" | "pre" | "post">("select");
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  // Fetch challenges on mount
  useEffect(() => {
    async function fetchChallenges() {
      try {
        const data = await getComfortChallenges();
        setChallenges(data.filter(c => c.completed) as Challenge[]);
      } catch (error) {
        console.error('Failed to fetch challenges:', error);
      } finally {
        setIsLoading(false);
      }
    }
    fetchChallenges();
  }, []);

  const startChallenge = async (description: string) => {
    setIsSaving(true);
    
    try {
      // Create challenge in DB immediately
      const result = await createComfortChallenge({
        challenge_description: description,
        completed: false,
      });
      
      const newChallenge: Challenge = result as Challenge;
      setActiveChallenge(newChallenge);
      setAnxietyBefore(5);
      setPhase("pre");
    } catch (error) {
      console.error('Failed to create challenge:', error);
    } finally {
      setIsSaving(false);
    }
  };

  const confirmPreChallenge = async () => {
    if (!activeChallenge) return;
    
    setIsSaving(true);
    try {
      await updateComfortChallenge(activeChallenge.id, {
        anxiety_before: anxietyBefore,
      });
      setActiveChallenge({ ...activeChallenge, anxiety_before: anxietyBefore });
      setPhase("post");
    } catch (error) {
      console.error('Failed to update challenge:', error);
    } finally {
      setIsSaving(false);
    }
  };

  const completeChallenge = async () => {
    if (!activeChallenge) return;
    
    setIsSaving(true);
    const completed: Challenge = {
      ...activeChallenge,
      anxiety_before: anxietyBefore,
      anxiety_after: anxietyAfter,
      reflection,
      completed_at: new Date().toISOString(),
      completed: true,
    };
    
    // Optimistic update
    setChallenges(prev => [completed, ...prev]);
    
    try {
      await updateComfortChallenge(activeChallenge.id, {
        anxiety_before: anxietyBefore,
        anxiety_after: anxietyAfter,
        reflection: reflection || undefined,
        completed: true,
        completed_at: new Date().toISOString(),
      });
      
      // Log activity
      await logActivity('exposure-behavioral', 'comfort-zone');
      
      setActiveChallenge(null);
      setPhase("select");
      setReflection("");
      setAnxietyAfter(5);
    } catch (error) {
      console.error('Failed to complete challenge:', error);
      // Rollback
      setChallenges(prev => prev.filter(c => c.id !== completed.id));
    } finally {
      setIsSaving(false);
    }
  };

  const cancelChallenge = async () => {
    if (activeChallenge) {
      // Delete the uncompleted challenge from DB
      try {
        await deleteComfortChallenge(activeChallenge.id);
      } catch (error) {
        console.error('Failed to delete challenge:', error);
      }
    }
    setActiveChallenge(null);
    setPhase("select");
  };

  const handleDeleteChallenge = async (id: string) => {
    const challengeToDelete = challenges.find(c => c.id === id);
    
    // Optimistic update
    setChallenges(prev => prev.filter(c => c.id !== id));
    
    try {
      await deleteComfortChallenge(id);
    } catch (error) {
      console.error('Failed to delete challenge:', error);
      // Rollback
      if (challengeToDelete) {
        setChallenges(prev => [challengeToDelete, ...prev]);
      }
    }
  };

  const addCustomChallenge = () => {
    if (!customChallenge.trim()) return;
    startChallenge(customChallenge);
    setCustomChallenge("");
  };

  const completedCount = challenges.filter((c) => c.completed).length;

  return (
    <div className="min-h-screen bg-stone-50">
      <div className="max-w-2xl mx-auto p-6">
        <div className="flex items-center gap-4 mb-6">
          <Link href="/dashboard/skills/exposure-behavioral">
            <Button variant="ghost" size="icon" className="bg-transparent">
              <ArrowLeft className="h-5 w-5" />
            </Button>
          </Link>
          <div className="flex-1">
            <h1 className="text-2xl font-semibold text-stone-900">Comfort Zone Challenges</h1>
            <p className="text-stone-600 text-sm">Deliberately face minor discomforts</p>
          </div>
          {completedCount > 0 && (
            <Badge variant="outline" className="flex items-center gap-1">
              <Trophy className="h-3 w-3" />
              {completedCount} completed
            </Badge>
          )}
        </div>

        <AnimatePresence mode="wait">
          {phase === "select" && (
            <motion.div
              key="select"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-6"
            >
              <Card className="border-stone-200">
                <CardHeader>
                  <CardTitle className="text-stone-900">Try One of These</CardTitle>
                  <CardDescription>Click a challenge to begin</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid sm:grid-cols-2 gap-3">
                    {SUGGESTED_CHALLENGES.map((challenge, index) => (
                      <Button
                        key={index}
                        variant="outline"
                        disabled={isSaving}
                        className="bg-transparent h-auto py-3 px-4 justify-start text-left"
                        onClick={() => startChallenge(challenge.text)}
                      >
                        <challenge.icon className="h-4 w-4 mr-3 flex-shrink-0 text-emerald-600" />
                        <span className="text-sm">{challenge.text}</span>
                      </Button>
                    ))}
                  </div>
                </CardContent>
              </Card>

              <Card className="border-stone-200">
                <CardHeader>
                  <CardTitle className="text-stone-900">Or Create Your Own</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex gap-2">
                    <Input
                      value={customChallenge}
                      onChange={(e) => setCustomChallenge(e.target.value)}
                      placeholder="Describe your challenge..."
                      onKeyDown={(e) => e.key === "Enter" && addCustomChallenge()}
                    />
                    <Button onClick={addCustomChallenge} disabled={isSaving} className="bg-emerald-600 hover:bg-emerald-700 text-white">
                      {isSaving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
                    </Button>
                  </div>
                </CardContent>
              </Card>

              {challenges.length > 0 && (
                <Card className="border-stone-200">
                  <CardHeader>
                    <CardTitle className="text-stone-900">Completed Challenges</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      {challenges.map((challenge) => (
                        <div
                          key={challenge.id}
                          className="flex items-center gap-4 p-3 bg-emerald-50 rounded-lg border border-emerald-200"
                        >
                          <div className="w-8 h-8 bg-emerald-500 rounded-full flex items-center justify-center">
                            <Check className="h-4 w-4 text-white" />
                          </div>
                          <div className="flex-1">
                            <p className="font-medium text-stone-900">{challenge.challenge_description}</p>
                            <p className="text-sm text-stone-500">
                              Anxiety: {challenge.anxiety_before} → {challenge.anxiety_after}
                              {challenge.anxiety_before !== undefined && challenge.anxiety_after !== undefined && challenge.anxiety_before > challenge.anxiety_after && (
                                <span className="text-emerald-600 ml-2">
                                  (-{challenge.anxiety_before - challenge.anxiety_after})
                                </span>
                              )}
                            </p>
                          </div>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleDeleteChallenge(challenge.id)}
                            className="h-8 w-8 text-stone-400 hover:text-red-500 bg-transparent"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              )}
            </motion.div>
          )}

          {phase === "pre" && activeChallenge && (
            <motion.div
              key="pre"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
            >
              <Card className="border-stone-200 border-l-4 border-l-amber-500">
                <CardHeader>
                  <CardTitle className="text-stone-900">Your Challenge</CardTitle>
                  <CardDescription>{activeChallenge.challenge_description}</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div>
                    <label className="block text-sm font-medium text-stone-700 mb-3">
                      How anxious do you feel right now? ({anxietyBefore}/10)
                    </label>
                    <Slider
                      value={[anxietyBefore]}
                      onValueChange={(v) => setAnxietyBefore(v[0])}
                      min={1}
                      max={10}
                      step={1}
                      className="w-full"
                    />
                    <div className="flex justify-between text-xs text-stone-500 mt-1">
                      <span>Calm</span>
                      <span>Very Anxious</span>
                    </div>
                  </div>

                  <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
                    <p className="text-amber-800 text-sm">
                      Take a deep breath. Remember: discomfort is temporary, but growth is lasting.
                    </p>
                  </div>

                  <div className="flex gap-3">
                    <Button
                      variant="outline"
                      onClick={cancelChallenge}
                      className="flex-1 bg-transparent"
                    >
                      Cancel
                    </Button>
                    <Button onClick={confirmPreChallenge} disabled={isSaving} className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white">
                      {isSaving ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
                      I&apos;m Ready - Go!
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          )}

          {phase === "post" && activeChallenge && (
            <motion.div
              key="post"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
            >
              <Card className="border-stone-200 border-l-4 border-l-emerald-500">
                <CardHeader className="text-center">
                  <div className="w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Trophy className="h-8 w-8 text-emerald-600" />
                  </div>
                  <CardTitle className="text-stone-900">You Did It!</CardTitle>
                  <CardDescription>{activeChallenge.challenge_description}</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div>
                    <label className="block text-sm font-medium text-stone-700 mb-3">
                      How anxious do you feel now? ({anxietyAfter}/10)
                    </label>
                    <Slider
                      value={[anxietyAfter]}
                      onValueChange={(v) => setAnxietyAfter(v[0])}
                      min={1}
                      max={10}
                      step={1}
                      className="w-full"
                    />
                    <div className="flex justify-between text-xs text-stone-500 mt-1">
                      <span>Calm</span>
                      <span>Very Anxious</span>
                    </div>
                  </div>

                  {anxietyBefore > anxietyAfter && (
                    <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-4 text-center">
                      <p className="text-emerald-700 font-medium">
                        Your anxiety dropped by {anxietyBefore - anxietyAfter} points!
                      </p>
                    </div>
                  )}

                  <div>
                    <label className="block text-sm font-medium text-stone-700 mb-2">
                      Reflection (optional)
                    </label>
                    <Textarea
                      value={reflection}
                      onChange={(e) => setReflection(e.target.value)}
                      placeholder="What did you learn? How did it feel?"
                      rows={3}
                    />
                  </div>

                  <Button onClick={completeChallenge} disabled={isSaving} className="w-full bg-emerald-600 hover:bg-emerald-700 text-white">
                    {isSaving ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
                    Save Challenge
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
