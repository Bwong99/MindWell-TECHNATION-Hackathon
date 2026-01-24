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
import {
  ArrowLeft,
  Zap,
  Thermometer,
  Activity,
  Timer,
  Dumbbell,
  Info,
  CheckCircle2,
} from "lucide-react";
import { createExerciseSession, logActivity } from "@/hooks/use-entries";

const tippSkills = [
  {
    id: "temperature",
    letter: "T",
    name: "Temperature",
    icon: Thermometer,
    color: "sky",
    shortDescription: "Change your body temperature to quickly calm down",
    fullDescription:
      "Cold temperature activates the dive reflex, which slows your heart rate and calms you down quickly.",
    techniques: [
      "Hold ice cubes in your hands or on your wrists",
      "Splash cold water on your face",
      "Take a cold shower",
      "Hold a cold drink against your cheeks or forehead",
      "Step outside in cold weather",
    ],
    safetyNote:
      "Avoid extreme cold if you have heart conditions. Do not use ice directly on skin for extended periods.",
  },
  {
    id: "intense-exercise",
    letter: "I",
    name: "Intense Exercise",
    icon: Dumbbell,
    color: "rose",
    shortDescription: "Use physical activity to process intense emotions",
    fullDescription:
      "Intense exercise helps your body metabolize the stress hormones and chemicals released during intense emotions.",
    techniques: [
      "Do jumping jacks for 5 minutes",
      "Run up and down stairs",
      "Do burpees or high knees",
      "Go for a fast-paced walk or run",
      "Dance vigorously to music",
    ],
    safetyNote:
      "Match intensity to your fitness level. Stop if you feel pain or dizziness.",
  },
  {
    id: "paced-breathing",
    letter: "P",
    name: "Paced Breathing",
    icon: Timer,
    color: "emerald",
    shortDescription: "Slow your breathing to activate your calm response",
    fullDescription:
      "Slowing your exhale activates the parasympathetic nervous system, helping you feel calmer.",
    techniques: [
      "Breathe in for 4 counts, out for 6-8 counts",
      "Make your exhale longer than your inhale",
      "Practice belly breathing",
      "Use the 4-7-8 technique",
      "Count your breaths to stay focused",
    ],
    safetyNote: "If you feel lightheaded, return to normal breathing and try a gentler pace.",
  },
  {
    id: "paired-muscle",
    letter: "P",
    name: "Paired Muscle Relaxation",
    icon: Activity,
    color: "amber",
    shortDescription: "Combine breathing with muscle tension and release",
    fullDescription:
      "Pairing muscle relaxation with breathing creates a powerful combination for reducing physical tension.",
    techniques: [
      "Tense a muscle group while breathing in",
      "Release the tension while breathing out",
      "Work through major muscle groups",
      "Notice the contrast between tension and relaxation",
      "End with a full body scan",
    ],
    safetyNote: "Do not tense muscles to the point of pain. Skip any areas with injuries.",
  },
];

