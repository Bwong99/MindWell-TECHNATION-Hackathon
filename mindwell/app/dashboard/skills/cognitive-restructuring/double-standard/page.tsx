"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { ArrowLeft, User, Heart, Lightbulb, Loader2, Clock, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import {
  createCognitiveEntry,
  getCognitiveEntries,
  deleteCognitiveEntry,
  logActivity,
} from "@/hooks/use-entries";

interface SavedEntry {
  id: string;
  original_thought: string;
  friend_advice: string | null;
  balanced_thought: string | null;
  created_at: string;
}

export default function DoubleStandardPage() {
  const [situation, setSituation] = useState("");
  const [friendAdvice, setFriendAdvice] = useState("");
  const [selfApplication, setSelfApplication] = useState("");
  const [reflection, setReflection] = useState("");
  const [savedEntries, setSavedEntries] = useState<SavedEntry[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  // Fetch saved entries on mount
  useEffect(() => {
    async function fetchEntries() {
      try {
        const data = await getCognitiveEntries('double-standard');
        setSavedEntries(data as SavedEntry[]);
      } catch (error) {
        console.error('Failed to fetch entries:', error);
      } finally {
        setIsLoading(false);
      }
    }
    fetchEntries();
  }, []);

  const saveEntry = async () => {
    if (!situation.trim()) return;
    
    setIsSaving(true);
    const tempId = `temp-${Date.now()}`;
    const tempEntry: SavedEntry = {
      id: tempId,
      original_thought: situation,
      friend_advice: friendAdvice,
      balanced_thought: selfApplication,
      created_at: new Date().toISOString(),
    };
    
    // Optimistic update
    setSavedEntries(prev => [tempEntry, ...prev]);
    
    try {
      const result = await createCognitiveEntry({
        entry_type: 'double-standard',
        original_thought: situation,
        friend_advice: friendAdvice || undefined,
        balanced_thought: selfApplication || undefined,
        // Store reflection in evidence_for as a workaround
        evidence_for: reflection ? [reflection] : undefined,
      });
      
      // Replace temp with actual
      setSavedEntries(prev => prev.map(e => e.id === tempId ? result as SavedEntry : e));
      
      // Log activity for streak
      await logActivity('cognitive-restructuring', 'double-standard');
      
      // Reset form
      setSituation("");
      setFriendAdvice("");
      setSelfApplication("");
      setReflection("");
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

          <Button 
            onClick={saveEntry} 
            disabled={!situation.trim() || isSaving}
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
                <CardDescription>Your double standard exercises</CardDescription>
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
                        {entry.friend_advice && (
                          <div className="text-xs text-rose-600 mb-1">
                            <Heart className="h-3 w-3 inline mr-1" />
                            Friend advice: &ldquo;{entry.friend_advice.slice(0, 100)}...&rdquo;
                          </div>
                        )}
                        {entry.balanced_thought && (
                          <div className="text-xs text-emerald-600">
                            <Lightbulb className="h-3 w-3 inline mr-1" />
                            Self-application: &ldquo;{entry.balanced_thought.slice(0, 100)}...&rdquo;
                          </div>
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
