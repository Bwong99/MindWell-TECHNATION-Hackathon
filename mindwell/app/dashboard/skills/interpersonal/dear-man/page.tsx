"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { ArrowLeft, Copy, Check, FileText, ChevronDown, ChevronUp, Loader2, Trash2, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import {
  createDearManScript,
  getDearManScripts,
  updateDearManScript,
  deleteDearManScript,
  logActivity,
} from "@/hooks/use-entries";

interface Script {
  id: string;
  title: string;
  situation_context: string | null;
  describe_text: string | null;
  express_text: string | null;
  assert_text: string | null;
  reinforce_text: string | null;
  mindful_notes: string | null;
  appear_confident: string | null;
  negotiate_text: string | null;
  created_at: string;
  used: boolean;
  used_at: string | null;
}

const DEAR_MAN_SECTIONS = [
  {
    key: "describe",
    letter: "D",
    title: "Describe",
    label: "Describe the facts objectively",
    helper: "Stick to observable facts, not judgments",
    placeholder: "When [specific event happened]...",
  },
  {
    key: "express",
    letter: "E",
    title: "Express",
    label: "Express how you feel",
    helper: "Use 'I feel...' statements",
    placeholder: "I feel [emotion] because...",
  },
  {
    key: "assert",
    letter: "A",
    title: "Assert",
    label: "Assert what you want or need",
    helper: "Be clear and specific",
    placeholder: "I would like/need...",
  },
  {
    key: "reinforce",
    letter: "R",
    title: "Reinforce",
    label: "Reinforce the positive outcome",
    helper: "Explain benefits if they comply",
    placeholder: "This would help because...",
  },
  {
    key: "mindful",
    letter: "M",
    title: "Mindful",
    label: "Stay mindful",
    helper: "Notes on staying focused",
    placeholder: "I will stay on topic by...",
  },
  {
    key: "appearConfident",
    letter: "A",
    title: "Appear Confident",
    label: "Appear confident",
    helper: "Even if you don't feel it",
    placeholder: "Body language reminders...",
  },
  {
    key: "negotiate",
    letter: "N",
    title: "Negotiate",
    label: "Be willing to negotiate",
    helper: "What can you offer?",
    placeholder: "I could also consider...",
  },
] as const;

