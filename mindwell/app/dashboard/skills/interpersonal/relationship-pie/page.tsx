"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Loader2, Trash2, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Slider } from "@/components/ui/slider";
import { Textarea } from "@/components/ui/textarea";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from "recharts";
import {
  createRelationshipPie,
  getRelationshipPies,
  deleteRelationshipPie,
  logActivity,
} from "@/hooks/use-entries";

interface RelationshipPieEntry {
  id: string;
  title: string;
  current_priorities: Record<string, number>;
  desired_priorities: Record<string, number>;
  reflection: string | null;
  created_at: string;
}

const CATEGORIES = [
  { key: "work", label: "Work/Career", color: "#3b82f6" },
  { key: "family", label: "Family", color: "#ef4444" },
  { key: "friends", label: "Friends", color: "#f59e0b" },
  { key: "romantic", label: "Romantic Relationship", color: "#ec4899" },
  { key: "selfCare", label: "Self-Care", color: "#10b981" },
  { key: "hobbies", label: "Hobbies", color: "#8b5cf6" },
  { key: "health", label: "Health/Fitness", color: "#06b6d4" },
  { key: "spirituality", label: "Spirituality", color: "#f97316" },
];

export default function RelationshipPiePage() {
  const [currentValues, setCurrentValues] = useState<Record<string, number>>(
    Object.fromEntries(CATEGORIES.map((c) => [c.key, 12.5]))
  );
  const [desiredValues, setDesiredValues] = useState<Record<string, number>>(
    Object.fromEntries(CATEGORIES.map((c) => [c.key, 12.5]))
  );
  const [reflection, setReflection] = useState("");
  const [savedEntries, setSavedEntries] = useState<RelationshipPieEntry[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  // Fetch entries on mount
  useEffect(() => {
    async function fetchEntries() {
      try {
        const data = await getRelationshipPies();
        setSavedEntries(data);
      } catch (error) {
        console.error('Failed to fetch relationship pies:', error);
      } finally {
        setIsLoading(false);
      }
    }
    fetchEntries();
  }, []);

  const normalizeValues = (
    values: Record<string, number>,
    changedKey: string,
    newValue: number
  ): Record<string, number> => {
    const oldValue = values[changedKey];
    const diff = newValue - oldValue;
    const otherKeys = Object.keys(values).filter((k) => k !== changedKey);
    const otherTotal = otherKeys.reduce((sum, k) => sum + values[k], 0);

    if (otherTotal === 0) return { ...values, [changedKey]: newValue };

    const newValues = { ...values, [changedKey]: newValue };
    for (const key of otherKeys) {
      const proportion = values[key] / otherTotal;
      newValues[key] = Math.max(0, values[key] - diff * proportion);
    }

    return newValues;
  };

  const updateCurrent = (key: string, value: number) => {
    setCurrentValues(normalizeValues(currentValues, key, value));
  };

  const updateDesired = (key: string, value: number) => {
    setDesiredValues(normalizeValues(desiredValues, key, value));
  };

  const getChartData = (values: Record<string, number>) =>
    CATEGORIES.map((cat) => ({
      name: cat.label,
      value: Math.round(values[cat.key]),
      color: cat.color,
    })).filter((d) => d.value > 0);

  const getGaps = () => {
    return CATEGORIES.map((cat) => ({
      ...cat,
      current: Math.round(currentValues[cat.key]),
      desired: Math.round(desiredValues[cat.key]),
      gap: Math.round(desiredValues[cat.key] - currentValues[cat.key]),
    })).sort((a, b) => Math.abs(b.gap) - Math.abs(a.gap));
  };

  const saveEntry = async () => {
    setIsSaving(true);
    const tempId = `temp-${Date.now()}`;
    const tempEntry: RelationshipPieEntry = {
      id: tempId,
      title: new Date().toLocaleDateString(),
      current_priorities: currentValues,
      desired_priorities: desiredValues,
      reflection: reflection || null,
      created_at: new Date().toISOString(),
    };

    // Optimistic update
    setSavedEntries(prev => [tempEntry, ...prev]);

    try {
      const result = await createRelationshipPie({
        title: new Date().toLocaleDateString(),
        current_priorities: currentValues,
        desired_priorities: desiredValues,
        reflection: reflection || undefined,
      });

      // Replace temp with real entry
      setSavedEntries(prev => prev.map(e => e.id === tempId ? result : e));

      // Log activity for streak tracking
      await logActivity('interpersonal', 'relationship-pie');

      // Reset form
      setReflection("");
      setCurrentValues(Object.fromEntries(CATEGORIES.map((c) => [c.key, 12.5])));
      setDesiredValues(Object.fromEntries(CATEGORIES.map((c) => [c.key, 12.5])));
    } catch (error) {
      console.error('Failed to save entry:', error);
      // Rollback
      setSavedEntries(prev => prev.filter(e => e.id !== tempId));
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    const previousEntries = [...savedEntries];
    
    // Optimistic update
    setSavedEntries(savedEntries.filter(e => e.id !== id));

    try {
      await deleteRelationshipPie(id);
    } catch (error) {
      console.error('Failed to delete entry:', error);
      // Rollback
      setSavedEntries(previousEntries);
    }
  };

  return (
    <div className="min-h-screen bg-stone-50">
      <div className="max-w-5xl mx-auto p-6">
        <div className="flex items-center gap-4 mb-6">
          <Link href="/dashboard/skills/interpersonal">
            <Button variant="ghost" size="icon" className="bg-transparent">
              <ArrowLeft className="h-5 w-5" />
            </Button>
          </Link>
          <div>
            <h1 className="text-2xl font-semibold text-stone-900">Relationship Pie Chart</h1>
            <p className="text-stone-600 text-sm">Visualize current vs desired life priorities</p>
          </div>
        </div>

        <Card className="border-stone-200 mb-6">
          <CardHeader>
            <CardDescription>
              How do you spend your time and energy? How would you like to? Adjust the sliders to reflect your current and desired priorities.
            </CardDescription>
          </CardHeader>
        </Card>

        <div className="grid lg:grid-cols-2 gap-6 mb-6">
          <Card className="border-stone-200">
            <CardHeader>
              <CardTitle className="text-stone-900">Current Priorities</CardTitle>
              <CardDescription>How you currently spend your time</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-64 mb-6">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={getChartData(currentValues)}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      outerRadius={80}
                      label={({ value }) => `${value}%`}
                      isAnimationActive={false}
                    >
                      {getChartData(currentValues).map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="space-y-4">
                {CATEGORIES.map((cat) => (
                  <div key={cat.key}>
                    <div className="flex justify-between text-sm mb-1">
                      <span className="text-stone-700">{cat.label}</span>
                      <span className="text-stone-500">{Math.round(currentValues[cat.key])}%</span>
                    </div>
                    <Slider
                      value={[currentValues[cat.key]]}
                      onValueChange={(v) => updateCurrent(cat.key, v[0])}
                      min={0}
                      max={50}
                      step={1}
                      className="w-full"
                    />
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card className="border-stone-200">
            <CardHeader>
              <CardTitle className="text-stone-900">Desired Priorities</CardTitle>
              <CardDescription>How you want to spend your time</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-64 mb-6">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={getChartData(desiredValues)}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      outerRadius={80}
                      label={({ value }) => `${value}%`}
                      isAnimationActive={false}
                    >
                      {getChartData(desiredValues).map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="space-y-4">
                {CATEGORIES.map((cat) => (
                  <div key={cat.key}>
                    <div className="flex justify-between text-sm mb-1">
                      <span className="text-stone-700">{cat.label}</span>
                      <span className="text-stone-500">{Math.round(desiredValues[cat.key])}%</span>
                    </div>
                    <Slider
                      value={[desiredValues[cat.key]]}
                      onValueChange={(v) => updateDesired(cat.key, v[0])}
                      min={0}
                      max={50}
                      step={1}
                      className="w-full"
                    />
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        <Card className="border-stone-200 mb-6">
          <CardHeader>
            <CardTitle className="text-stone-900">Biggest Gaps</CardTitle>
            <CardDescription>Areas with the largest difference between current and desired</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {getGaps()
                .filter((g) => Math.abs(g.gap) > 0)
                .slice(0, 4)
                .map((gap) => (
                  <div key={gap.key} className="flex items-center gap-4 p-3 bg-stone-50 rounded-lg">
                    <div
                      className="w-4 h-4 rounded-full"
                      style={{ backgroundColor: gap.color }}
                    />
                    <div className="flex-1">
                      <p className="font-medium text-stone-900">{gap.label}</p>
                      <div className="flex items-center gap-2 text-sm text-stone-500">
                        <span>{gap.current}%</span>
                        <ArrowRight className="h-3 w-3" />
                        <span>{gap.desired}%</span>
                      </div>
                    </div>
                    <span
                      className={`font-medium ${
                        gap.gap > 0 ? "text-emerald-600" : "text-red-500"
                      }`}
                    >
                      {gap.gap > 0 ? "+" : ""}
                      {gap.gap}%
                    </span>
                  </div>
                ))}
            </div>
          </CardContent>
        </Card>

        <Card className="border-stone-200 mb-6">
          <CardHeader>
            <CardTitle className="text-stone-900">Reflection</CardTitle>
            <CardDescription>What&apos;s one small change you could make?</CardDescription>
          </CardHeader>
          <CardContent>
            <Textarea
              value={reflection}
              onChange={(e) => setReflection(e.target.value)}
              placeholder="Based on these insights, I could..."
              rows={3}
            />
          </CardContent>
        </Card>

        <Button 
          onClick={saveEntry} 
          disabled={isSaving}
          className="w-full bg-emerald-600 hover:bg-emerald-700 text-white"
        >
          {isSaving ? (
            <>
              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              Saving...
            </>
          ) : (
            "Save Entry"
          )}
        </Button>

        {/* History Section */}
        {isLoading ? (
          <Card className="border-stone-200">
            <CardContent className="flex items-center justify-center py-8">
              <Loader2 className="h-6 w-6 animate-spin text-emerald-600" />
              <span className="ml-2 text-stone-600">Loading history...</span>
            </CardContent>
          </Card>
        ) : savedEntries.length > 0 && (
          <Card className="border-stone-200">
            <CardHeader>
              <div className="flex items-center gap-2">
                <Clock className="h-5 w-5 text-stone-500" />
                <CardTitle className="text-stone-900">Past Entries</CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {savedEntries.map((entry) => (
                  <div
                    key={entry.id}
                    className="flex items-center justify-between p-3 bg-stone-50 rounded-lg border border-stone-200"
                  >
                    <div>
                      <p className="font-medium text-stone-900">{entry.title}</p>
                      <p className="text-sm text-stone-500">
                        {new Date(entry.created_at).toLocaleDateString()}
                      </p>
                      {entry.reflection && (
                        <p className="text-sm text-stone-600 mt-1 line-clamp-1">
                          {entry.reflection}
                        </p>
                      )}
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleDelete(entry.id)}
                      className="bg-transparent text-stone-400 hover:text-red-500"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