export default function TIPPSkillsPage() {
  const [selectedSkill, setSelectedSkill] = useState(tippSkills[0]);
  const [completedSkills, setCompletedSkills] = useState<string[]>([]);
  const [isSaving, setIsSaving] = useState(false);

  const handleSkillSelect = (skillId: string) => {
    const skill = tippSkills.find((s) => s.id === skillId);
    if (skill) {
      setSelectedSkill(skill);
    }
  };

  const handleMarkComplete = async () => {
    if (completedSkills.includes(selectedSkill.id)) return;
    
    setIsSaving(true);
    try {
      await createExerciseSession({
        exercise_type: `tipp-${selectedSkill.id}`,
        notes: `Practiced TIPP skill: ${selectedSkill.name}`,
        metadata: { skill: selectedSkill.id, skillName: selectedSkill.name },
      });

      // Only log activity once per session (when all skills completed or first skill)
      if (completedSkills.length === 0) {
        await logActivity("emotional-regulation", "tipp-skills");
      }

      setCompletedSkills((prev) => [...prev, selectedSkill.id]);
    } catch (error) {
      console.error("Failed to save TIPP skill practice:", error);
    } finally {
      setIsSaving(false);
    }
  };

  const getColorClasses = (color: string) => {
    const colors: Record<string, { bg: string; text: string; light: string; border: string }> = {
      sky: {
        bg: "bg-sky-500",
        text: "text-sky-600",
        light: "bg-sky-50",
        border: "border-sky-500",
      },
      rose: {
        bg: "bg-rose-500",
        text: "text-rose-600",
        light: "bg-rose-50",
        border: "border-rose-500",
      },
      emerald: {
        bg: "bg-emerald-500",
        text: "text-emerald-600",
        light: "bg-emerald-50",
        border: "border-emerald-500",
      },
      amber: {
        bg: "bg-amber-500",
        text: "text-amber-600",
        light: "bg-amber-50",
        border: "border-amber-500",
      },
    };
    return colors[color] || colors.sky;
  };

  const colorClasses = getColorClasses(selectedSkill.color);
  const IconComponent = selectedSkill.icon;

  return (
    <div className="min-h-screen bg-gradient-to-b from-orange-50 to-white">
      <div className="container max-w-4xl py-8">
        <div className="mb-8">
          <Link href="/skills/emotional-regulation">
            <Button variant="ghost" size="sm" className="gap-2 bg-transparent">
              <ArrowLeft className="h-4 w-4" />
              Back to Emotional Regulation
            </Button>
          </Link>
        </div>

        <div className="mb-8 text-center">
          <div className="mb-4 inline-flex items-center justify-center rounded-full bg-orange-100 p-3">
            <Zap className="h-8 w-8 text-orange-600" />
          </div>
          <h1 className="mb-2 text-3xl font-bold text-gray-900">TIPP Skills</h1>
          <p className="text-gray-600">
            Crisis survival skills for intense emotions
          </p>
        </div>

        <Tabs defaultValue="practice" className="space-y-6">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="practice">Practice</TabsTrigger>
            <TabsTrigger value="learn">Learn More</TabsTrigger>
          </TabsList>

          <TabsContent value="practice" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Choose a TIPP Skill</CardTitle>
                <CardDescription>
                  Select a skill based on what you have available and what feels right
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  {tippSkills.map((skill) => {
                    const skillColors = getColorClasses(skill.color);
                    const SkillIcon = skill.icon;
                    const isSelected = selectedSkill.id === skill.id;
                    const isCompleted = completedSkills.includes(skill.id);

                    return (
                      <button
                        key={skill.id}
                        type="button"
                        onClick={() => handleSkillSelect(skill.id)}
                        className={`relative rounded-lg border-2 p-4 text-left transition-all ${
                          isSelected
                            ? `${skillColors.border} ${skillColors.light}`
                            : "border-gray-200 hover:border-gray-300"
                        }`}
                      >
                        {isCompleted && (
                          <div className="absolute -right-2 -top-2">
                            <CheckCircle2 className="h-6 w-6 text-emerald-500" />
                          </div>
                        )}
                        <div
                          className={`mb-2 inline-flex items-center justify-center rounded-full p-2 ${skillColors.light}`}
                        >
                          <SkillIcon className={`h-5 w-5 ${skillColors.text}`} />
                        </div>
                        <div className="flex items-baseline gap-2">
                          <span className={`text-2xl font-bold ${skillColors.text}`}>
                            {skill.letter}
                          </span>
                          <span className="font-medium text-gray-900">{skill.name}</span>
                        </div>
                        <p className="mt-1 text-xs text-gray-600">{skill.shortDescription}</p>
                      </button>
                    );
                  })}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <div
                  className={`mb-2 inline-flex items-center justify-center rounded-full p-3 ${colorClasses.light}`}
                >
                  <IconComponent className={`h-8 w-8 ${colorClasses.text}`} />
                </div>
                <CardTitle className="flex items-baseline gap-3">
                  <span className={`text-3xl ${colorClasses.text}`}>{selectedSkill.letter}</span>
                  <span>- {selectedSkill.name}</span>
                </CardTitle>
                <CardDescription className="text-base">
                  {selectedSkill.fullDescription}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div>
                  <h4 className="mb-3 font-semibold text-gray-900">Techniques to try:</h4>
                  <ul className="space-y-2">
                    {selectedSkill.techniques.map((technique, index) => (
                      <li
                        key={`technique-${index}`}
                        className="flex items-start gap-3 rounded-lg bg-gray-50 p-3"
                      >
                        <span
                          className={`flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full text-sm font-medium text-white ${colorClasses.bg}`}
                        >
                          {index + 1}
                        </span>
                        <span className="text-gray-700">{technique}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-lg border border-amber-200 bg-amber-50 p-4">
                  <h4 className="mb-1 font-semibold text-amber-800">Safety Note</h4>
                  <p className="text-sm text-amber-700">{selectedSkill.safetyNote}</p>
                </div>

                <div className="flex justify-center">
                  <Button
                    onClick={handleMarkComplete}
                    disabled={completedSkills.includes(selectedSkill.id) || isSaving}
                    className={`gap-2 ${colorClasses.bg} hover:opacity-90 text-white`}
                  >
                    {completedSkills.includes(selectedSkill.id) ? (
                      <>
                        <CheckCircle2 className="h-5 w-5" />
                        Completed
                      </>
                    ) : isSaving ? (
                      "Saving..."
                    ) : (
                      "Mark as Practiced"
                    )}
                  </Button>
                </div>
              </CardContent>
            </Card>

            {completedSkills.length === tippSkills.length && (
              <Card className="border-emerald-200 bg-emerald-50">
                <CardContent className="pt-6">
                  <div className="flex items-center gap-4">
                    <div className="rounded-full bg-emerald-100 p-3">
                      <CheckCircle2 className="h-8 w-8 text-emerald-600" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-emerald-900">
                        All TIPP Skills Practiced!
                      </h3>
                      <p className="text-emerald-700">
                        You have practiced all four TIPP skills. Remember, you can use any of
                        these during moments of intense emotion.
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="learn" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Info className="h-5 w-5 text-orange-600" />
                  About TIPP Skills
                </CardTitle>
              </CardHeader>
              <CardContent className="prose max-w-none">
                <p className="text-gray-600">
                  TIPP is an acronym from Dialectical Behavior Therapy (DBT) that stands for
                  Temperature, Intense exercise, Paced breathing, and Paired muscle relaxation.
                  These are crisis survival skills designed to quickly reduce the intensity of
                  overwhelming emotions.
                </p>
                <h4 className="mt-4 font-semibold text-gray-900">When to use TIPP:</h4>
                <ul className="mt-2 space-y-2 text-gray-600">
                  <li>During intense anxiety or panic</li>
                  <li>When feeling overwhelmed by strong emotions</li>
                  <li>To prevent impulsive actions</li>
                  <li>When other coping skills are not working</li>
                </ul>
                <h4 className="mt-4 font-semibold text-gray-900">Why TIPP works:</h4>
                <ul className="mt-2 space-y-2 text-gray-600">
                  <li>These skills directly impact your nervous system</li>
                  <li>They work quickly - often within minutes</li>
                  <li>They can be done almost anywhere</li>
                  <li>They help you gain control when emotions feel out of control</li>
                </ul>
                <h4 className="mt-4 font-semibold text-gray-900">Important note:</h4>
                <p className="text-gray-600">
                  TIPP skills are crisis skills, not long-term solutions. After using TIPP to
                  reduce immediate distress, follow up with other coping strategies or seek support.
                </p>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
