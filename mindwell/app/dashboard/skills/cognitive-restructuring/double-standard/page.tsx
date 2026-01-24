"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, User, Heart, Lightbulb } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";

export default function DoubleStandardPage() {
  const [situation, setSituation] = useState("");
  const [friendAdvice, setFriendAdvice] = useState("");
  const [selfApplication, setSelfApplication] = useState("");
  const [reflection, setReflection] = useState("");

  const saveEntry = () => {
    console.log("Saving double standard entry:", {
      situation,
      friendAdvice,
      selfApplication,
      reflection,
    });
    setSituation("");
    setFriendAdvice("");
    setSelfApplication("");
    setReflection("");
  };

  return (
    <div className="min-h-screen bg-stone-50">
      <div className="max-w-2xl mx-auto p-6">
        <div className="flex items-center gap-4 mb-6">
          <Link href="/dashboard/skills/cognitive-restructuring">
            <Button variant="ghost" size="icon" className="bg-transparent">
              <ArrowLeft className="h-5 w-5" />
            </Button>
          </Link>
          <div>
            <h1 className="text-2xl font-semibold text-stone-900">Double Standard Technique</h1>
            <p className="text-stone-600 text-sm">Apply friend-level compassion to yourself</p>
          </div>
        </div>

        <div className="space-y-6">
          <Card className="border-stone-200">
            <CardHeader>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-stone-100 rounded-full flex items-center justify-center">
                  <User className="h-5 w-5 text-stone-600" />
                </div>
                <div>
                  <CardTitle className="text-stone-900">Your Situation</CardTitle>
                  <CardDescription>Describe your situation or negative self-talk</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <Textarea
                value={situation}
                onChange={(e) => setSituation(e.target.value)}
                placeholder="e.g., 'I made a mistake at work and now I'm telling myself I'm incompetent...'"
                rows={4}
              />
            </CardContent>
          </Card>

          <Card className="border-stone-200 border-l-4 border-l-rose-400">
            <CardHeader>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-rose-100 rounded-full flex items-center justify-center">
                  <Heart className="h-5 w-5 text-rose-500" />
                </div>
                <div>
                  <CardTitle className="text-stone-900">What Would You Tell a Friend?</CardTitle>
                  <CardDescription>
                    Imagine your best friend came to you with this exact situation. What would you tell them?
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="bg-rose-50 rounded-lg p-4 mb-4">
                <p className="text-rose-700 text-sm italic">
                  &ldquo;Imagine your best friend is sitting across from you, describing the exact same situation. They&apos;re being just as hard on themselves as you are on yourself. What compassionate words would you offer them?&rdquo;
                </p>
              </div>
              <Textarea
                value={friendAdvice}
                onChange={(e) => setFriendAdvice(e.target.value)}
                placeholder="What advice would you give your friend?"
                rows={4}
              />
            </CardContent>
          </Card>

          <Card className="border-stone-200 border-l-4 border-l-emerald-400">
            <CardHeader>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-emerald-100 rounded-full flex items-center justify-center">
                  <Lightbulb className="h-5 w-5 text-emerald-600" />
                </div>
                <div>
                  <CardTitle className="text-stone-900">Apply It to Yourself</CardTitle>
                  <CardDescription>
                    Can you apply this same compassion to yourself?
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <p className="text-stone-600 text-sm mb-4">
                How might you use this advice for your own situation?
              </p>
              <Textarea
                value={selfApplication}
                onChange={(e) => setSelfApplication(e.target.value)}
                placeholder="Rewrite the advice as if you were speaking to yourself with the same kindness..."
                rows={4}
              />
            </CardContent>
          </Card>

          <Card className="border-stone-200">
            <CardHeader>
              <CardTitle className="text-stone-900">Reflection</CardTitle>
              <CardDescription>What did you learn from this exercise? (optional)</CardDescription>
            </CardHeader>
            <CardContent>
              <Textarea
                value={reflection}
                onChange={(e) => setReflection(e.target.value)}
                placeholder="Any insights about the difference between how you treat yourself vs. others?"
                rows={3}
              />
            </CardContent>
          </Card>

          <Button onClick={saveEntry} className="w-full bg-emerald-600 hover:bg-emerald-700 text-white">
            Save Entry
          </Button>
        </div>
      </div>
    </div>
  );
}
