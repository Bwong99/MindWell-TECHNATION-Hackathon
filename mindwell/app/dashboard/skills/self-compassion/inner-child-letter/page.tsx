"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, Info, Trash2, ChevronDown, ChevronUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";

const EMOTIONS = [
  "Sad",
  "Compassionate",
  "Angry",
  "Healing",
  "Hopeful",
  "Grateful",
  "Protective",
  "Loving",
  "Regretful",
  "Understanding",
];

const WRITING_PROMPTS = [
  "What do you wish someone had told you at that age?",
  "What did you need to hear?",
  "What were you proud of back then?",
  "What do you want to forgive yourself for?",
  "What would you like your younger self to know about the future?",
];

interface Letter {
  id: number;
  targetAge: number;
  content: string;
  emotions: string[];
  date: string;
}

const mockLetters: Letter[] = [
  {
    id: 1,
    targetAge: 8,
    content: "Dear 8-year-old me,\n\nI want you to know that you are enough, just as you are...",
    emotions: ["Compassionate", "Loving"],
    date: "3 days ago",
  },
];

export default function InnerChildLetterPage() {
  const [targetAge, setTargetAge] = useState<number>(10);
  const [letterContent, setLetterContent] = useState("");
  const [selectedEmotions, setSelectedEmotions] = useState<string[]>([]);
  const [letters, setLetters] = useState<Letter[]>(mockLetters);
  const [showPrompts, setShowPrompts] = useState(true);
  const [expandedLetter, setExpandedLetter] = useState<number | null>(null);

  const toggleEmotion = (emotion: string) => {
    setSelectedEmotions((prev) =>
      prev.includes(emotion)
        ? prev.filter((e) => e !== emotion)
        : [...prev, emotion]
    );
  };

  const saveLetter = () => {
    if (!letterContent.trim()) return;

    const newLetter: Letter = {
      id: Date.now(),
      targetAge,
      content: letterContent,
      emotions: selectedEmotions,
      date: "Just now",
    };

    setLetters([newLetter, ...letters]);
    setLetterContent("");
    setSelectedEmotions([]);
    setTargetAge(10);
  };

  const deleteLetter = (id: number) => {
    setLetters(letters.filter((l) => l.id !== id));
  };

  return (
    <div className="min-h-screen bg-stone-50">
      <div className="max-w-3xl mx-auto p-6">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-4">
            <Link href="/dashboard/skills/self-compassion">
              <Button variant="ghost" size="icon" className="bg-transparent">
                <ArrowLeft className="h-5 w-5" />
              </Button>
            </Link>
            <div>
              <h1 className="text-2xl font-semibold text-stone-900">Letter to Your Inner Child</h1>
              <p className="text-stone-600 text-sm">Write to your younger self with compassion</p>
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
                <p>Writing to your younger self can help process past experiences and develop self-compassion. This letter is private and only visible to you.</p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        </div>

        <div className="space-y-6">
          {/* Age Selector */}
          <Card className="border-stone-200">
            <CardHeader>
              <CardTitle className="text-stone-900">Who Are You Writing To?</CardTitle>
              <CardDescription>Select the age of your younger self</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-4">
                <Label htmlFor="age" className="whitespace-nowrap">
                  I&apos;m writing to my
                </Label>
                <Input
                  id="age"
                  type="number"
                  min={1}
                  max={100}
                  value={targetAge}
                  onChange={(e) => setTargetAge(parseInt(e.target.value) || 10)}
                  className="w-20"
                />
                <span className="text-stone-600">-year-old self</span>
              </div>
            </CardContent>
          </Card>

          {/* Writing Prompts */}
          <Collapsible open={showPrompts} onOpenChange={setShowPrompts}>
            <Card className="border-stone-200">
              <CollapsibleTrigger asChild>
                <CardHeader className="cursor-pointer hover:bg-stone-50 transition-colors">
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle className="text-stone-900">Writing Prompts</CardTitle>
                      <CardDescription>Ideas to help you get started</CardDescription>
                    </div>
                    {showPrompts ? (
                      <ChevronUp className="h-5 w-5 text-stone-500" />
                    ) : (
                      <ChevronDown className="h-5 w-5 text-stone-500" />
                    )}
                  </div>
                </CardHeader>
              </CollapsibleTrigger>
              <CollapsibleContent>
                <CardContent className="pt-0">
                  <ul className="space-y-2">
                    {WRITING_PROMPTS.map((prompt, index) => (
                      <li
                        key={index}
                        className="flex items-start gap-2 text-stone-600"
                      >
                        <span className="text-pink-500 mt-1">•</span>
                        <span>{prompt}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </CollapsibleContent>
            </Card>
          </Collapsible>

          {/* Letter Editor */}
          <Card className="border-stone-200">
            <CardHeader>
              <CardTitle className="text-stone-900">Your Letter</CardTitle>
              <CardDescription>
                Write with kindness and compassion, as if speaking to someone you love
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <Textarea
                value={letterContent}
                onChange={(e) => setLetterContent(e.target.value)}
                placeholder={`Dear ${targetAge}-year-old me,\n\n`}
                rows={12}
                className="font-serif text-base leading-relaxed"
              />
              <div className="flex justify-between text-sm text-stone-500">
                <span>{letterContent.length} characters</span>
              </div>
            </CardContent>
          </Card>

          {/* Emotions */}
          <Card className="border-stone-200">
            <CardHeader>
              <CardTitle className="text-stone-900">Emotions Felt</CardTitle>
              <CardDescription>What emotions came up while writing?</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-2">
                {EMOTIONS.map((emotion) => (
                  <Badge
                    key={emotion}
                    variant={selectedEmotions.includes(emotion) ? "default" : "outline"}
                    className={`cursor-pointer px-3 py-1.5 ${
                      selectedEmotions.includes(emotion)
                        ? "bg-pink-600 hover:bg-pink-700"
                        : "bg-transparent hover:bg-stone-100"
                    }`}
                    onClick={() => toggleEmotion(emotion)}
                  >
                    {emotion}
                  </Badge>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Save Button */}
          <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 text-center">
            <p className="text-sm text-amber-700">
              This letter is private and only visible to you.
            </p>
          </div>

          <Button
            onClick={saveLetter}
            disabled={!letterContent.trim()}
            className="w-full bg-pink-600 hover:bg-pink-700"
          >
            Save Letter
          </Button>

          {/* Past Letters */}
          {letters.length > 0 && (
            <section className="mt-8">
              <h2 className="font-semibold text-stone-900 mb-4">Past Letters</h2>
              <div className="space-y-4">
                {letters.map((letter) => (
                  <Card key={letter.id} className="border-stone-200">
                    <CardHeader className="pb-2">
                      <div className="flex items-start justify-between">
                        <div>
                          <CardTitle className="text-base text-stone-900">
                            To {letter.targetAge}-year-old me
                          </CardTitle>
                          <CardDescription>{letter.date}</CardDescription>
                        </div>
                        <div className="flex items-center gap-2">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() =>
                              setExpandedLetter(
                                expandedLetter === letter.id ? null : letter.id
                              )
                            }
                            className="bg-transparent"
                          >
                            {expandedLetter === letter.id ? (
                              <ChevronUp className="h-4 w-4" />
                            ) : (
                              <ChevronDown className="h-4 w-4" />
                            )}
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => deleteLetter(letter.id)}
                            className="bg-transparent text-stone-400 hover:text-red-500"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    </CardHeader>
                    {expandedLetter === letter.id && (
                      <CardContent>
                        <p className="whitespace-pre-wrap text-stone-700 font-serif">
                          {letter.content}
                        </p>
                        {letter.emotions.length > 0 && (
                          <div className="flex flex-wrap gap-1 mt-4">
                            {letter.emotions.map((emotion) => (
                              <Badge key={emotion} variant="secondary">
                                {emotion}
                              </Badge>
                            ))}
                          </div>
                        )}
                      </CardContent>
                    )}
                    {expandedLetter !== letter.id && (
                      <CardContent className="pt-0">
                        <p className="text-stone-500 text-sm line-clamp-2">
                          {letter.content.slice(0, 150)}...
                        </p>
                        {letter.emotions.length > 0 && (
                          <div className="flex flex-wrap gap-1 mt-2">
                            {letter.emotions.map((emotion) => (
                              <Badge key={emotion} variant="secondary" className="text-xs">
                                {emotion}
                              </Badge>
                            ))}
                          </div>
                        )}
                      </CardContent>
                    )}
                  </Card>
                ))}
              </div>
            </section>
          )}
        </div>
      </div>
    </div>
  );
}
