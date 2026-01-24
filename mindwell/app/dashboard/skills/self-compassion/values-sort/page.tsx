"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { ArrowLeft, Info, GripVertical, Check, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { Badge } from "@/components/ui/badge";
import {
  saveUserValues,
  getUserValues,
  logActivity,
} from "@/hooks/use-entries";

const VALUES_LIST = [
  "Achievement", "Adventure", "Authenticity", "Balance", "Beauty",
  "Boldness", "Compassion", "Challenge", "Citizenship", "Community",
  "Competency", "Contribution", "Creativity", "Curiosity", "Determination",
  "Fairness", "Faith", "Fame", "Family", "Freedom",
  "Friendships", "Fun", "Generosity", "Growth", "Happiness",
  "Health", "Honesty", "Humor", "Independence", "Influence",
  "Inner Harmony", "Justice", "Kindness", "Knowledge", "Leadership",
  "Learning", "Love", "Loyalty", "Meaningful Work", "Nature",
  "Openness", "Optimism", "Peace", "Pleasure", "Popularity",
  "Recognition", "Religion", "Reputation", "Respect", "Responsibility",
  "Security", "Self-Respect", "Service", "Spirituality", "Stability",
  "Success", "Trustworthiness", "Wealth", "Wisdom",
];

type Phase = "sort" | "narrow" | "rank" | "results";

interface SortedValues {
  veryImportant: string[];
  somewhatImportant: string[];
  notImportant: string[];
}

