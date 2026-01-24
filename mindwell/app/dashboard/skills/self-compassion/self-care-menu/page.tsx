"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { ArrowLeft, Info, Plus, X, Shuffle, Coffee, Utensils, Cake, Loader2, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { Badge } from "@/components/ui/badge";
import {
  saveSelfCareMenu,
  getSelfCareMenu,
  logActivity,
} from "@/hooks/use-entries";

interface SelfCareMenu {
  appetizers: string[];
  entrees: string[];
  desserts: string[];
}

const DEFAULT_APPETIZERS = [
  "Take 5 deep breaths",
  "Stretch for 2 minutes",
  "Look out the window",
  "Drink a glass of water",
  "Listen to a favorite song",
];

const DEFAULT_ENTREES = [
  "Take a relaxing bath",
  "Go for a 30-minute walk",
  "Call a friend",
  "Read for an hour",
  "Cook a healthy meal",
];

const DEFAULT_DESSERTS = [
  "Get a massage",
  "Movie night with snacks",
  "Favorite restaurant dinner",
  "Full spa day",
  "Weekend getaway",
];

export default function SelfCareMenuPage() {
  const [menu, setMenu] = useState<SelfCareMenu>({
    appetizers: DEFAULT_APPETIZERS,
    entrees: DEFAULT_ENTREES,
    desserts: DEFAULT_DESSERTS,
  });

  const [newItems, setNewItems] = useState({
    appetizers: "",
    entrees: "",
    desserts: "",
  });

  const [randomSuggestion, setRandomSuggestion] = useState<{
    category: string;
    item: string;
  } | null>(null);

  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [hasExistingMenu, setHasExistingMenu] = useState(false);

  // Fetch existing menu on mount
  useEffect(() => {
    async function fetchMenu() {
      try {
        const data = await getSelfCareMenu();
        if (data) {
          setMenu({
            appetizers: data.appetizers || DEFAULT_APPETIZERS,
            entrees: data.entrees || DEFAULT_ENTREES,
            desserts: data.desserts || DEFAULT_DESSERTS,
          });
          setHasExistingMenu(true);
        }
      } catch (error) {
        console.error('Failed to fetch menu:', error);
      } finally {
        setIsLoading(false);
      }
    }
    fetchMenu();
  }, []);

  const addItem = (category: keyof SelfCareMenu) => {
    const newItem = newItems[category].trim();
    if (!newItem) return;

    setMenu((prev) => ({
      ...prev,
      [category]: [...prev[category], newItem],
    }));
    setNewItems((prev) => ({ ...prev, [category]: "" }));
  };

  const removeItem = (category: keyof SelfCareMenu, index: number) => {
    setMenu((prev) => ({
      ...prev,
      [category]: prev[category].filter((_, i) => i !== index),
    }));
  };

  const getRandomSuggestion = (timeCategory?: keyof SelfCareMenu) => {
    let category: keyof SelfCareMenu;
    
    if (timeCategory) {
      category = timeCategory;
    } else {
      const categories: (keyof SelfCareMenu)[] = ["appetizers", "entrees", "desserts"];
      category = categories[Math.floor(Math.random() * categories.length)];
    }

    const items = menu[category];
    if (items.length === 0) {
      setRandomSuggestion(null);
      return;
    }

    const item = items[Math.floor(Math.random() * items.length)];
    const categoryLabels = {
      appetizers: "Quick Pick-Me-Up (5 min)",
      entrees: "Substantial Self-Care (1 hour)",
      desserts: "Special Treat",
    };

    setRandomSuggestion({
      category: categoryLabels[category],
      item,
    });
  };

  const saveMenu = async () => {
    setIsSaving(true);
    setSaveSuccess(false);

    try {
      await saveSelfCareMenu({
        appetizers: menu.appetizers,
        entrees: menu.entrees,
        desserts: menu.desserts,
      });

      // Log activity for streak tracking
      await logActivity('self-compassion', 'self-care-menu');

      setHasExistingMenu(true);
      setSaveSuccess(true);
      
      // Reset success indicator after 2 seconds
      setTimeout(() => setSaveSuccess(false), 2000);
    } catch (error) {
      console.error('Failed to save menu:', error);
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-stone-50 flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-emerald-600" />
        <span className="ml-2 text-stone-600">Loading menu...</span>
      </div>
    );
  }

  const getCategoryIcon = (category: keyof SelfCareMenu) => {
    switch (category) {
      case "appetizers":
        return <Coffee className="h-5 w-5" />;
      case "entrees":
        return <Utensils className="h-5 w-5" />;
      case "desserts":
        return <Cake className="h-5 w-5" />;
    }
  };

  const getCategoryColor = (category: keyof SelfCareMenu) => {
    switch (category) {
      case "appetizers":
        return { bg: "bg-teal-50", border: "border-teal-200", text: "text-teal-700", badge: "bg-teal-600" };
      case "entrees":
        return { bg: "bg-blue-50", border: "border-blue-200", text: "text-blue-700", badge: "bg-blue-600" };
      case "desserts":
        return { bg: "bg-amber-50", border: "border-amber-200", text: "text-amber-700", badge: "bg-amber-600" };
    }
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
              <h1 className="text-2xl font-semibold text-stone-900">Self-Care Menu</h1>
              <p className="text-stone-600 text-sm">Build a personalized self-care toolkit</p>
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
                <p>Having a pre-made menu of self-care activities makes it easier to take care of yourself when you need it most. Organize activities by how much time they take.</p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        </div>

        {/* Explanation */}
        <Card className="border-stone-200 mb-6">
          <CardContent className="pt-6">
            <p className="text-stone-600">
              Build your personal menu of self-care activities organized by time commitment. 
              When you need self-care, you&apos;ll have options ready based on how much time you have.
            </p>
          </CardContent>
        </Card>

        {/* Random Picker */}
        <Card className="border-stone-200 mb-6">
          <CardHeader>
            <CardTitle className="text-stone-900 flex items-center gap-2">
              <Shuffle className="h-5 w-5" />
              I Need Self-Care!
            </CardTitle>
            <CardDescription>Not sure what to do? Let us pick for you.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex flex-wrap gap-2">
              <Button
                variant="outline"
                onClick={() => getRandomSuggestion("appetizers")}
                className="bg-transparent"
              >
                5 minutes
              </Button>
              <Button
                variant="outline"
                onClick={() => getRandomSuggestion("entrees")}
                className="bg-transparent"
              >
                1 hour
              </Button>
              <Button
                variant="outline"
                onClick={() => getRandomSuggestion("desserts")}
                className="bg-transparent"
              >
                Treat myself
              </Button>
              <Button
                onClick={() => getRandomSuggestion()}
                className="bg-emerald-600 hover:bg-emerald-700"
              >
                <Shuffle className="h-4 w-4 mr-2" />
                Surprise me!
              </Button>
            </div>

            {randomSuggestion && (
              <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-4 text-center">
                <p className="text-sm text-emerald-600 mb-1">{randomSuggestion.category}</p>
                <p className="text-lg font-semibold text-emerald-800">{randomSuggestion.item}</p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Menu Sections */}
        <div className="space-y-6">
          {(["appetizers", "entrees", "desserts"] as const).map((category) => {
            const colors = getCategoryColor(category);
            const categoryLabels = {
              appetizers: { title: "Appetizers", subtitle: "Quick pick-me-ups (5 minutes)" },
              entrees: { title: "Entrees", subtitle: "Substantial self-care (1 hour)" },
              desserts: { title: "Desserts", subtitle: "Special treats and indulgences" },
            };

            return (
              <Card key={category} className={`border-stone-200`}>
                <CardHeader className={`${colors.bg} rounded-t-lg`}>
                  <div className="flex items-center gap-2">
                    <span className={colors.text}>{getCategoryIcon(category)}</span>
                    <div>
                      <CardTitle className={`${colors.text}`}>
                        {categoryLabels[category].title}
                      </CardTitle>
                      <CardDescription>{categoryLabels[category].subtitle}</CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="pt-4">
                  <div className="flex flex-wrap gap-2 mb-4">
                    {menu[category].map((item, index) => (
                      <Badge
                        key={index}
                        variant="secondary"
                        className="px-3 py-1.5 text-sm flex items-center gap-2"
                      >
                        {item}
                        <button
                          onClick={() => removeItem(category, index)}
                          className="hover:text-red-500 transition-colors"
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </Badge>
                    ))}
                    {menu[category].length === 0 && (
                      <p className="text-stone-500 text-sm">No items yet. Add some below!</p>
                    )}
                  </div>

                  <div className="flex gap-2">
                    <Input
                      value={newItems[category]}
                      onChange={(e) =>
                        setNewItems((prev) => ({ ...prev, [category]: e.target.value }))
                      }
                      placeholder={`Add a ${categoryLabels[category].title.toLowerCase().slice(0, -1)}...`}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") addItem(category);
                      }}
                    />
                    <Button
                      onClick={() => addItem(category)}
                      variant="outline"
                      className="bg-transparent"
                    >
                      <Plus className="h-4 w-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Save Button */}
        <Button 
          onClick={saveMenu} 
          disabled={isSaving}
          className="w-full mt-6 bg-emerald-600 hover:bg-emerald-700"
        >
          {isSaving ? (
            <>
              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              Saving...
            </>
          ) : saveSuccess ? (
            <>
              <Check className="h-4 w-4 mr-2" />
              Saved!
            </>
          ) : hasExistingMenu ? (
            "Update Menu"
          ) : (
            "Save Menu"
          )}
        </Button>

        {/* Tips */}
        <Card className="border-stone-200 mt-6">
          <CardHeader>
            <CardTitle className="text-stone-900">Tips for Building Your Menu</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2 text-stone-600">
              <li className="flex items-start gap-2">
                <span className="text-emerald-500 mt-1">•</span>
                <span>Include activities that engage different senses (sight, sound, touch, taste, smell)</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-emerald-500 mt-1">•</span>
                <span>Mix activities you do alone with ones that involve others</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-emerald-500 mt-1">•</span>
                <span>Include both energizing activities and calming ones</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-emerald-500 mt-1">•</span>
                <span>Add activities that are free alongside special treats</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-emerald-500 mt-1">•</span>
                <span>Review and update your menu regularly as your needs change</span>
              </li>
            </ul>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
