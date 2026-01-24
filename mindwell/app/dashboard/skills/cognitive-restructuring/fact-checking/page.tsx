"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { ArrowLeft, Plus, Trash2, Scale, Loader2, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Slider } from "@/components/ui/slider";
import { Input } from "@/components/ui/input";
import {
  createCognitiveEntry,
  getCognitiveEntries,
  deleteCognitiveEntry,
  logActivity,
} from "@/hooks/use-entries";

interface EvidenceItem {
  id: string;
  text: string;
}

interface SavedEntry {
  id: string;
  original_thought: string;
  evidence_for: string[] | null;
  evidence_against: string[] | null;
  balanced_thought: string | null;
  belief_before: number | null;
  belief_after: number | null;
  created_at: string;
}

export default function FactCheckingPage() {
  const [thought, setThought] = useState("");
  const [beliefBefore, setBeliefBefore] = useState(70);
  const [evidenceFor, setEvidenceFor] = useState<EvidenceItem[]>([]);
  const [evidenceAgainst, setEvidenceAgainst] = useState<EvidenceItem[]>([]);
  const [balancedThought, setBalancedThought] = useState("");
  const [beliefAfter, setBeliefAfter] = useState(50);
  const [newEvidenceFor, setNewEvidenceFor] = useState("");
  const [newEvidenceAgainst, setNewEvidenceAgainst] = useState("");
  const [savedEntries, setSavedEntries] = useState<SavedEntry[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  // Fetch saved entries on mount
  useEffect(() => {
    async function fetchEntries() {
      try {
        const data = await getCognitiveEntries('fact-checking');
        setSavedEntries(data as SavedEntry[]);
      } catch (error) {
        console.error('Failed to fetch entries:', error);
      } finally {
        setIsLoading(false);
      }
    }
    fetchEntries();
  }, []);

  const addEvidenceFor = () => {
    if (!newEvidenceFor.trim()) return;
    setEvidenceFor([...evidenceFor, { id: crypto.randomUUID(), text: newEvidenceFor }]);
    setNewEvidenceFor("");
  };

  const addEvidenceAgainst = () => {
    if (!newEvidenceAgainst.trim()) return;
    setEvidenceAgainst([...evidenceAgainst, { id: crypto.randomUUID(), text: newEvidenceAgainst }]);
    setNewEvidenceAgainst("");
  };

  const removeEvidenceFor = (id: string) => {
    setEvidenceFor(evidenceFor.filter((e) => e.id !== id));
  };

  const removeEvidenceAgainst = (id: string) => {
    setEvidenceAgainst(evidenceAgainst.filter((e) => e.id !== id));
  };

  const saveEntry = async () => {
    if (!thought.trim()) return;
    
    setIsSaving(true);
    const tempId = `temp-${Date.now()}`;
    const tempEntry: SavedEntry = {
      id: tempId,
      original_thought: thought,
      evidence_for: evidenceFor.map(e => e.text),
      evidence_against: evidenceAgainst.map(e => e.text),
      balanced_thought: balancedThought,
      belief_before: beliefBefore,
      belief_after: beliefAfter,
      created_at: new Date().toISOString(),
    };
    
    // Optimistic update
    setSavedEntries(prev => [tempEntry, ...prev]);
    
    try {
      const result = await createCognitiveEntry({
        entry_type: 'fact-checking',
        original_thought: thought,
        evidence_for: evidenceFor.map(e => e.text),
        evidence_against: evidenceAgainst.map(e => e.text),
        balanced_thought: balancedThought || undefined,
        belief_before: beliefBefore,
        belief_after: beliefAfter,
      });
      
      // Replace temp with actual
      setSavedEntries(prev => prev.map(e => e.id === tempId ? result as SavedEntry : e));
      
      // Log activity for streak
      await logActivity('cognitive-restructuring', 'fact-checking');
      
      // Reset form
      setThought("");
      setBeliefBefore(70);
      setEvidenceFor([]);
      setEvidenceAgainst([]);
      setBalancedThought("");
      setBeliefAfter(50);
    } catch (error) {
      console.error('Failed to save entry:', error);
      // Rollback
      setSavedEntries(prev => prev.filter(e => e.id !== tempId));
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteEntry = async (id: string) => {
    const entryToDelete = savedEntries.find(e => e.id === id);
    if (!entryToDelete) return;
    
    // Optimistic update
    setSavedEntries(prev => prev.filter(e => e.id !== id));
    
    try {
      await deleteCognitiveEntry(id);
    } catch (error) {
      console.error('Failed to delete entry:', error);
      // Rollback
      if (entryToDelete) {
        setSavedEntries(prev => [entryToDelete, ...prev]);
      }
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    });
  };

  return (
    <div className="min-h-screen bg-stone-50">
      <div className="max-w-3xl mx-auto p-6">
        <div className="flex items-center gap-4 mb-6">
          <Link href="/dashboard/skills/cognitive-restructuring">
            <Button variant="ghost" size="icon" className="bg-transparent">
              <ArrowLeft className="h-5 w-5" />
            </Button>
          </Link>
          <div>
            <h1 className="text-2xl font-semibold text-stone-900">Fact-Checking Thoughts</h1>
            <p className="text-stone-600 text-sm">Examine evidence for and against beliefs</p>
          </div>
        </div>

        <div className="space-y-6">
          <Card className="border-stone-200">
            <CardHeader>
              <CardTitle className="text-stone-900">The Thought</CardTitle>
              <CardDescription>What negative belief do you want to examine?</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <Textarea
                value={thought}
                onChange={(e) => setThought(e.target.value)}
                placeholder="e.g., 'I'm not good enough at my job'"
                rows={2}
              />
              <div>
                <label className="block text-sm font-medium text-stone-700 mb-2">
                  How much do you believe this? ({beliefBefore}%)
                </label>
                <Slider
                  value={[beliefBefore]}
                  onValueChange={(v) => setBeliefBefore(v[0])}
                  min={0}
                  max={100}
                  step={5}
                  className="w-full"
                />
                <div className="flex justify-between text-xs text-stone-500 mt-1">
                  <span>Not at all</span>
                  <span>Completely</span>
                </div>
              </div>
            </CardContent>
          </Card>

          <div className="grid md:grid-cols-2 gap-4">
            <Card className="border-stone-200 border-l-4 border-l-amber-500">
              <CardHeader>
                <CardTitle className="text-stone-900 text-lg">Evidence FOR</CardTitle>
                <CardDescription>Evidence supporting this thought</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                {evidenceFor.map((item) => (
                  <div key={item.id} className="flex items-start gap-2 bg-amber-50 p-3 rounded-lg">
                    <p className="flex-1 text-sm text-stone-700">{item.text}</p>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => removeEvidenceFor(item.id)}
                      className="bg-transparent h-8 w-8 text-stone-400 hover:text-red-500"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
                <div className="flex gap-2">
                  <Input
                    value={newEvidenceFor}
                    onChange={(e) => setNewEvidenceFor(e.target.value)}
                    placeholder="Add supporting evidence..."
                    onKeyDown={(e) => e.key === "Enter" && addEvidenceFor()}
                  />
                  <Button onClick={addEvidenceFor} size="icon" className="bg-amber-500 hover:bg-amber-600">
                    <Plus className="h-4 w-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>

            <Card className="border-stone-200 border-l-4 border-l-emerald-500">
              <CardHeader>
                <CardTitle className="text-stone-900 text-lg">Evidence AGAINST</CardTitle>
                <CardDescription>Evidence against this thought</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                {evidenceAgainst.map((item) => (
                  <div key={item.id} className="flex items-start gap-2 bg-emerald-50 p-3 rounded-lg">
                    <p className="flex-1 text-sm text-stone-700">{item.text}</p>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => removeEvidenceAgainst(item.id)}
                      className="bg-transparent h-8 w-8 text-stone-400 hover:text-red-500"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
                <div className="flex gap-2">
                  <Input
                    value={newEvidenceAgainst}
                    onChange={(e) => setNewEvidenceAgainst(e.target.value)}
                    placeholder="Add contrary evidence..."
                    onKeyDown={(e) => e.key === "Enter" && addEvidenceAgainst()}
                  />
                  <Button onClick={addEvidenceAgainst} size="icon" className="bg-emerald-500 hover:bg-emerald-600">
                    <Plus className="h-4 w-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>

          <Card className="border-stone-200">
            <CardHeader>
              <CardTitle className="text-stone-900">Balanced Thought</CardTitle>
              <CardDescription>Based on the evidence, what&apos;s a more balanced thought?</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <Textarea
                value={balancedThought}
                onChange={(e) => setBalancedThought(e.target.value)}
                placeholder="Write a more balanced, realistic perspective..."
                rows={3}
              />
            </CardContent>
          </Card>

          <Card className="border-stone-200">
            <CardHeader>
              <CardTitle className="text-stone-900">Re-evaluation</CardTitle>
              <CardDescription>How much do you believe the original thought now?</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <Slider
                value={[beliefAfter]}
                onValueChange={(v) => setBeliefAfter(v[0])}
                min={0}
                max={100}
                step={5}
                className="w-full"
              />
              <div className="flex justify-between text-xs text-stone-500">
                <span>Not at all (0%)</span>
                <span>Completely (100%)</span>
              </div>

              {beliefBefore > beliefAfter && (
                <div className="flex items-center gap-3 bg-emerald-50 border border-emerald-200 rounded-lg p-4">
                  <Scale className="h-8 w-8 text-emerald-600" />
                  <div>
                    <p className="font-medium text-emerald-800">Your belief decreased by {beliefBefore - beliefAfter}%</p>
                    <p className="text-sm text-emerald-600">From {beliefBefore}% to {beliefAfter}%</p>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          <Button 
            onClick={saveEntry} 
            disabled={!thought.trim() || isSaving}
            className="w-full bg-emerald-600 hover:bg-emerald-700 text-white"
          >
            {isSaving ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Saving...
              </>
            ) : (
              'Save Entry'
            )}
          </Button>

          {/* Previous Entries */}
          {!isLoading && savedEntries.length > 0 && (
            <Card className="border-stone-200">
              <CardHeader>
                <CardTitle className="text-stone-900">Previous Entries</CardTitle>
                <CardDescription>Your fact-checking history</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                {savedEntries.slice(0, 5).map((entry) => (
                  <div key={entry.id} className="border border-stone-200 rounded-lg p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 text-xs text-stone-500 mb-2">
                          <Clock className="h-3 w-3" />
                          {formatDate(entry.created_at)}
                        </div>
                        <p className="text-sm font-medium text-stone-800 mb-2">
                          &ldquo;{entry.original_thought}&rdquo;
                        </p>
                        {entry.belief_before !== null && entry.belief_after !== null && entry.belief_before > entry.belief_after && (
                          <div className="flex items-center gap-2 text-xs text-emerald-600">
                            <Scale className="h-3 w-3" />
                            Belief reduced: {entry.belief_before}% → {entry.belief_after}%
                          </div>
                        )}
                        {entry.balanced_thought && (
                          <p className="text-xs text-stone-600 mt-2 italic">
                            Balanced: &ldquo;{entry.balanced_thought}&rdquo;
                          </p>
                        )}
                      </div>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleDeleteEntry(entry.id)}
                        className="h-8 w-8 text-stone-400 hover:text-red-500 bg-transparent"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
