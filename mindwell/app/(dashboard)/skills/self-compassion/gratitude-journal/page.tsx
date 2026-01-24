"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, Info, Flame, Calendar, ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";

interface GratitudeEntry {
  id: number;
  date: string;
  item1: string;
  item2: string;
  item3: string;
  notes: string;
}

const mockEntries: GratitudeEntry[] = [
  {
    id: 1,
    date: "2024-01-23",
    item1: "Morning coffee with my partner",
    item2: "A productive work meeting",
    item3: "The sunset on my evening walk",
    notes: "Today felt calmer than usual.",
  },
  {
    id: 2,
    date: "2024-01-22",
    item1: "Good night's sleep",
    item2: "Help from a colleague",
    item3: "A delicious homemade dinner",
    notes: "",
  },
];

const DAYS_OF_WEEK = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export default function GratitudeJournalPage() {
  const today = new Date().toISOString().split("T")[0];
  const [entries, setEntries] = useState<GratitudeEntry[]>(mockEntries);
  const [selectedDate, setSelectedDate] = useState(today);
  const [item1, setItem1] = useState("");
  const [item2, setItem2] = useState("");
  const [item3, setItem3] = useState("");
  const [notes, setNotes] = useState("");
  const [currentMonth, setCurrentMonth] = useState(new Date());

  const todayEntry = entries.find((e) => e.date === today);
  const selectedEntry = entries.find((e) => e.date === selectedDate);
  const isEditing = selectedDate === today;

  // Calculate streaks
  const sortedDates = entries
    .map((e) => e.date)
    .sort()
    .reverse();

  let currentStreak = 0;
  let checkDate = new Date();
  for (const date of sortedDates) {
    const entryDate = new Date(date);
    const dayDiff = Math.floor(
      (checkDate.getTime() - entryDate.getTime()) / (1000 * 60 * 60 * 24)
    );
    if (dayDiff <= 1) {
      currentStreak++;
      checkDate = entryDate;
    } else {
      break;
    }
  }

  const longestStreak = Math.max(currentStreak, 7); // Mock longest streak

  const saveEntry = () => {
    if (!item1.trim()) return;

    const existingIndex = entries.findIndex((e) => e.date === today);
    const newEntry: GratitudeEntry = {
      id: existingIndex >= 0 ? entries[existingIndex].id : Date.now(),
      date: today,
      item1,
      item2,
      item3,
      notes,
    };

    if (existingIndex >= 0) {
      const updated = [...entries];
      updated[existingIndex] = newEntry;
      setEntries(updated);
    } else {
      setEntries([newEntry, ...entries]);
    }

    // Clear form if new entry
    if (!todayEntry) {
      setItem1("");
      setItem2("");
      setItem3("");
      setNotes("");
    }
  };

  // Calendar helpers
  const getDaysInMonth = (date: Date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = lastDay.getDate();
    const startingDay = firstDay.getDay();

    return { daysInMonth, startingDay };
  };

  const { daysInMonth, startingDay } = getDaysInMonth(currentMonth);

  const hasEntryOnDay = (day: number) => {
    const dateStr = `${currentMonth.getFullYear()}-${String(
      currentMonth.getMonth() + 1
    ).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
    return entries.some((e) => e.date === dateStr);
  };

  const selectDay = (day: number) => {
    const dateStr = `${currentMonth.getFullYear()}-${String(
      currentMonth.getMonth() + 1
    ).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
    setSelectedDate(dateStr);

    const entry = entries.find((e) => e.date === dateStr);
    if (entry) {
      setItem1(entry.item1);
      setItem2(entry.item2);
      setItem3(entry.item3);
      setNotes(entry.notes);
    } else {
      setItem1("");
      setItem2("");
      setItem3("");
      setNotes("");
    }
  };

  const prevMonth = () => {
    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1));
  };

  const nextMonth = () => {
    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1));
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
              <h1 className="text-2xl font-semibold text-stone-900">Gratitude Journal</h1>
              <p className="text-stone-600 text-sm">Record three daily gratitudes</p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            {/* Streak Display */}
            <div className="flex items-center gap-2 bg-amber-50 border border-amber-200 rounded-lg px-3 py-1.5">
              <Flame className="h-5 w-5 text-amber-500" />
              <div className="text-right">
                <span className="font-bold text-amber-700">{currentStreak}</span>
                <span className="text-xs text-amber-600 block">day streak</span>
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
                  <p>Practicing gratitude has been shown to improve mood, sleep, and overall well-being. Try to notice three things you&apos;re grateful for each day.</p>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          {/* Calendar */}
          <Card className="border-stone-200">
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
                <Button variant="ghost" size="icon" onClick={prevMonth} className="bg-transparent">
                  <ChevronLeft className="h-5 w-5" />
                </Button>
                <CardTitle className="text-stone-900">
                  {currentMonth.toLocaleString("default", {
                    month: "long",
                    year: "numeric",
                  })}
                </CardTitle>
                <Button variant="ghost" size="icon" onClick={nextMonth} className="bg-transparent">
                  <ChevronRight className="h-5 w-5" />
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-7 gap-1 mb-2">
                {DAYS_OF_WEEK.map((day) => (
                  <div
                    key={day}
                    className="text-center text-xs font-medium text-stone-500 py-1"
                  >
                    {day}
                  </div>
                ))}
              </div>
              <div className="grid grid-cols-7 gap-1">
                {Array.from({ length: startingDay }).map((_, i) => (
                  <div key={`empty-${i}`} className="h-10" />
                ))}
                {Array.from({ length: daysInMonth }).map((_, i) => {
                  const day = i + 1;
                  const dateStr = `${currentMonth.getFullYear()}-${String(
                    currentMonth.getMonth() + 1
                  ).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
                  const hasEntry = hasEntryOnDay(day);
                  const isSelected = dateStr === selectedDate;
                  const isToday = dateStr === today;

                  return (
                    <button
                      key={day}
                      onClick={() => selectDay(day)}
                      className={`h-10 rounded-lg text-sm font-medium transition-colors ${
                        isSelected
                          ? "bg-amber-500 text-white"
                          : isToday
                          ? "bg-amber-100 text-amber-700"
                          : hasEntry
                          ? "bg-amber-50 text-amber-700 hover:bg-amber-100"
                          : "hover:bg-stone-100 text-stone-700"
                      }`}
                    >
                      {day}
                      {hasEntry && !isSelected && (
                        <span className="block w-1.5 h-1.5 bg-amber-500 rounded-full mx-auto -mt-0.5" />
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Stats */}
              <div className="mt-4 pt-4 border-t border-stone-200 grid grid-cols-3 gap-4 text-center">
                <div>
                  <div className="text-2xl font-bold text-amber-600">{entries.length}</div>
                  <div className="text-xs text-stone-500">Total Entries</div>
                </div>
                <div>
                  <div className="text-2xl font-bold text-amber-600">{currentStreak}</div>
                  <div className="text-xs text-stone-500">Current Streak</div>
                </div>
                <div>
                  <div className="text-2xl font-bold text-amber-600">{longestStreak}</div>
                  <div className="text-xs text-stone-500">Longest Streak</div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Entry Form */}
          <Card className="border-stone-200">
            <CardHeader>
              <div className="flex items-center gap-2">
                <Calendar className="h-5 w-5 text-amber-500" />
                <CardTitle className="text-stone-900">
                  {selectedDate === today
                    ? "Today's Gratitude"
                    : new Date(selectedDate).toLocaleDateString("en-US", {
                        weekday: "long",
                        month: "short",
                        day: "numeric",
                      })}
                </CardTitle>
              </div>
              <CardDescription>
                {selectedEntry
                  ? isEditing
                    ? "Edit your entry"
                    : "View your entry"
                  : "What are you grateful for?"}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="item1" className="text-stone-700">
                  1. <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="item1"
                  value={item1}
                  onChange={(e) => setItem1(e.target.value)}
                  placeholder="Something you're grateful for..."
                  disabled={!isEditing && !!selectedEntry}
                  className="mt-1"
                />
              </div>
              <div>
                <Label htmlFor="item2" className="text-stone-700">
                  2.
                </Label>
                <Input
                  id="item2"
                  value={item2}
                  onChange={(e) => setItem2(e.target.value)}
                  placeholder="Another thing..."
                  disabled={!isEditing && !!selectedEntry}
                  className="mt-1"
                />
              </div>
              <div>
                <Label htmlFor="item3" className="text-stone-700">
                  3.
                </Label>
                <Input
                  id="item3"
                  value={item3}
                  onChange={(e) => setItem3(e.target.value)}
                  placeholder="One more thing..."
                  disabled={!isEditing && !!selectedEntry}
                  className="mt-1"
                />
              </div>
              <div>
                <Label htmlFor="notes" className="text-stone-700">
                  Additional Notes (optional)
                </Label>
                <Textarea
                  id="notes"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Any reflections on your day..."
                  disabled={!isEditing && !!selectedEntry}
                  rows={3}
                  className="mt-1"
                />
              </div>

              {isEditing && (
                <Button
                  onClick={saveEntry}
                  disabled={!item1.trim()}
                  className="w-full bg-amber-500 hover:bg-amber-600"
                >
                  {todayEntry ? "Update Entry" : "Save Entry"}
                </Button>
              )}

              {!isEditing && selectedEntry && (
                <p className="text-sm text-stone-500 text-center">
                  This is a past entry. Select today to add a new entry.
                </p>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Past Entries List */}
        <section className="mt-8">
          <h2 className="font-semibold text-stone-900 mb-4">Recent Entries</h2>
          <div className="space-y-3">
            {entries.slice(0, 5).map((entry) => (
              <Card
                key={entry.id}
                className={`border-stone-200 cursor-pointer transition-colors ${
                  entry.date === selectedDate ? "border-amber-300 bg-amber-50" : ""
                }`}
                onClick={() => {
                  setSelectedDate(entry.date);
                  setItem1(entry.item1);
                  setItem2(entry.item2);
                  setItem3(entry.item3);
                  setNotes(entry.notes);
                }}
              >
                <CardContent className="py-3">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="text-sm font-medium text-stone-900">
                        {new Date(entry.date).toLocaleDateString("en-US", {
                          weekday: "long",
                          month: "short",
                          day: "numeric",
                        })}
                      </p>
                      <ul className="mt-1 text-sm text-stone-600">
                        <li>• {entry.item1}</li>
                        {entry.item2 && <li>• {entry.item2}</li>}
                        {entry.item3 && <li>• {entry.item3}</li>}
                      </ul>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
