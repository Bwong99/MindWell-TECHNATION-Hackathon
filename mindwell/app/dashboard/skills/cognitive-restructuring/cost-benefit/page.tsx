"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { ArrowLeft, Plus, Trash2, Clock, Calendar, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import {
  createCognitiveEntry,
  getCognitiveEntries,
  deleteCognitiveEntry,
  logActivity,
} from "@/hooks/use-entries";

interface ListItem {
  id: string;
  text: string;
  importance: number;
}

interface SavedEntry {
  id: string;
  original_thought: string;
  pros: string[] | null;
  cons: string[] | null;
  decision: string | null;
  created_at: string;
}

export default function CostBenefitPage() {
  const [topic, setTopic] = useState("");
  const [shortTermPros, setShortTermPros] = useState<ListItem[]>([]);
  const [shortTermCons, setShortTermCons] = useState<ListItem[]>([]);
  const [longTermPros, setLongTermPros] = useState<ListItem[]>([]);
  const [longTermCons, setLongTermCons] = useState<ListItem[]>([]);
  const [conclusion, setConclusion] = useState("");

  const [newShortPro, setNewShortPro] = useState("");
  const [newShortCon, setNewShortCon] = useState("");
  const [newLongPro, setNewLongPro] = useState("");
  const [newLongCon, setNewLongCon] = useState("");
  
  const [savedEntries, setSavedEntries] = useState<SavedEntry[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  // Fetch saved entries on mount
  useEffect(() => {
    async function fetchEntries() {
      try {
        const data = await getCognitiveEntries('cost-benefit');
        setSavedEntries(data as SavedEntry[]);
      } catch (error) {
        console.error('Failed to fetch entries:', error);
      } finally {
        setIsLoading(false);
      }
    }
    fetchEntries();
  }, []);

  const addItem = (
    value: string,
    setter: (v: string) => void,
    list: ListItem[],
    listSetter: (l: ListItem[]) => void
  ) => {
    if (!value.trim()) return;
    listSetter([...list, { id: crypto.randomUUID(), text: value, importance: 3 }]);
    setter("");
  };

  const removeItem = (id: string, list: ListItem[], listSetter: (l: ListItem[]) => void) => {
    listSetter(list.filter((item) => item.id !== id));
  };

  const calculateTotal = (list: ListItem[]) => list.reduce((sum, item) => sum + item.importance, 0);

  const totalPros = calculateTotal(shortTermPros) + calculateTotal(longTermPros);
  const totalCons = calculateTotal(shortTermCons) + calculateTotal(longTermCons);

  const saveEntry = async () => {
    if (!topic.trim()) return;
    
    setIsSaving(true);
    
    // Combine all pros and cons
    const allPros = [
      ...shortTermPros.map(p => `[Short] ${p.text}`),
      ...longTermPros.map(p => `[Long] ${p.text}`),
    ];
    const allCons = [
      ...shortTermCons.map(c => `[Short] ${c.text}`),
      ...longTermCons.map(c => `[Long] ${c.text}`),
    ];
    
    const tempId = `temp-${Date.now()}`;
    const tempEntry: SavedEntry = {
      id: tempId,
      original_thought: topic,
      pros: allPros,
      cons: allCons,
      decision: conclusion,
      created_at: new Date().toISOString(),
    };
    
    // Optimistic update
    setSavedEntries(prev => [tempEntry, ...prev]);
    
    try {
      const result = await createCognitiveEntry({
        entry_type: 'cost-benefit',
        original_thought: topic,
        pros: allPros,
        cons: allCons,
        decision: conclusion || undefined,
      });
      
      // Replace temp with actual
      setSavedEntries(prev => prev.map(e => e.id === tempId ? result as SavedEntry : e));
      
      // Log activity for streak
      await logActivity('cognitive-restructuring', 'cost-benefit');
      
      // Reset form
      setTopic("");
      setShortTermPros([]);
      setShortTermCons([]);
      setLongTermPros([]);
      setLongTermCons([]);
      setConclusion("");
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

  const renderList = (
    items: ListItem[],
    listSetter: (l: ListItem[]) => void,
    bgColor: string
  ) => (
    <div className="space-y-2">
      {items.map((item) => (
        <div key={item.id} className={`flex items-center gap-2 ${bgColor} p-2 rounded-lg`}>
          <p className="flex-1 text-sm text-stone-700">{item.text}</p>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => removeItem(item.id, items, listSetter)}
            className="bg-transparent h-7 w-7 text-stone-400 hover:text-red-500"
          >
            <Trash2 className="h-3 w-3" />
          </Button>
        </div>
      ))}
    </div>
  );

  return (
    <div className="min-h-screen bg-stone-50">
      <div className="max-w-4xl mx-auto p-6">
        <div className="flex items-center gap-4 mb-6">
          <Link href="/dashboard/skills/cognitive-restructuring">
            <Button variant="ghost" size="icon" className="bg-transparent">
              <ArrowLeft className="h-5 w-5" />
            </Button>
          </Link>
          <div>
            <h1 className="text-2xl font-semibold text-stone-900">Cost-Benefit Analysis</h1>
            <p className="text-stone-600 text-sm">Weigh pros and cons of thoughts or behaviors</p>
          </div>
        </div>

        <div className="space-y-6">
          <Card className="border-stone-200">
            <CardHeader>
              <CardTitle className="text-stone-900">Topic</CardTitle>
              <CardDescription>What behavior, thought, or decision are you analyzing?</CardDescription>
            </CardHeader>
            <CardContent>
              <Textarea
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                placeholder="e.g., 'Avoiding social situations due to anxiety'"
                rows={2}
              />
            </CardContent>
          </Card>

          <div className="grid lg:grid-cols-2 gap-4">
            {/* Short Term */}
            <Card className="border-stone-200">
              <CardHeader className="pb-3">
                <div className="flex items-center gap-2">
                  <Clock className="h-5 w-5 text-stone-500" />
                  <CardTitle className="text-lg text-stone-900">Short-Term</CardTitle>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="border-l-4 border-l-emerald-500 pl-4">
                  <h4 className="font-medium text-stone-700 mb-2 text-sm">Pros (Benefits)</h4>
                  {renderList(shortTermPros, setShortTermPros, "bg-emerald-50")}
                  <div className="flex gap-2 mt-2">
                    <Input
                      value={newShortPro}
                      onChange={(e) => setNewShortPro(e.target.value)}
                      placeholder="Add benefit..."
                      className="text-sm"
                      onKeyDown={(e) =>
                        e.key === "Enter" &&
                        addItem(newShortPro, setNewShortPro, shortTermPros, setShortTermPros)
                      }
                    />
                    <Button
                      onClick={() =>
                        addItem(newShortPro, setNewShortPro, shortTermPros, setShortTermPros)
                      }
                      size="icon"
                      className="bg-emerald-500 hover:bg-emerald-600 h-9 w-9"
                    >
                      <Plus className="h-4 w-4" />
                    </Button>
                  </div>
                </div>

                <div className="border-l-4 border-l-red-400 pl-4">
                  <h4 className="font-medium text-stone-700 mb-2 text-sm">Cons (Costs)</h4>
                  {renderList(shortTermCons, setShortTermCons, "bg-red-50")}
                  <div className="flex gap-2 mt-2">
                    <Input
                      value={newShortCon}
                      onChange={(e) => setNewShortCon(e.target.value)}
                      placeholder="Add cost..."
                      className="text-sm"
                      onKeyDown={(e) =>
                        e.key === "Enter" &&
                        addItem(newShortCon, setNewShortCon, shortTermCons, setShortTermCons)
                      }
                    />
                    <Button
                      onClick={() =>
                        addItem(newShortCon, setNewShortCon, shortTermCons, setShortTermCons)
                      }
                      size="icon"
                      className="bg-red-400 hover:bg-red-500 h-9 w-9"
                    >
                      <Plus className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Long Term */}
            <Card className="border-stone-200">
              <CardHeader className="pb-3">
                <div className="flex items-center gap-2">
                  <Calendar className="h-5 w-5 text-stone-500" />
                  <CardTitle className="text-lg text-stone-900">Long-Term</CardTitle>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="border-l-4 border-l-emerald-500 pl-4">
                  <h4 className="font-medium text-stone-700 mb-2 text-sm">Pros (Benefits)</h4>
                  {renderList(longTermPros, setLongTermPros, "bg-emerald-50")}
                  <div className="flex gap-2 mt-2">
                    <Input
                      value={newLongPro}
                      onChange={(e) => setNewLongPro(e.target.value)}
                      placeholder="Add benefit..."
                      className="text-sm"
                      onKeyDown={(e) =>
                        e.key === "Enter" &&
                        addItem(newLongPro, setNewLongPro, longTermPros, setLongTermPros)
                      }
                    />
                    <Button
                      onClick={() =>
                        addItem(newLongPro, setNewLongPro, longTermPros, setLongTermPros)
                      }
                      size="icon"
                      className="bg-emerald-500 hover:bg-emerald-600 h-9 w-9"
                    >
                      <Plus className="h-4 w-4" />
                    </Button>
                  </div>
                </div>

                <div className="border-l-4 border-l-red-400 pl-4">
                  <h4 className="font-medium text-stone-700 mb-2 text-sm">Cons (Costs)</h4>
                  {renderList(longTermCons, setLongTermCons, "bg-red-50")}
                  <div className="flex gap-2 mt-2">
                    <Input
                      value={newLongCon}
                      onChange={(e) => setNewLongCon(e.target.value)}
                      placeholder="Add cost..."
                      className="text-sm"
                      onKeyDown={(e) =>
                        e.key === "Enter" &&
                        addItem(newLongCon, setNewLongCon, longTermCons, setLongTermCons)
                      }
                    />
                    <Button
                      onClick={() =>
                        addItem(newLongCon, setNewLongCon, longTermCons, setLongTermCons)
                      }
                      size="icon"
                      className="bg-red-400 hover:bg-red-500 h-9 w-9"
                    >
                      <Plus className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {(shortTermPros.length > 0 || shortTermCons.length > 0 || longTermPros.length > 0 || longTermCons.length > 0) && (
            <Card className="border-stone-200 bg-stone-100">
              <CardContent className="pt-6">
                <div className="flex justify-around text-center">
                  <div>
                    <p className="text-3xl font-bold text-emerald-600">{totalPros}</p>
                    <p className="text-sm text-stone-600">Total Pros</p>
                  </div>
                  <div className="border-l border-stone-300" />
                  <div>
                    <p className="text-3xl font-bold text-red-500">{totalCons}</p>
                    <p className="text-sm text-stone-600">Total Cons</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          <Card className="border-stone-200">
            <CardHeader>
              <CardTitle className="text-stone-900">Conclusion</CardTitle>
              <CardDescription>Based on this analysis, what&apos;s your conclusion?</CardDescription>
            </CardHeader>
            <CardContent>
              <Textarea
                value={conclusion}
                onChange={(e) => setConclusion(e.target.value)}
                placeholder="What insights did this analysis reveal? What action will you take?"
                rows={3}
              />
            </CardContent>
          </Card>

          <Button 
            onClick={saveEntry} 
            disabled={!topic.trim() || isSaving}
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
                <CardTitle className="text-stone-900">Previous Analyses</CardTitle>
                <CardDescription>Your cost-benefit history</CardDescription>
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
                        <div className="flex gap-4 text-xs">
                          <span className="text-emerald-600">
                            {entry.pros?.length || 0} pros
                          </span>
                          <span className="text-red-500">
                            {entry.cons?.length || 0} cons
                          </span>
                        </div>
                        {entry.decision && (
                          <p className="text-xs text-stone-600 mt-2 italic">
                            Conclusion: &ldquo;{entry.decision.slice(0, 100)}...&rdquo;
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