export default function ValuesSortPage() {
  const [phase, setPhase] = useState<Phase>("sort");
  const [unsortedValues, setUnsortedValues] = useState<string[]>(VALUES_LIST);
  const [sortedValues, setSortedValues] = useState<SortedValues>({
    veryImportant: [],
    somewhatImportant: [],
    notImportant: [],
  });
  const [topTen, setTopTen] = useState<string[]>([]);
  const [topFive, setTopFive] = useState<string[]>([]);
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [reflection, setReflection] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [hasSavedValues, setHasSavedValues] = useState(false);

  // Fetch existing values on mount
  useEffect(() => {
    async function fetchValues() {
      try {
        const data = await getUserValues();
        if (data && data.length > 0) {
          // User has already saved values, show results
          setHasSavedValues(true);
          const loadedTopFive = data.map((v: { value_name: string }) => v.value_name);
          setTopFive(loadedTopFive);
          setTopTen(loadedTopFive); // Top 5 is subset of top 10
          
          // Load notes
          const loadedNotes: Record<string, string> = {};
          data.forEach((v: { value_name: string; notes?: string | null }) => {
            if (v.notes) loadedNotes[v.value_name] = v.notes;
          });
          setNotes(loadedNotes);
          
          // Set phase to results to show saved values
          setPhase("results");
          
          // Remove saved values from unsorted
          setUnsortedValues(VALUES_LIST.filter(v => !loadedTopFive.includes(v)));
          setSortedValues(prev => ({
            ...prev,
            veryImportant: loadedTopFive,
          }));
        }
      } catch (error) {
        console.error('Failed to fetch values:', error);
      } finally {
        setIsLoading(false);
      }
    }
    fetchValues();
  }, []);

  const handleSort = (value: string, category: keyof SortedValues) => {
    setUnsortedValues((prev) => prev.filter((v) => v !== value));
    setSortedValues((prev) => ({
      ...prev,
      [category]: [...prev[category], value],
    }));
  };

  const handleUnsort = (value: string, category: keyof SortedValues) => {
    setSortedValues((prev) => ({
      ...prev,
      [category]: prev[category].filter((v) => v !== value),
    }));
    setUnsortedValues((prev) => [...prev, value]);
  };

  const handleSelectTopTen = (value: string) => {
    if (topTen.includes(value)) {
      setTopTen((prev) => prev.filter((v) => v !== value));
    } else if (topTen.length < 10) {
      setTopTen((prev) => [...prev, value]);
    }
  };

  const handleSelectTopFive = (value: string) => {
    if (topFive.includes(value)) {
      setTopFive((prev) => prev.filter((v) => v !== value));
    } else if (topFive.length < 5) {
      setTopFive((prev) => [...prev, value]);
    }
  };

  const moveUp = (index: number) => {
    if (index === 0) return;
    const newTopFive = [...topFive];
    [newTopFive[index - 1], newTopFive[index]] = [newTopFive[index], newTopFive[index - 1]];
    setTopFive(newTopFive);
  };

  const moveDown = (index: number) => {
    if (index === topFive.length - 1) return;
    const newTopFive = [...topFive];
    [newTopFive[index], newTopFive[index + 1]] = [newTopFive[index + 1], newTopFive[index]];
    setTopFive(newTopFive);
  };

  const saveValues = async () => {
    setIsSaving(true);

    try {
      const valuesToSave = topFive.map((value, index) => ({
        value_name: value,
        rank: index + 1,
        notes: notes[value] || undefined,
      }));

      await saveUserValues(valuesToSave);

      // Log activity for streak tracking
      await logActivity('self-compassion', 'values-sort');

      setHasSavedValues(true);
    } catch (error) {
      console.error('Failed to save values:', error);
    } finally {
      setIsSaving(false);
    }
  };

  const startOver = () => {
    setPhase("sort");
    setUnsortedValues(VALUES_LIST);
    setSortedValues({
      veryImportant: [],
      somewhatImportant: [],
      notImportant: [],
    });
    setTopTen([]);
    setTopFive([]);
    setNotes({});
    setReflection("");
    setHasSavedValues(false);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-stone-50 flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-emerald-600" />
        <span className="ml-2 text-stone-600">Loading...</span>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-stone-50">
      <div className="max-w-4xl mx-auto p-6">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-4">
            <Link href="/dashboard/skills/self-compassion">
              <Button variant="ghost" size="icon" className="bg-transparent">
                <ArrowLeft className="h-5 w-5" />
              </Button>
            </Link>
            <div>
              <h1 className="text-2xl font-semibold text-stone-900">Values Sort</h1>
              <p className="text-stone-600 text-sm">Identify your top 5 core values</p>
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
                <p>Values give your life direction and meaning. Identifying your core values helps you make decisions aligned with what matters most to you.</p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        </div>

        {/* Progress */}
        <div className="flex items-center gap-2 mb-6">
          {["sort", "narrow", "rank", "results"].map((p, index) => (
            <div
              key={p}
              className={`h-2 flex-1 rounded-full transition-colors ${
                index <= ["sort", "narrow", "rank", "results"].indexOf(phase)
                  ? "bg-emerald-500"
                  : "bg-gray-200"
              }`}
            />
          ))}
        </div>

        {phase === "sort" && (
          <Card className="border-stone-200">
            <CardHeader>
              <CardTitle className="text-stone-900">Phase 1: Sort Values</CardTitle>
              <CardDescription>
                Click on each value to sort it into one of three categories.
                Progress: {VALUES_LIST.length - unsortedValues.length} / {VALUES_LIST.length}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {unsortedValues.length > 0 && (
                <div>
                  <h3 className="text-sm font-medium text-stone-700 mb-3">Values to sort:</h3>
                  <div className="flex flex-wrap gap-2">
                    {unsortedValues.slice(0, 12).map((value) => (
                      <div key={value} className="relative group">
                        <Badge
                          variant="outline"
                          className="cursor-pointer hover:bg-stone-100 px-3 py-1.5"
                        >
                          {value}
                        </Badge>
                        <div className="absolute top-full left-0 mt-1 hidden group-hover:flex gap-1 z-10">
                          <Button
                            size="sm"
                            variant="default"
                            className="text-xs bg-emerald-600 hover:bg-emerald-700 h-7"
                            onClick={() => handleSort(value, "veryImportant")}
                          >
                            Very
                          </Button>
                          <Button
                            size="sm"
                            variant="secondary"
                            className="text-xs h-7"
                            onClick={() => handleSort(value, "somewhatImportant")}
                          >
                            Somewhat
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            className="text-xs bg-transparent h-7"
                            onClick={() => handleSort(value, "notImportant")}
                          >
                            Not
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                  {unsortedValues.length > 12 && (
                    <p className="text-sm text-stone-500 mt-2">
                      +{unsortedValues.length - 12} more values
                    </p>
                  )}
                </div>
              )}

              <div className="grid md:grid-cols-3 gap-4">
                <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-4">
                  <h3 className="font-medium text-emerald-800 mb-2">
                    Very Important ({sortedValues.veryImportant.length})
                  </h3>
                  <div className="flex flex-wrap gap-1">
                    {sortedValues.veryImportant.map((value) => (
                      <Badge
                        key={value}
                        className="bg-emerald-600 cursor-pointer"
                        onClick={() => handleUnsort(value, "veryImportant")}
                      >
                        {value}
                      </Badge>
                    ))}
                  </div>
                </div>
                <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
                  <h3 className="font-medium text-amber-800 mb-2">
                    Somewhat Important ({sortedValues.somewhatImportant.length})
                  </h3>
                  <div className="flex flex-wrap gap-1">
                    {sortedValues.somewhatImportant.map((value) => (
                      <Badge
                        key={value}
                        variant="secondary"
                        className="cursor-pointer"
                        onClick={() => handleUnsort(value, "somewhatImportant")}
                      >
                        {value}
                      </Badge>
                    ))}
                  </div>
                </div>
                <div className="bg-stone-100 border border-stone-200 rounded-lg p-4">
                  <h3 className="font-medium text-stone-600 mb-2">
                    Not Important ({sortedValues.notImportant.length})
                  </h3>
                  <div className="flex flex-wrap gap-1">
                    {sortedValues.notImportant.map((value) => (
                      <Badge
                        key={value}
                        variant="outline"
                        className="cursor-pointer bg-transparent"
                        onClick={() => handleUnsort(value, "notImportant")}
                      >
                        {value}
                      </Badge>
                    ))}
                  </div>
                </div>
              </div>

              <Button
                onClick={() => setPhase("narrow")}
                disabled={unsortedValues.length > 0}
                className="w-full bg-emerald-600 hover:bg-emerald-700"
              >
                Continue to Phase 2
              </Button>
            </CardContent>
          </Card>
        )}

        {phase === "narrow" && (
          <Card className="border-stone-200">
            <CardHeader>
              <CardTitle className="text-stone-900">Phase 2: Select Top 10</CardTitle>
              <CardDescription>
                From your Very Important values, select the 10 that matter most.
                Selected: {topTen.length} / 10
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex flex-wrap gap-2">
                {sortedValues.veryImportant.map((value) => (
                  <Badge
                    key={value}
                    className={`cursor-pointer px-3 py-1.5 ${
                      topTen.includes(value)
                        ? "bg-emerald-600"
                        : "bg-stone-200 text-stone-700 hover:bg-stone-300"
                    }`}
                    onClick={() => handleSelectTopTen(value)}
                  >
                    {topTen.includes(value) && <Check className="h-3 w-3 mr-1" />}
                    {value}
                  </Badge>
                ))}
              </div>

              <div className="flex gap-3">
                <Button
                  variant="outline"
                  onClick={() => setPhase("sort")}
                  className="bg-transparent"
                >
                  Back
                </Button>
                <Button
                  onClick={() => setPhase("rank")}
                  disabled={topTen.length !== 10}
                  className="flex-1 bg-emerald-600 hover:bg-emerald-700"
                >
                  Continue to Final Ranking
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {phase === "rank" && (
          <Card className="border-stone-200">
            <CardHeader>
              <CardTitle className="text-stone-900">Phase 3: Rank Your Top 5</CardTitle>
              <CardDescription>
                Select your top 5 values from your top 10, then arrange them in order of importance.
                Selected: {topFive.length} / 5
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex flex-wrap gap-2">
                {topTen.map((value) => (
                  <Badge
                    key={value}
                    className={`cursor-pointer px-3 py-1.5 ${
                      topFive.includes(value)
                        ? "bg-emerald-600"
                        : "bg-stone-200 text-stone-700 hover:bg-stone-300"
                    }`}
                    onClick={() => handleSelectTopFive(value)}
                  >
                    {topFive.includes(value) && <Check className="h-3 w-3 mr-1" />}
                    {value}
                  </Badge>
                ))}
              </div>

              {topFive.length > 0 && (
                <div className="space-y-2">
                  <h3 className="text-sm font-medium text-stone-700">Your ranking (drag to reorder):</h3>
                  {topFive.map((value, index) => (
                    <div
                      key={value}
                      className="flex items-center gap-3 bg-emerald-50 border border-emerald-200 rounded-lg p-3"
                    >
                      <div className="flex items-center gap-2">
                        <GripVertical className="h-4 w-4 text-stone-400" />
                        <span className="w-6 h-6 bg-emerald-600 text-white rounded-full flex items-center justify-center text-sm font-bold">
                          {index + 1}
                        </span>
                      </div>
                      <span className="flex-1 font-medium text-stone-900">{value}</span>
                      <div className="flex gap-1">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => moveUp(index)}
                          disabled={index === 0}
                          className="bg-transparent h-8 w-8 p-0"
                        >
                          &uarr;
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => moveDown(index)}
                          disabled={index === topFive.length - 1}
                          className="bg-transparent h-8 w-8 p-0"
                        >
                          &darr;
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              <div className="flex gap-3">
                <Button
                  variant="outline"
                  onClick={() => setPhase("narrow")}
                  className="bg-transparent"
                >
                  Back
                </Button>
                <Button
                  onClick={() => setPhase("results")}
                  disabled={topFive.length !== 5}
                  className="flex-1 bg-emerald-600 hover:bg-emerald-700"
                >
                  View Results
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {phase === "results" && (
          <Card className="border-stone-200">
            <CardHeader className="text-center">
              <CardTitle className="text-stone-900">Your Top 5 Core Values</CardTitle>
              <CardDescription>
                These values represent what matters most to you in life.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-3">
                {topFive.map((value, index) => (
                  <div
                    key={value}
                    className="bg-gradient-to-r from-emerald-50 to-emerald-100 border border-emerald-200 rounded-lg p-4"
                  >
                    <div className="flex items-center gap-3 mb-2">
                      <span className="w-8 h-8 bg-emerald-600 text-white rounded-full flex items-center justify-center font-bold">
                        {index + 1}
                      </span>
                      <span className="text-lg font-semibold text-stone-900">{value}</span>
                    </div>
                    <Textarea
                      placeholder="Add notes about why this value matters to you..."
                      value={notes[value] || ""}
                      onChange={(e) => setNotes({ ...notes, [value]: e.target.value })}
                      rows={2}
                      className="mt-2"
                    />
                  </div>
                ))}
              </div>

              <div>
                <label className="block text-sm font-medium text-stone-700 mb-2">
                  Reflection: How do these values guide your decisions?
                </label>
                <Textarea
                  value={reflection}
                  onChange={(e) => setReflection(e.target.value)}
                  placeholder="Reflect on how these values show up in your daily life..."
                  rows={4}
                />
              </div>

              <div className="flex gap-3">
                <Button
                  variant="outline"
                  onClick={() => setPhase("rank")}
                  className="bg-transparent"
                >
                  Back
                </Button>
                <Button
                  onClick={saveValues}
                  disabled={isSaving}
                  className="flex-1 bg-emerald-600 hover:bg-emerald-700"
                >
                  {isSaving ? (
                    <>
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      Saving...
                    </>
                  ) : hasSavedValues ? (
                    "Update Values"
                  ) : (
                    "Save Values"
                  )}
                </Button>
              </div>

              {hasSavedValues && (
                <Button
                  variant="outline"
                  onClick={startOver}
                  className="w-full bg-transparent mt-2"
                >
                  Start Over with New Values
                </Button>
              )}
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
