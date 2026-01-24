"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { ArrowLeft, Plus, Trash2, Trophy, Target, Check, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Slider } from "@/components/ui/slider";
import { Progress } from "@/components/ui/progress";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import {
  createFearLadder,
  getFearLadders,
  updateFearLadder,
  deleteFearLadder,
  createFearLadderItem,
  updateFearLadderItem,
  deleteFearLadderItem,
  logActivity,
} from "@/hooks/use-entries";

interface FearItem {
  id: string;
  situation: string;
  fear_level: number;
  position: number;
  attempted: boolean;
  attempted_at?: string;
  actual_fear_level?: number;
  notes?: string;
}

interface Ladder {
  id: string;
  title: string;
  description: string | null;
  is_active: boolean;
  fear_ladder_items: FearItem[];
  created_at: string;
}

export default function FearHierarchyPage() {
  const [ladders, setLadders] = useState<Ladder[]>([]);
  const [selectedLadder, setSelectedLadder] = useState<Ladder | null>(null);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isAddRungOpen, setIsAddRungOpen] = useState(false);
  const [isAttemptOpen, setIsAttemptOpen] = useState(false);
  const [attemptingItem, setAttemptingItem] = useState<FearItem | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  const [newLadderTitle, setNewLadderTitle] = useState("");
  const [newLadderDesc, setNewLadderDesc] = useState("");
  const [newSituation, setNewSituation] = useState("");
  const [newFearLevel, setNewFearLevel] = useState(50);
  const [actualFear, setActualFear] = useState(50);
  const [attemptNotes, setAttemptNotes] = useState("");

  // Fetch ladders on mount
  useEffect(() => {
    async function fetchLadders() {
      try {
        const data = await getFearLadders();
        setLadders(data as Ladder[]);
      } catch (error) {
        console.error('Failed to fetch fear ladders:', error);
      } finally {
        setIsLoading(false);
      }
    }
    fetchLadders();
  }, []);

  const createLadderHandler = async () => {
    if (!newLadderTitle.trim()) return;
    
    setIsSaving(true);
    const tempId = `temp-${Date.now()}`;
    const tempLadder: Ladder = {
      id: tempId,
      title: newLadderTitle,
      description: newLadderDesc || null,
      is_active: true,
      fear_ladder_items: [],
      created_at: new Date().toISOString(),
    };
    
    // Optimistic update
    setLadders(prev => [...prev, tempLadder]);
    setSelectedLadder(tempLadder);
    
    try {
      const result = await createFearLadder({
        title: newLadderTitle,
        description: newLadderDesc || undefined,
      });
      
      const newLadder: Ladder = {
        ...result,
        fear_ladder_items: [],
      } as Ladder;
      
      // Replace temp with actual
      setLadders(prev => prev.map(l => l.id === tempId ? newLadder : l));
      setSelectedLadder(newLadder);
      
      // Log activity
      await logActivity('exposure-behavioral', 'fear-hierarchy');
      
      setNewLadderTitle("");
      setNewLadderDesc("");
      setIsCreateOpen(false);
    } catch (error) {
      console.error('Failed to create ladder:', error);
      // Rollback
      setLadders(prev => prev.filter(l => l.id !== tempId));
      setSelectedLadder(null);
    } finally {
      setIsSaving(false);
    }
  };

  const addRung = async () => {
    if (!selectedLadder || !newSituation.trim()) return;
    
    setIsSaving(true);
    const position = selectedLadder.fear_ladder_items.length;
    const tempId = `temp-${Date.now()}`;
    const tempItem: FearItem = {
      id: tempId,
      situation: newSituation,
      fear_level: newFearLevel,
      position,
      attempted: false,
    };
    
    const updatedItems = [...selectedLadder.fear_ladder_items, tempItem].sort((a, b) => a.fear_level - b.fear_level);
    const updatedLadder = { ...selectedLadder, fear_ladder_items: updatedItems };
    
    // Optimistic update
    setLadders(prev => prev.map(l => l.id === selectedLadder.id ? updatedLadder : l));
    setSelectedLadder(updatedLadder);
    
    try {
      const result = await createFearLadderItem({
        ladder_id: selectedLadder.id,
        situation: newSituation,
        fear_level: newFearLevel,
        position,
      });
      
      // Replace temp with actual
      const finalItems = updatedItems.map(item => item.id === tempId ? result as FearItem : item);
      const finalLadder = { ...selectedLadder, fear_ladder_items: finalItems };
      setLadders(prev => prev.map(l => l.id === selectedLadder.id ? finalLadder : l));
      setSelectedLadder(finalLadder);
      
      setNewSituation("");
      setNewFearLevel(50);
      setIsAddRungOpen(false);
    } catch (error) {
      console.error('Failed to add rung:', error);
      // Rollback
      const rollbackLadder = { ...selectedLadder };
      setLadders(prev => prev.map(l => l.id === selectedLadder.id ? rollbackLadder : l));
      setSelectedLadder(rollbackLadder);
    } finally {
      setIsSaving(false);
    }
  };

  const startAttempt = (item: FearItem) => {
    setAttemptingItem(item);
    setActualFear(item.fear_level);
    setAttemptNotes("");
    setIsAttemptOpen(true);
  };

  const completeAttempt = async () => {
    if (!selectedLadder || !attemptingItem) return;
    
    setIsSaving(true);
    const conquered = actualFear < 30;
    const updatedItems = selectedLadder.fear_ladder_items.map((item) =>
      item.id === attemptingItem.id
        ? { ...item, attempted: true, actual_fear_level: actualFear, notes: attemptNotes, attempted_at: new Date().toISOString() }
        : item
    );
    const updatedLadder = { ...selectedLadder, fear_ladder_items: updatedItems };
    
    // Optimistic update
    setLadders(prev => prev.map(l => l.id === selectedLadder.id ? updatedLadder : l));
    setSelectedLadder(updatedLadder);
    
    try {
      await updateFearLadderItem(attemptingItem.id, {
        attempted: true,
        attempted_at: new Date().toISOString(),
        actual_fear_level: actualFear,
        notes: attemptNotes || undefined,
      });
      
      // Log activity
      await logActivity('exposure-behavioral', 'fear-hierarchy');
      
      setIsAttemptOpen(false);
      setAttemptingItem(null);
    } catch (error) {
      console.error('Failed to save attempt:', error);
      // Rollback
      const rollbackLadder = { ...selectedLadder };
      setLadders(prev => prev.map(l => l.id === selectedLadder.id ? rollbackLadder : l));
      setSelectedLadder(rollbackLadder);
    } finally {
      setIsSaving(false);
    }
  };

  const deleteRung = async (itemId: string) => {
    if (!selectedLadder) return;
    
    const itemToDelete = selectedLadder.fear_ladder_items.find(i => i.id === itemId);
    const updatedItems = selectedLadder.fear_ladder_items.filter((item) => item.id !== itemId);
    const updatedLadder = { ...selectedLadder, fear_ladder_items: updatedItems };
    
    // Optimistic update
    setLadders(prev => prev.map(l => l.id === selectedLadder.id ? updatedLadder : l));
    setSelectedLadder(updatedLadder);
    
    try {
      await deleteFearLadderItem(itemId);
    } catch (error) {
      console.error('Failed to delete rung:', error);
      // Rollback
      if (itemToDelete) {
        const rollbackItems = [...updatedItems, itemToDelete].sort((a, b) => a.fear_level - b.fear_level);
        const rollbackLadder = { ...selectedLadder, fear_ladder_items: rollbackItems };
        setLadders(prev => prev.map(l => l.id === selectedLadder.id ? rollbackLadder : l));
        setSelectedLadder(rollbackLadder);
      }
    }
  };

  const deleteLadderHandler = async (ladderId: string) => {
    const ladderToDelete = ladders.find(l => l.id === ladderId);
    
    // Optimistic update
    setLadders(prev => prev.filter(l => l.id !== ladderId));
    if (selectedLadder?.id === ladderId) {
      setSelectedLadder(null);
    }
    
    try {
      await deleteFearLadder(ladderId);
    } catch (error) {
      console.error('Failed to delete ladder:', error);
      // Rollback
      if (ladderToDelete) {
        setLadders(prev => [...prev, ladderToDelete]);
      }
    }
  };

  const getStatusColor = (item: FearItem) => {
    const conquered = item.attempted && item.actual_fear_level !== undefined && item.actual_fear_level < 30;
    if (conquered) return "bg-emerald-500";
    if (item.attempted) return "bg-amber-500";
    return "bg-stone-300";
  };

  const isConquered = (item: FearItem) => {
    return item.attempted && item.actual_fear_level !== undefined && item.actual_fear_level < 30;
  };

  const getProgress = () => {
    if (!selectedLadder || selectedLadder.fear_ladder_items.length === 0) return 0;
    const attempted = selectedLadder.fear_ladder_items.filter((i) => i.attempted).length;
    return (attempted / selectedLadder.fear_ladder_items.length) * 100;
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-stone-50 flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-emerald-600" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-stone-50">
      <div className="max-w-3xl mx-auto p-6">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-4">
            <Link href="/dashboard/skills/exposure-behavioral">
              <Button variant="ghost" size="icon" className="bg-transparent">
                <ArrowLeft className="h-5 w-5" />
              </Button>
            </Link>
            <div>
              <h1 className="text-2xl font-semibold text-stone-900">Fear Hierarchy</h1>
              <p className="text-stone-600 text-sm">Build and work through fear ladders</p>
            </div>
          </div>
          <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
            <DialogTrigger asChild>
              <Button className="bg-emerald-600 hover:bg-emerald-700 text-white">
                <Plus className="h-4 w-4 mr-2" />
                New Ladder
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Create Fear Ladder</DialogTitle>
                <DialogDescription>What fear are you working on?</DialogDescription>
              </DialogHeader>
              <div className="space-y-4 pt-4">
                <Input
                  value={newLadderTitle}
                  onChange={(e) => setNewLadderTitle(e.target.value)}
                  placeholder="e.g., Public Speaking"
                />
                <Textarea
                  value={newLadderDesc}
                  onChange={(e) => setNewLadderDesc(e.target.value)}
                  placeholder="Description (optional)"
                  rows={2}
                />
                <Button onClick={createLadderHandler} disabled={isSaving} className="w-full bg-emerald-600 hover:bg-emerald-700 text-white">
                  {isSaving ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
                  Create Ladder
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        {ladders.length === 0 && !selectedLadder && (
          <Card className="border-stone-200 border-dashed">
            <CardContent className="pt-12 pb-12 text-center">
              <Target className="h-12 w-12 text-stone-300 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-stone-700 mb-2">No Fear Ladders Yet</h3>
              <p className="text-stone-500 mb-4">Create your first fear ladder to start facing your fears gradually.</p>
              <Button onClick={() => setIsCreateOpen(true)} className="bg-emerald-600 hover:bg-emerald-700 text-white">
                <Plus className="h-4 w-4 mr-2" />
                Create Your First Ladder
              </Button>
            </CardContent>
          </Card>
        )}

        {ladders.length > 0 && !selectedLadder && (
          <div className="grid gap-4">
            {ladders.map((ladder) => (
              <Card
                key={ladder.id}
                className="border-stone-200 cursor-pointer hover:border-emerald-300 transition-colors"
                onClick={() => setSelectedLadder(ladder)}
              >
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-stone-900">{ladder.title}</CardTitle>
                    <Badge variant="outline">{ladder.fear_ladder_items.length} rungs</Badge>
                  </div>
                  {ladder.description && <CardDescription>{ladder.description}</CardDescription>}
                </CardHeader>
                <CardContent>
                  <Progress value={(ladder.fear_ladder_items.filter((i) => i.attempted).length / Math.max(ladder.fear_ladder_items.length, 1)) * 100} />
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {selectedLadder && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <Button variant="ghost" onClick={() => setSelectedLadder(null)} className="bg-transparent">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back to Ladders
              </Button>
              <Dialog open={isAddRungOpen} onOpenChange={setIsAddRungOpen}>
                <DialogTrigger asChild>
                  <Button variant="outline" className="bg-transparent">
                    <Plus className="h-4 w-4 mr-2" />
                    Add Rung
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Add a Rung</DialogTitle>
                    <DialogDescription>Add a feared situation to your ladder</DialogDescription>
                  </DialogHeader>
                  <div className="space-y-4 pt-4">
                    <Textarea
                      value={newSituation}
                      onChange={(e) => setNewSituation(e.target.value)}
                      placeholder="Describe the situation..."
                      rows={2}
                    />
                    <div>
                      <label className="block text-sm font-medium text-stone-700 mb-2">
                        Fear Level: {newFearLevel}/100
                      </label>
                      <Slider
                        value={[newFearLevel]}
                        onValueChange={(v) => setNewFearLevel(v[0])}
                        min={0}
                        max={100}
                        step={5}
                      />
                    </div>
                    <Button onClick={addRung} disabled={isSaving} className="w-full bg-emerald-600 hover:bg-emerald-700 text-white">
                      {isSaving ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
                      Add to Ladder
                    </Button>
                  </div>
                </DialogContent>
              </Dialog>
            </div>

            <Card className="border-stone-200">
              <CardHeader>
                <CardTitle className="text-stone-900">{selectedLadder.title}</CardTitle>
                <CardDescription>
                  {selectedLadder.fear_ladder_items.filter((i) => i.attempted).length} of {selectedLadder.fear_ladder_items.length} rungs attempted
                </CardDescription>
                <Progress value={getProgress()} className="mt-2" />
              </CardHeader>
              <CardContent>
                {selectedLadder.fear_ladder_items.length === 0 ? (
                  <p className="text-center text-stone-500 py-8">Add rungs to build your fear ladder</p>
                ) : (
                  <div className="space-y-3">
                    {[...selectedLadder.fear_ladder_items].sort((a, b) => b.fear_level - a.fear_level).map((item) => (
                      <div
                        key={item.id}
                        className={`flex items-center gap-4 p-4 rounded-lg border ${
                          isConquered(item) ? "bg-emerald-50 border-emerald-200" : item.attempted ? "bg-amber-50 border-amber-200" : "bg-stone-50 border-stone-200"
                        }`}
                      >
                        <div className={`w-10 h-10 rounded-full flex items-center justify-center text-white font-bold ${getStatusColor(item)}`}>
                          {isConquered(item) ? <Trophy className="h-5 w-5" /> : item.fear_level}
                        </div>
                        <div className="flex-1">
                          <p className="font-medium text-stone-900">{item.situation}</p>
                          {item.attempted && (
                            <p className="text-sm text-stone-500">
                              Actual fear: {item.actual_fear_level}/100
                            </p>
                          )}
                        </div>
                        <div className="flex gap-2">
                          {!isConquered(item) && (
                            <Button
                              size="sm"
                              onClick={() => startAttempt(item)}
                              className="bg-emerald-600 hover:bg-emerald-700 text-white"
                            >
                              {item.attempted ? "Try Again" : "Attempt"}
                            </Button>
                          )}
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => deleteRung(item.id)}
                            className="bg-transparent text-stone-400 hover:text-red-500"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        )}

        <Dialog open={isAttemptOpen} onOpenChange={setIsAttemptOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Record Your Attempt</DialogTitle>
              <DialogDescription>{attemptingItem?.situation}</DialogDescription>
            </DialogHeader>
            <div className="space-y-4 pt-4">
              <div>
                <label className="block text-sm font-medium text-stone-700 mb-2">
                  Actual Fear Level: {actualFear}/100
                </label>
                <Slider
                  value={[actualFear]}
                  onValueChange={(v) => setActualFear(v[0])}
                  min={0}
                  max={100}
                  step={5}
                />
              </div>
              <Textarea
                value={attemptNotes}
                onChange={(e) => setAttemptNotes(e.target.value)}
                placeholder="Notes about your experience..."
                rows={3}
              />
              <Button onClick={completeAttempt} disabled={isSaving} className="w-full bg-emerald-600 hover:bg-emerald-700 text-white">
                {isSaving ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Check className="h-4 w-4 mr-2" />}
                Save Attempt
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}
