"use client";

import { useState, useCallback, useEffect } from "react";
import Link from "next/link";
import { ArrowLeft, Copy, Check, FileText, ChevronDown, ChevronUp, Loader2, Trash2, Clock, Sparkles, Wand2, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { useDearMan, type DearManSection } from "@/hooks/use-dear-man";
import { supabase } from "@/lib/supabase/client";

const DEAR_MAN_SECTIONS = [
  {
    key: "describe",
    letter: "D",
    title: "Describe",
    label: "Describe facts objectively",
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
    label: "Reinforce positive outcome",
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
  // UI State
  const [title, setTitle] = useState("");
  const [context, setContext] = useState("");
  const [sections, setSections] = useState<DearManSection>({
    describe: "",
    express: "",
    assert: "",
    reinforce: "",
    mindful: "",
    appearConfident: "",
    negotiate: "",
  });
  const [openSections, setOpenSections] = useState<string[]>(["describe"]);
  const [copied, setCopied] = useState(false);
  
  // AI states
  const [isGenerating, setIsGenerating] = useState(false);
  const [aiGeneratedScript, setAiGeneratedScript] = useState<string>("");
  const [showAiPreview, setShowAiPreview] = useState(false);
  const [mode, setMode] = useState<'manual' | 'ai'>('manual');

  // Check if user is logged in
  const [user, setUser] = useState(null);
  useEffect(() => {
    const checkAuth = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      console.log('Auth check - user:', user);
      setUser(user);
    };
    checkAuth();
  }, []);

  // Custom hook
  const { scripts, isLoading, isSaving, createScript, markAsUsed, deleteScript } = useDearMan();

  const updateSection = useCallback((key: keyof DearManSection, value: string) => {
    setSections(prev => ({ ...prev, [key]: value }));
  }, []);

  const toggleSection = useCallback((key: string) => {
    setOpenSections(
      openSections.includes(key)
        ? openSections.filter((s) => s !== key)
        : [...openSections, key]
    );
  }, [openSections]);

  const getPreviewText = useCallback(() => {
    return `${sections.describe}\\n\\n${sections.express}\\n\\n${sections.assert}\\n\\n${sections.reinforce}`;
  }, [sections]);

  const copyToClipboard = useCallback(() => {
    navigator.clipboard.writeText(getPreviewText());
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }, [getPreviewText]);

  const generateAIScript = async () => {
    if (!context.trim()) {
      alert("Please provide some context about the situation first.");
      return;
    }

    setIsGenerating(true);
    try {
      const response = await fetch('/api/dear-man/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          context: context.trim()
        })
      });

      const data = await response.json();
      if (data.script) {
        setAiGeneratedScript(data.script);
        setShowAiPreview(true);
        
        if (data.fallback) {
          console.info('Using fallback script - API key not configured');
        }
      } else {
        throw new Error(data.error || 'No script generated');
      }
    } catch (error) {
      console.error('Failed to generate AI script:', error);
      alert('Failed to generate script. Please try again.');
    } finally {
      setIsGenerating(false);
    }
  };

  const acceptAIScript = useCallback(() => {
    // Parse AI script and populate sections
    const lines = aiGeneratedScript.split('\\n');
    const parsedSections = { ...sections };
    
    lines.forEach(line => {
      const trimmed = line.trim();
      if (trimmed.match(/^D[\\s:-]/)) {
        parsedSections.describe = trimmed.replace(/^D[\\s:-]+/, '').trim();
      } else if (trimmed.match(/^E[\\s:-]/)) {
        parsedSections.express = trimmed.replace(/^E[\\s:-]+/, '').trim();
      } else if (trimmed.match(/^A[\\s:-]/)) {
        parsedSections.assert = trimmed.replace(/^A[\\s:-]+/, '').trim();
      } else if (trimmed.match(/^R[\\s:-]/)) {
        parsedSections.reinforce = trimmed.replace(/^R[\\s:-]+/, '').trim();
      }
    });

    setSections(parsedSections);
    setMode('manual');
    setShowAiPreview(false);
    setAiGeneratedScript("");
  }, [aiGeneratedScript, sections]);

  const regenerateScript = useCallback(() => {
    generateAIScript();
  }, []);

  const saveScript = useCallback(async () => {
    console.log('Save button clicked');
    console.log('Title:', title);
    console.log('Context:', context);
    console.log('Sections:', sections);
    
    if (!title.trim()) {
      console.warn('Title is empty, cannot save');
      alert('Please add a title for your script');
      return;
    }
    
    if (!context.trim()) {
      console.warn('Context is empty, but allowing save');
    }
    
    try {
      const result = await createScript(title, context, sections);
      console.log('Save successful:', result);
      
      // Reset form after successful save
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
      
      alert('Script saved successfully!');
    } catch (error) {
      console.error('Failed to save script:', error);
      alert(`Failed to save script: ${error.message}`);
      // Error handling is done in the hook
    }
  }, [title, context, sections, createScript]);

  // Show loading state if not authenticated
  if (!user) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
        <div className="max-w-4xl mx-auto p-6">
          <div className="flex items-center justify-center">
            <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
            <span className="ml-2 text-gray-600">Checking authentication...</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
      <div className="max-w-4xl mx-auto p-6">
        <div className="flex items-center gap-4 mb-6">
          <Link href="/dashboard/skills/interpersonal">
            <Button variant="ghost" size="icon" className="bg-transparent">
              <ArrowLeft className="h-5 w-5" />
            </Button>
          </Link>
          <div className="flex-1">
            <h1 className="text-3xl font-bold text-gray-900">DEAR MAN Scripting</h1>
            <p className="text-gray-600">Craft effective communication scripts with AI assistance</p>
          </div>
        </div>

        {/* Mode Toggle */}
        <Card className="mb-6 border-0 shadow-lg bg-white">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-gray-900">Choose Your Approach</h2>
              <div className="flex items-center gap-2">
                <Button
                  variant={mode === 'manual' ? 'default' : 'outline'}
                  onClick={() => setMode('manual')}
                  className="flex items-center gap-2"
                >
                  <FileText className="h-4 w-4" />
                  Manual
                </Button>
                <Button
                  variant={mode === 'ai' ? 'default' : 'outline'}
                  onClick={() => setMode('ai')}
                  className="flex items-center gap-2"
                >
                  <Sparkles className="h-4 w-4" />
                  AI Assist
                </Button>
              </div>
            </div>
            <p className="text-sm text-gray-600">
              {mode === 'manual' 
                ? "Build your script step-by-step using the DEAR MAN framework."
                : "Let AI help you generate a complete script, then customize as needed."
              }
            </p>
          </CardContent>
        </Card>

        {/* Context Section */}
        <Card className="mb-6 border-0 shadow-lg bg-white">
          <CardHeader>
            <CardTitle className="text-gray-900">Situation Context</CardTitle>
            <CardDescription>
              {mode === 'ai' 
                ? "Describe the situation and AI will generate a complete script for you."
                : "Provide context for your communication script."
              }
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Script Title
              </label>
              <Input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., Asking for a raise, Setting boundaries with friend"
                className="border-gray-200"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Describe the situation
              </label>
              <Textarea
                value={context}
                onChange={(e) => setContext(e.target.value)}
                placeholder={
                  mode === 'ai'
                    ? "Example: My friend keeps canceling plans last minute. I want to express how this affects me and ask for more consideration..."
                    : "Example: I need to discuss workload with my manager. I've been taking on extra projects without recognition..."
                }
                rows={3}
                className="border-gray-200"
              />
            </div>
            
            {/* AI Generate Button */}
            {mode === 'ai' && (
              <div className="pt-4">
                <Button
                  onClick={generateAIScript}
                  disabled={isGenerating || !context.trim()}
                  className="w-full bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700"
                  size="lg"
                >
                  {isGenerating ? (
                    <>
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      Generating Script...
                    </>
                  ) : (
                    <>
                      <Wand2 className="h-4 w-4 mr-2" />
                      Generate DEAR MAN Script
                    </>
                  )}
                </Button>
              </div>
            )}
          </CardContent>
        </Card>

        {/* AI Preview Modal */}
        {showAiPreview && aiGeneratedScript && (
          <Card className="mb-6 border-2 border-purple-200 shadow-lg bg-gradient-to-r from-purple-50 to-blue-50">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-purple-900 flex items-center gap-2">
                  <Sparkles className="h-5 w-5" />
                  AI-Generated Script
                </CardTitle>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={regenerateScript}
                    disabled={isGenerating}
                    className="border-purple-200 text-purple-700 hover:bg-purple-100"
                  >
                    <RefreshCw className="h-4 w-4 mr-1" />
                    Regenerate
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setShowAiPreview(false)}
                    className="border-gray-200"
                  >
                    Dismiss
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="bg-white rounded-lg p-6 border border-purple-200 mb-4">
                <pre className="whitespace-pre-wrap font-sans text-sm text-gray-700 leading-relaxed">
                  {aiGeneratedScript}
                </pre>
              </div>
              <div className="flex gap-3">
                <Button
                  onClick={acceptAIScript}
                  className="flex-1 bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700"
                  disabled={isSaving}
                >
                  Accept & Customize
                </Button>
                <Button
                  variant="outline"
                  onClick={() => setShowAiPreview(false)}
                  className="flex-1"
                >
                  Keep Manual Mode
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Manual DEAR MAN Sections */}
        {mode === 'manual' && (
          <div className="space-y-3">
            {DEAR_MAN_SECTIONS.map((section) => (
              <Collapsible
                key={section.key}
                open={openSections.includes(section.key)}
                onOpenChange={() => toggleSection(section.key)}
              >
                <Card className="border-0 shadow-md bg-white hover:shadow-lg transition-shadow">
                  <CollapsibleTrigger asChild>
                    <CardHeader className="cursor-pointer hover:bg-gray-50 transition-colors">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center shadow-sm">
                            <span className="font-bold text-white">{section.letter}</span>
                          </div>
                          <div>
                            <CardTitle className="text-lg text-gray-900">{section.title}</CardTitle>
                            <CardDescription className="text-sm text-gray-600">{section.helper}</CardDescription>
                          </div>
                        </div>
                        {openSections.includes(section.key) ? (
                          <ChevronUp className="h-5 w-5 text-gray-400" />
                        ) : (
                          <ChevronDown className="h-5 w-5 text-gray-400" />
                        )}
                      </div>
                    </CardHeader>
                  </CollapsibleTrigger>
                  <CollapsibleContent>
                    <CardContent className="pt-0">
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        {section.label}
                      </label>
                      <Textarea
                        value={sections[section.key as keyof DearManSection]}
                        onChange={(e) => updateSection(section.key as keyof DearManSection, e.target.value)}
                        placeholder={section.placeholder}
                        rows={3}
                        className="border-gray-200 focus:border-blue-500 focus:ring-blue-500"
                      />
                    </CardContent>
                  </CollapsibleContent>
                </Card>
              </Collapsible>
            ))}
          </div>
        )}

        {/* Script Preview - Only show in manual mode or when AI script is accepted */}
        {mode === 'manual' && (sections.describe || sections.express || sections.assert || sections.reinforce) && (
          <Card className="border-0 shadow-lg bg-gradient-to-r from-green-50 to-blue-50">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-gray-900 flex items-center gap-2">
                  <FileText className="h-5 w-5" />
                  Script Preview
                </CardTitle>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={copyToClipboard}
                  className="border-green-200 text-green-700 hover:bg-green-100"
                >
                  {copied ? <Check className="h-4 w-4 mr-2" /> : <Copy className="h-4 w-4 mr-2" />}
                  {copied ? "Copied!" : "Copy"}
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="bg-white rounded-lg p-6 border border-green-200 text-gray-700 whitespace-pre-wrap shadow-sm">
                {getPreviewText()}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Save Button - Only show in manual mode or when script has content */}
        {mode === 'manual' && (sections.describe || sections.express || sections.assert || sections.reinforce) && (
          <Button 
            onClick={saveScript} 
            disabled={isSaving}
            className="w-full bg-gradient-to-r from-green-600 to-blue-600 hover:from-green-700 hover:to-blue-700 text-white shadow-lg"
            size="lg"
          >
            {isSaving ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Saving Script...
              </>
            ) : (
              <>
                <FileText className="h-4 w-4 mr-2" />
                Save Script
              </>
            )}
          </Button>
        )}

        {/* Help tip for AI mode */}
        {mode === 'ai' && !showAiPreview && (
          <Card className="border-0 shadow-lg bg-gradient-to-r from-blue-50 to-purple-50">
            <CardContent className="p-4 text-center">
              <Sparkles className="h-8 w-8 text-purple-600 mx-auto mb-2" />
              <p className="text-sm text-gray-600">
                Add context above and click "Generate DEAR MAN Script" to get AI assistance.
              </p>
            </CardContent>
          </Card>
        )}

        {/* Saved Scripts Section */}
        {isLoading ? (
          <Card className="border-0 shadow-lg bg-white">
            <CardContent className="flex items-center justify-center py-8">
              <Loader2 className="h-6 w-6 animate-spin text-blue-600" />
              <span className="ml-2 text-gray-600">Loading your scripts...</span>
            </CardContent>
          </Card>
        ) : scripts.length > 0 && (
          <Card className="border-0 shadow-lg bg-white">
            <CardHeader>
              <div className="flex items-center gap-2">
                <Clock className="h-5 w-5 text-gray-500" />
                <CardTitle className="text-gray-900">Your Saved Scripts</CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {scripts.map((script) => (
                  <div
                    key={script.id}
                    className="flex items-center justify-between p-4 bg-gray-50 rounded-lg border border-gray-200 hover:bg-gray-100 transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
                        <FileText className="h-5 w-5 text-white" />
                      </div>
                      <div>
                        <p className="font-semibold text-gray-900">{script.title}</p>
                        <p className="text-sm text-gray-500">
                          {new Date(script.created_at).toLocaleDateString('en-US', { 
                            month: 'short', 
                            day: 'numeric', 
                            year: 'numeric' 
                          })}
                          {script.used && (
                            <span className="ml-2 inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                              Used
                            </span>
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
                          className="border-blue-200 text-blue-700 hover:bg-blue-50"
                        >
                          Mark as Used
                        </Button>
                      )}
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => deleteScript(script.id)}
                        className="text-gray-400 hover:text-red-500 hover:bg-red-50"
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

        {/* Empty State for Saved Scripts */}
        {!isLoading && scripts.length === 0 && mode === 'manual' && (
          <Card className="border-0 shadow-lg bg-white text-center py-8">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <FileText className="h-8 w-8 text-gray-400" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">No scripts yet</h3>
            <p className="text-gray-600 max-w-md mx-auto">
              Create your first DEAR MAN script to improve your communication skills and track your progress.
            </p>
          </Card>
        )}
      </div>
    </div>
  );
}