export default function DearManPage() {
  const [title, setTitle] = useState("");
  const [context, setContext] = useState("");
  const [sections, setSections] = useState<Record<string, string>>({
    describe: "",
    express: "",
    assert: "",
    reinforce: "",
    mindful: "",
    appearConfident: "",
    negotiate: "",
  });
  const [openSections, setOpenSections] = useState<string[]>(["describe"]);
  const [scripts, setScripts] = useState<Script[]>([]);
  const [copied, setCopied] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  // Fetch scripts on mount
  useEffect(() => {
    async function fetchScripts() {
      try {
        const data = await getDearManScripts();
        setScripts(data);
      } catch (error) {
        console.error('Failed to fetch scripts:', error);
      } finally {
        setIsLoading(false);
      }
    }
    fetchScripts();
  }, []);

  const updateSection = (key: string, value: string) => {
    setSections({ ...sections, [key]: value });
  };

  const toggleSection = (key: string) => {
    setOpenSections(
      openSections.includes(key)
        ? openSections.filter((s) => s !== key)
        : [...openSections, key]
    );
  };

  const getPreviewText = () => {
    return `${sections.describe}\n\n${sections.express}\n\n${sections.assert}\n\n${sections.reinforce}`;
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(getPreviewText());
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const saveScript = async () => {
    setIsSaving(true);
    const tempId = `temp-${Date.now()}`;
    const tempScript: Script = {
      id: tempId,
      title: title || "Untitled Script",
      situation_context: context,
      describe_text: sections.describe,
      express_text: sections.express,
      assert_text: sections.assert,
      reinforce_text: sections.reinforce,
      mindful_notes: sections.mindful,
      appear_confident: sections.appearConfident,
      negotiate_text: sections.negotiate,
      created_at: new Date().toISOString(),
      used: false,
      used_at: null,
    };

    // Optimistic update
    setScripts(prev => [tempScript, ...prev]);

    try {
      const result = await createDearManScript({
        title: title || "Untitled Script",
        situation_context: context || undefined,
        describe_text: sections.describe || undefined,
        express_text: sections.express || undefined,
        assert_text: sections.assert || undefined,
        reinforce_text: sections.reinforce || undefined,
        mindful_notes: sections.mindful || undefined,
        appear_confident: sections.appearConfident || undefined,
        negotiate_text: sections.negotiate || undefined,
      });

      // Replace temp with real entry
      setScripts(prev => prev.map(s => s.id === tempId ? result : s));

      // Log activity for streak tracking
      await logActivity('interpersonal', 'dear-man');

      // Reset form
      setTitle("");
      setContext("");
      setSections({
        describe: "",
        express: "",
        assert: "",
        reinforce: "",
        mindful: "",
        appearConfident: "",
        negotiate: "",
      });
    } catch (error) {
      console.error('Failed to save script:', error);
      // Rollback
      setScripts(prev => prev.filter(s => s.id !== tempId));
    } finally {
      setIsSaving(false);
    }
  };

  const markAsUsed = async (id: string) => {
    const previousScripts = [...scripts];
    
    // Optimistic update
    setScripts(scripts.map((s) => (s.id === id ? { ...s, used: true, used_at: new Date().toISOString() } : s)));

    try {
      await updateDearManScript(id, { used: true, used_at: new Date().toISOString() });
    } catch (error) {
      console.error('Failed to mark as used:', error);
      // Rollback
      setScripts(previousScripts);
    }
  };

  const handleDelete = async (id: string) => {
    const previousScripts = [...scripts];
    
    // Optimistic update
    setScripts(scripts.filter(s => s.id !== id));

    try {
      await deleteDearManScript(id);
    } catch (error) {
      console.error('Failed to delete script:', error);
      // Rollback
      setScripts(previousScripts);
    }
  };

  return (
    <div className="min-h-screen bg-stone-50">
      <div className="max-w-2xl mx-auto p-6">
        <div className="flex items-center gap-4 mb-6">
          <Link href="/dashboard/skills/interpersonal">
            <Button variant="ghost" size="icon" className="bg-transparent">
              <ArrowLeft className="h-5 w-5" />
            </Button>
          </Link>
          <div>
            <h1 className="text-2xl font-semibold text-stone-900">DEAR MAN Scripting</h1>
            <p className="text-stone-600 text-sm">Write effective communication scripts</p>
          </div>
        </div>

        <div className="space-y-6">
          <Card className="border-stone-200">
            <CardHeader>
              <CardTitle className="text-stone-900">Context</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-stone-700 mb-2">
                  Name this script
                </label>
                <Input
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g., Asking for a raise"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-stone-700 mb-2">
                  What&apos;s the situation?
                </label>
                <Textarea
                  value={context}
                  onChange={(e) => setContext(e.target.value)}
                  placeholder="Describe the context..."
                  rows={2}
                />
              </div>
            </CardContent>
          </Card>

          <div className="space-y-3">
            {DEAR_MAN_SECTIONS.map((section) => (
              <Collapsible
                key={section.key}
                open={openSections.includes(section.key)}
                onOpenChange={() => toggleSection(section.key)}
              >
                <Card className="border-stone-200">
                  <CollapsibleTrigger asChild>
                    <CardHeader className="cursor-pointer hover:bg-stone-50 transition-colors">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 bg-emerald-100 rounded-full flex items-center justify-center">
                            <span className="font-bold text-emerald-700">{section.letter}</span>
                          </div>
                          <div>
                            <CardTitle className="text-lg text-stone-900">{section.title}</CardTitle>
                            <CardDescription className="text-sm">{section.helper}</CardDescription>
                          </div>
                        </div>
                        {openSections.includes(section.key) ? (
                          <ChevronUp className="h-5 w-5 text-stone-400" />
                        ) : (
                          <ChevronDown className="h-5 w-5 text-stone-400" />
                        )}
                      </div>
                    </CardHeader>
                  </CollapsibleTrigger>
                  <CollapsibleContent>
                    <CardContent className="pt-0">
                      <label className="block text-sm font-medium text-stone-700 mb-2">
                        {section.label}
                      </label>
                      <Textarea
                        value={sections[section.key]}
                        onChange={(e) => updateSection(section.key, e.target.value)}
                        placeholder={section.placeholder}
                        rows={3}
                      />
                    </CardContent>
                  </CollapsibleContent>
                </Card>
              </Collapsible>
            ))}
          </div>

          {(sections.describe || sections.express || sections.assert || sections.reinforce) && (
            <Card className="border-stone-200 bg-emerald-50">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="text-stone-900">Script Preview</CardTitle>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={copyToClipboard}
                    className="bg-transparent"
                  >
                    {copied ? <Check className="h-4 w-4 mr-2" /> : <Copy className="h-4 w-4 mr-2" />}
                    {copied ? "Copied!" : "Copy"}
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <div className="bg-white rounded-lg p-4 border border-emerald-200 text-stone-700 whitespace-pre-wrap">
                  {getPreviewText()}
                </div>
              </CardContent>
            </Card>
          )}

          <Button 
            onClick={saveScript} 
            disabled={isSaving}
            className="w-full bg-emerald-600 hover:bg-emerald-700 text-white"
          >
            {isSaving ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Saving...
              </>
            ) : (
              "Save Script"
            )}
          </Button>

          {isLoading ? (
            <Card className="border-stone-200">
              <CardContent className="flex items-center justify-center py-8">
                <Loader2 className="h-6 w-6 animate-spin text-emerald-600" />
                <span className="ml-2 text-stone-600">Loading scripts...</span>
              </CardContent>
            </Card>
          ) : scripts.length > 0 && (
            <Card className="border-stone-200">
              <CardHeader>
                <div className="flex items-center gap-2">
                  <Clock className="h-5 w-5 text-stone-500" />
                  <CardTitle className="text-stone-900">Saved Scripts</CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {scripts.map((script) => (
                    <div
                      key={script.id}
                      className="flex items-center justify-between p-3 bg-stone-50 rounded-lg border border-stone-200"
                    >
                      <div className="flex items-center gap-3">
                        <FileText className="h-5 w-5 text-emerald-600" />
                        <div>
                          <p className="font-medium text-stone-900">{script.title}</p>
                          <p className="text-sm text-stone-500">
                            {new Date(script.created_at).toLocaleDateString()}
                            {script.used && (
                              <span className="ml-2 text-emerald-600">Used</span>
                            )}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        {!script.used && (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => markAsUsed(script.id)}
                            className="bg-transparent"
                          >
                            Mark as Used
                          </Button>
                        )}
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleDelete(script.id)}
                          className="bg-transparent text-stone-400 hover:text-red-500"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
