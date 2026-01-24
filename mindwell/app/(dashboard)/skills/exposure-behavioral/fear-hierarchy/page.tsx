"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, Plus, Trash2, Trophy, Target, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Slider } from "@/components/ui/slider";
import { Progress } from "@/components/ui/progress";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";

interface FearItem {
  id: string;
  situation: string;
  fearLevel: number;
  attempted: boolean;
  conquered: boolean;
  actualFearLevel?: number;
  notes?: string;
}

interface Ladder {
  id: string;
  title: string;
  description: string;
  items: FearItem[];
  createdAt: Date;
}

export default function FearHierarchyPage() {
  const [ladders, setLadders] = useState<Ladder[]>([]);
  const [selectedLadder, setSelectedLadder] = useState<Ladder | null>(null);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isAddRungOpen, setIsAddRungOpen] = useState(false);
  const [isAttemptOpen, setIsAttemptOpen] = useState(false);
  const [attemptingItem, setAttemptingItem] = useState<FearItem | null>(null);

  const [newLadderTitle, setNewLadderTitle] = useState("");
  const [newLadderDesc, setNewLadderDesc] = useState("");
  const [newSituation, setNewSituation] = useState("");
  const [newFearLevel, setNewFearLevel] = useState(50);
  const [actualFear, setActualFear] = useState(50);
  const [attemptNotes, setAttemptNotes] = useState("");

  const createLadder = () => {
    if (!newLadderTitle.trim()) return;
    const newLadder: Ladder = {
      id: crypto.randomUUID(),
      title: newLadderTitle,
      description: newLadderDesc,
      items: [],
      createdAt: new Date(),
    };
    setLadders([...ladders, newLadder]);
    setSelectedLadder(newLadder);
    setNewLadderTitle("");
    setNewLadderDesc("");
    setIsCreateOpen(false);
  };

  const addRung = () => {
    if (!selectedLadder || !newSituation.trim()) return;
    const newItem: FearItem = {
      id: crypto.randomUUID(),
      situation: newSituation,
      fearLevel: newFearLevel,
      attempted: false,
      conquered: false,
    };
    const updatedItems = [...selectedLadder.items, newItem].sort((a, b) => a.fearLevel - b.fearLevel);
    const updatedLadder = { ...selectedLadder, items: updatedItems };
    setLadders(ladders.map((l) => (l.id === selectedLadder.id ? updatedLadder : l)));
    setSelectedLadder(updatedLadder);
    setNewSituation("");
    setNewFearLevel(50);
    setIsAddRungOpen(false);
  };

  const startAttempt = (item: FearItem) => {
    setAttemptingItem(item);
    setActualFear(item.fearLevel);
    setAttemptNotes("");
    setIsAttemptOpen(true);
  };

  const completeAttempt = () => {
    if (!selectedLadder || !attemptingItem) return;
    const updatedItems = selectedLadder.items.map((item) =>
      item.id === attemptingItem.id
        ? { ...item, attempted: true, conquered: actualFear < 30, actualFearLevel: actualFear, notes: attemptNotes }
        : item
    );
    const updatedLadder = { ...selectedLadder, items: updatedItems };
    setLadders(ladders.map((l) => (l.id === selectedLadder.id ? updatedLadder : l)));
    setSelectedLadder(updatedLadder);
    setIsAttemptOpen(false);
    setAttemptingItem(null);
  };

  const deleteRung = (itemId: string) => {
    if (!selectedLadder) return;
    const updatedItems = selectedLadder.items.filter((item) => item.id !== itemId);
    const updatedLadder = { ...selectedLadder, items: updatedItems };
    setLadders(ladders.map((l) => (l.id === selectedLadder.id ? updatedLadder : l)));
    setSelectedLadder(updatedLadder);
  };

  const getStatusColor = (item: FearItem) => {
    if (item.conquered) return "bg-emerald-500";
    if (item.attempted) return "bg-amber-500";
    return "bg-stone-300";
  };

  const getProgress = () => {
    if (!selectedLadder || selectedLadder.items.length === 0) return 0;
    const attempted = selectedLadder.items.filter((i) => i.attempted).length;
    return (attempted / selectedLadder.items.length) * 100;
  };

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
                <Button onClick={createLadder} className="w-full bg-emerald-600 hover:bg-emerald-700 text-white">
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
                    <Badge variant="outline">{ladder.items.length} rungs</Badge>
                  </div>
                  {ladder.description && <CardDescription>{ladder.description}</CardDescription>}
                </CardHeader>
                <CardContent>
                  <Progress value={(ladder.items.filter((i) => i.attempted).length / Math.max(ladder.items.length, 1)) * 100} />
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
                    <Button onClick={addRung} className="w-full bg-emerald-600 hover:bg-emerald-700 text-white">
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
                  {selectedLadder.items.filter((i) => i.attempted).length} of {selectedLadder.items.length} rungs attempted
                </CardDescription>
                <Progress value={getProgress()} className="mt-2" />
              </CardHeader>
              <CardContent>
                {selectedLadder.items.length === 0 ? (
                  <p className="text-center text-stone-500 py-8">Add rungs to build your fear ladder</p>
                ) : (
                  <div className="space-y-3">
                    {[...selectedLadder.items].reverse().map((item) => (
                      <div
                        key={item.id}
                        className={`flex items-center gap-4 p-4 rounded-lg border ${
                          item.conquered ? "bg-emerald-50 border-emerald-200" : item.attempted ? "bg-amber-50 border-amber-200" : "bg-stone-50 border-stone-200"
                        }`}
                      >
                        <div className={`w-10 h-10 rounded-full flex items-center justify-center text-white font-bold ${getStatusColor(item)}`}>
                          {item.conquered ? <Trophy className="h-5 w-5" /> : item.fearLevel}
                        </div>
                        <div className="flex-1">
                          <p className="font-medium text-stone-900">{item.situation}</p>
                          {item.attempted && (
                            <p className="text-sm text-stone-500">
                              Actual fear: {item.actualFearLevel}/100
                            </p>
                          )}
                        </div>
                        <div className="flex gap-2">
                          {!item.conquered && (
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
              <Button onClick={completeAttempt} className="w-full bg-emerald-600 hover:bg-emerald-700 text-white">
                <Check className="h-4 w-4 mr-2" />
                Save Attempt
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}
