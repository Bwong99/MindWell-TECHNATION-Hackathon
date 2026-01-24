"use client";

import { useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import {
  ArrowLeft,
  Brain,
  Search,
  CheckCircle2,
} from "lucide-react";
import { Input } from "@/components/ui/input";

const cognitiveDistortions = [
  {
    id: "all-or-nothing",
    name: "All-or-Nothing Thinking",
    description: "Seeing things in black and white, with no middle ground",
    example: "If I don't get an A, I'm a complete failure.",
    challenge: "Look for the gray areas. Most situations fall somewhere in between extremes.",
    category: "filtering",
  },
  {
    id: "overgeneralization",
    name: "Overgeneralization",
    description: "Drawing broad conclusions from a single event",
    example: "I got rejected once, so I'll always be rejected.",
    challenge: "One event doesn't define a pattern. Look for evidence of times things went differently.",
    category: "filtering",
  },
  {
    id: "mental-filter",
    name: "Mental Filter",
    description: "Focusing exclusively on negative details while ignoring positives",
    example: "My presentation went well, but I stumbled on one word, so it was terrible.",
    challenge: "Consciously note the positives. Make a list of what went well.",
    category: "filtering",
  },
  {
    id: "disqualifying",
    name: "Disqualifying the Positive",
    description: "Dismissing positive experiences as not counting",
    example: "They only complimented me to be nice, it doesn't mean anything.",
    challenge: "Accept compliments at face value. People usually mean what they say.",
    category: "filtering",
  },
  {
    id: "jumping-conclusions",
    name: "Jumping to Conclusions",
    description: "Making negative assumptions without evidence",
    example: "She didn't reply yet, so she must be angry with me.",
    challenge: "What evidence do you actually have? Consider alternative explanations.",
    category: "assumptions",
  },
  {
    id: "catastrophizing",
    name: "Catastrophizing",
    description: "Expecting the worst possible outcome",
    example: "If I make a mistake at work, I'll definitely get fired.",
    challenge: "What's the most likely outcome? What evidence supports the worst case?",
    category: "assumptions",
  },
  {
    id: "emotional-reasoning",
    name: "Emotional Reasoning",
    description: "Believing something is true because it feels true",
    example: "I feel like a failure, so I must be one.",
    challenge: "Feelings aren't facts. What would the evidence say?",
    category: "assumptions",
  },
  {
    id: "should-statements",
    name: "Should Statements",
    description: "Having rigid rules about how you or others must behave",
    example: "I should always be productive. I shouldn't feel sad.",
    challenge: "Replace 'should' with 'prefer' or 'would like'. Allow flexibility.",
    category: "rules",
  },
  {
    id: "labeling",
    name: "Labeling",
    description: "Assigning global labels to yourself or others based on specific behaviors",
    example: "I made a mistake, so I'm an idiot.",
    challenge: "Separate behavior from identity. One action doesn't define a person.",
    category: "rules",
  },
  {
    id: "personalization",
    name: "Personalization",
    description: "Taking excessive responsibility for external events",
    example: "My friend is in a bad mood - I must have done something wrong.",
    challenge: "Other people's moods are often unrelated to you. Consider other causes.",
    category: "blame",
  },
  {
    id: "blame",
    name: "Blame",
    description: "Holding others entirely responsible for your feelings",
    example: "It's all their fault I feel this way.",
    challenge: "While others influence us, we have some control over our responses.",
    category: "blame",
  },
  {
    id: "magnification",
    name: "Magnification/Minimization",
    description: "Exaggerating negatives or minimizing positives",
    example: "That small mistake ruined everything, but my accomplishments don't matter.",
    challenge: "Try to see things in proportion. Would a friend see it the same way?",
    category: "filtering",
  },
];

const categories = [
  { id: "all", label: "All" },
  { id: "filtering", label: "Filtering" },
  { id: "assumptions", label: "Assumptions" },
  { id: "rules", label: "Rules" },
  { id: "blame", label: "Blame" },
];

export default function CognitiveDistortionsPage() {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [expandedDistortion, setExpandedDistortion] = useState<string | null>(null);
  const [identifiedDistortions, setIdentifiedDistortions] = useState<string[]>([]);

  const filteredDistortions = cognitiveDistortions.filter((d) => {
    const matchesSearch =
      d.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      d.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === "all" || d.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const handleToggleIdentified = (id: string) => {
    setIdentifiedDistortions((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-emerald-50 to-white">
      <div className="container max-w-4xl py-8">
        <div className="mb-8">
          <Link href="/skills/cognitive-restructuring">
            <Button variant="ghost" size="sm" className="gap-2 bg-transparent">
              <ArrowLeft className="h-4 w-4" />
              Back to Cognitive Restructuring
            </Button>
          </Link>
        </div>

        <div className="mb-8 text-center">
          <div className="mb-4 inline-flex items-center justify-center rounded-full bg-emerald-100 p-3">
            <Brain className="h-8 w-8 text-emerald-600" />
          </div>
          <h1 className="mb-2 text-3xl font-bold text-gray-900">Cognitive Distortions</h1>
          <p className="text-gray-600">
            Learn to identify unhelpful thinking patterns
          </p>
        </div>

        <Tabs defaultValue="learn" className="space-y-6">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="learn">Learn</TabsTrigger>
            <TabsTrigger value="identify">Identify</TabsTrigger>
          </TabsList>

          <TabsContent value="learn" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Common Cognitive Distortions</CardTitle>
                <CardDescription>
                  These are automatic thinking patterns that can distort our perception
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex flex-col gap-4 sm:flex-row">
                  <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                    <Input
                      placeholder="Search distortions..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-9"
                    />
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {categories.map((cat) => (
                      <Button
                        key={cat.id}
                        variant={selectedCategory === cat.id ? "default" : "outline"}
                        size="sm"
                        onClick={() => setSelectedCategory(cat.id)}
                        className={selectedCategory === cat.id ? "bg-emerald-600 hover:bg-emerald-700" : "bg-transparent"}
                      >
                        {cat.label}
                      </Button>
                    ))}
                  </div>
                </div>

                <div className="space-y-3">
                  {filteredDistortions.map((distortion) => (
                    <div
                      key={distortion.id}
                      className="rounded-lg border border-gray-200 transition-all hover:border-emerald-200"
                    >
                      <button
                        type="button"
                        onClick={() =>
                          setExpandedDistortion(
                            expandedDistortion === distortion.id ? null : distortion.id
                          )
                        }
                        className="flex w-full items-center justify-between p-4 text-left"
                      >
                        <div>
                          <h3 className="font-semibold text-gray-900">{distortion.name}</h3>
                          <p className="text-sm text-gray-600">{distortion.description}</p>
                        </div>
                        <Badge variant="secondary">{distortion.category}</Badge>
                      </button>
                      {expandedDistortion === distortion.id && (
                        <div className="border-t border-gray-100 bg-gray-50 p-4">
                          <div className="mb-3">
                            <h4 className="text-sm font-medium text-gray-700">Example:</h4>
                            <p className="mt-1 text-sm italic text-gray-600">
                              &ldquo;{distortion.example}&rdquo;
                            </p>
                          </div>
                          <div>
                            <h4 className="text-sm font-medium text-gray-700">How to challenge:</h4>
                            <p className="mt-1 text-sm text-emerald-700">{distortion.challenge}</p>
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="identify" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Which Distortions Do You Notice?</CardTitle>
                <CardDescription>
                  Select the thinking patterns you tend to use. This awareness is the first step
                  to changing them.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid gap-3 sm:grid-cols-2">
                  {cognitiveDistortions.map((distortion) => {
                    const isIdentified = identifiedDistortions.includes(distortion.id);
                    return (
                      <button
                        key={distortion.id}
                        type="button"
                        onClick={() => handleToggleIdentified(distortion.id)}
                        className={`flex items-start gap-3 rounded-lg border-2 p-4 text-left transition-all ${
                          isIdentified
                            ? "border-emerald-500 bg-emerald-50"
                            : "border-gray-200 hover:border-emerald-200"
                        }`}
                      >
                        <div
                          className={`mt-0.5 flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full ${
                            isIdentified ? "bg-emerald-500 text-white" : "border-2 border-gray-300"
                          }`}
                        >
                          {isIdentified && <CheckCircle2 className="h-4 w-4" />}
                        </div>
                        <div>
                          <h3 className="font-medium text-gray-900">{distortion.name}</h3>
                          <p className="text-sm text-gray-600">{distortion.description}</p>
                        </div>
                      </button>
                    );
                  })}
                </div>

                {identifiedDistortions.length > 0 && (
                  <div className="mt-6 rounded-lg bg-emerald-50 p-4">
                    <h4 className="font-semibold text-emerald-900">
                      You identified {identifiedDistortions.length} pattern
                      {identifiedDistortions.length > 1 ? "s" : ""}
                    </h4>
                    <p className="mt-1 text-sm text-emerald-700">
                      Awareness is the first step. Try using the Thought Challenging exercise
                      to work with these patterns.
                    </p>
                    <Link href="/skills/cognitive-restructuring/thought-challenging">
                      <Button className="mt-3 bg-emerald-600 hover:bg-emerald-700">
                        Practice Thought Challenging
                      </Button>
                    </Link>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
