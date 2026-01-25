"use client";

import { useState, useCallback, useEffect } from "react";
import Link from "next/link";
import { ArrowLeft, Loader2, Trash2, Clock, FileText, Sparkles, Copy, Check, ChevronDown, ChevronUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { useDearMan, type DearManSection, type DearManScript } from "@/hooks/use-dear-man";
import { supabase } from "@/lib/supabase/client";

// Material UI imports
import Stepper from '@mui/material/Stepper';
import Step from '@mui/material/Step';
import StepLabel from '@mui/material/StepLabel';
import StepContent from '@mui/material/StepContent';
import { ThemeProvider, createTheme } from '@mui/material/styles';

// Create a theme that matches the app's stone/emerald colors
const theme = createTheme({
  palette: {
    primary: {
      main: '#059669', // emerald-600
    },
  },
  components: {
    MuiStepIcon: {
      styleOverrides: {
        root: {
          '&.Mui-active': {
            color: '#059669',
          },
          '&.Mui-completed': {
            color: '#059669',
          },
        },
      },
    },
  },
});

const DEAR_MAN_STEPS = [
  {
    key: "describe",
    letter: "D",
    title: "Describe",
    label: "Describe the facts objectively",
    helper: "Stick to observable facts without judgments or interpretations. What actually happened?",
    placeholder: "When [specific event happened]... I noticed that...",
    dbField: "describe_text",
  },
  {
    key: "express",
    letter: "E",
    title: "Express",
    label: "Express how you feel",
    helper: "Use 'I feel...' statements to share your emotions without blaming.",
    placeholder: "I feel [emotion] because... This matters to me because...",
    dbField: "express_text",
  },
  {
    key: "assert",
    letter: "A",
    title: "Assert",
    label: "Assert what you want or need",
    helper: "Be clear and specific about your request. Don't assume they know what you need.",
    placeholder: "I would like/need you to... What I'm asking for is...",
    dbField: "assert_text",
  },
  {
    key: "reinforce",
    letter: "R",
    title: "Reinforce",
    label: "Reinforce the positive outcome",
    helper: "Explain the benefits if they agree. What's in it for them? For the relationship?",
    placeholder: "This would help because... It would mean a lot to me if...",
    dbField: "reinforce_text",
  },
  {
    key: "mindful",
    letter: "M",
    title: "Mindful",
    label: "Stay mindful and focused",
    helper: "Notes to keep yourself on track. Don't get sidetracked by other issues.",
    placeholder: "I will stay focused by... If they change the subject, I will...",
    dbField: "mindful_notes",
  },
  {
    key: "appearConfident",
    letter: "A",
    title: "Appear Confident",
    label: "Appear confident",
    helper: "Body language and tone reminders. Even if you don't feel confident, act it.",
    placeholder: "Maintain eye contact, speak clearly, stand/sit up straight...",
    dbField: "appear_confident",
  },
  {
    key: "negotiate",
    letter: "N",
    title: "Negotiate",
    label: "Be willing to negotiate",
    helper: "What alternatives could you accept? What can you offer in return?",
    placeholder: "I could also consider... An alternative might be...",
    dbField: "negotiate_text",
  },
] as const;

// Component for displaying a saved script in an expandable accordion
function SavedScriptCard({ 
  script, 
  onMarkAsUsed, 
  onDelete 
}: { 
  script: DearManScript; 
  onMarkAsUsed: (id: string) => void; 
  onDelete: (id: string) => void;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  const copyGeneratedScript = useCallback(() => {
    if (script.generated_script) {
      navigator.clipboard.writeText(script.generated_script);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  }, [script.generated_script]);

  const getFieldValue = (dbField: string): string | null => {
    return script[dbField as keyof DearManScript] as string | null;
  };

  return (
    <Collapsible open={isOpen} onOpenChange={setIsOpen}>
      <div className="bg-stone-50 rounded-lg border border-stone-200 overflow-hidden">
        <CollapsibleTrigger asChild>
          <div className="flex items-center justify-between p-4 cursor-pointer hover:bg-stone-100 transition-colors">
            <div className="flex items-center gap-3 flex-1">
              <div className="w-10 h-10 bg-emerald-100 rounded-full flex items-center justify-center">
                <FileText className="h-5 w-5 text-emerald-600" />
              </div>
              <div className="flex-1">
                <p className="font-medium text-stone-900">{script.title}</p>
                <p className="text-sm text-stone-500">
                  {new Date(script.created_at).toLocaleDateString('en-US', { 
                    month: 'short', 
                    day: 'numeric', 
                    year: 'numeric' 
                  })}
                  {script.used && (
                    <span className="ml-2 inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-emerald-100 text-emerald-800">
                      Used
                    </span>
                  )}
                  {script.generated_script && (
                    <span className="ml-2 inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-emerald-100 text-emerald-800">
                      AI Generated
                    </span>
                  )}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              {isOpen ? (
                <ChevronUp className="h-5 w-5 text-stone-400" />
              ) : (
                <ChevronDown className="h-5 w-5 text-stone-400" />
              )}
            </div>
          </div>
        </CollapsibleTrigger>
        
        <CollapsibleContent>
          <div className="px-4 pb-4 border-t border-stone-200 pt-4">
            {/* Context */}
            {script.situation_context && (
              <div className="mb-4">
                <h4 className="text-sm font-medium text-stone-700 mb-1">Situation Context</h4>
                <p className="text-sm text-stone-600 bg-white p-3 rounded border border-stone-200">
                  {script.situation_context}
                </p>
              </div>
            )}

            {/* DEAR MAN Steps */}
            <div className="space-y-3 mb-4">
              {DEAR_MAN_STEPS.map((step) => {
                const value = getFieldValue(step.dbField);
                if (!value) return null;
                return (
                  <div key={step.key}>
                    <h4 className="text-sm font-medium text-stone-700 mb-1">
                      <span className="text-emerald-600 font-semibold">{step.letter}</span> - {step.title}
                    </h4>
                    <p className="text-sm text-stone-600 bg-white p-3 rounded border border-stone-200">
                      {value}
                    </p>
                  </div>
                );
              })}
            </div>

            {/* Generated Script */}
            {script.generated_script && (
              <div className="mb-4">
                <div className="flex items-center justify-between mb-1">
                  <h4 className="text-sm font-medium text-emerald-700 flex items-center gap-1">
                    <Sparkles className="h-4 w-4" />
                    AI Generated Script
                  </h4>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={(e) => {
                      e.stopPropagation();
                      copyGeneratedScript();
                    }}
                    className="text-emerald-600 hover:text-emerald-700 hover:bg-emerald-50 h-8"
                  >
                    {copied ? <Check className="h-4 w-4 mr-1" /> : <Copy className="h-4 w-4 mr-1" />}
                    {copied ? "Copied!" : "Copy"}
                  </Button>
                </div>
                <div className="text-sm text-stone-700 bg-emerald-50 p-4 rounded border border-emerald-200 whitespace-pre-wrap font-mono">
                  {script.generated_script}
                </div>
              </div>
            )}

            {/* Action Buttons */}
            <div className="flex items-center gap-2 pt-2 border-t border-stone-200">
              {!script.used && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={(e) => {
                    e.stopPropagation();
                    onMarkAsUsed(script.id);
                  }}
                  className="border-emerald-200 text-emerald-700 hover:bg-emerald-50"
                >
                  Mark as Used
                </Button>
              )}
              <Button
                variant="ghost"
                size="sm"
                onClick={(e) => {
                  e.stopPropagation();
                  onDelete(script.id);
                }}
                className="text-stone-400 hover:text-red-500 hover:bg-red-50"
              >
                <Trash2 className="h-4 w-4 mr-1" />
                Delete
              </Button>
            </div>
          </div>
        </CollapsibleContent>
      </div>
    </Collapsible>
  );
}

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
  const [activeStep, setActiveStep] = useState(0);
  const [copied, setCopied] = useState(false);
  
  // AI states
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedScript, setGeneratedScript] = useState<string>("");
  const [showScriptEditor, setShowScriptEditor] = useState(false);

  // Check if user is logged in
  const [user, setUser] = useState<any>(null);
  useEffect(() => {
    const checkAuth = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      setUser(user);
    };
    checkAuth();
  }, []);

  // Custom hook
  const { scripts, isLoading, isSaving, createScript, markAsUsed, deleteScript } = useDearMan();

  const updateSection = useCallback((key: keyof DearManSection, value: string) => {
    setSections(prev => ({ ...prev, [key]: value }));
  }, []);

  const handleNext = () => {
    setActiveStep((prevActiveStep) => prevActiveStep + 1);
  };

  const handleBack = () => {
    setActiveStep((prevActiveStep) => prevActiveStep - 1);
  };

  const handleStepClick = (stepIndex: number) => {
    setActiveStep(stepIndex);
  };

  const isStepComplete = (stepIndex: number) => {
    const stepKey = DEAR_MAN_STEPS[stepIndex].key;
    return sections[stepKey as keyof DearManSection].trim() !== "";
  };

  const canGenerateScript = () => {
    // Need at least context or some filled sections
    return context.trim() || sections.describe || sections.express || sections.assert;
  };

  const generateAIScript = async () => {
    if (!canGenerateScript()) {
      alert("Please provide some context or fill in at least a few steps first.");
      return;
    }

    setIsGenerating(true);
    try {
      const response = await fetch('/api/dear-man/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          context: context.trim(),
          describe: sections.describe,
          express: sections.express,
          assert: sections.assert,
          reinforce: sections.reinforce,
          mindful: sections.mindful,
          appearConfident: sections.appearConfident,
          negotiate: sections.negotiate,
        })
      });

      const data = await response.json();
      if (data.script) {
        setGeneratedScript(data.script);
        setShowScriptEditor(true);
        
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

  const copyToClipboard = useCallback(() => {
    navigator.clipboard.writeText(generatedScript);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }, [generatedScript]);

  const saveScript = useCallback(async () => {
    if (!title.trim()) {
      alert('Please add a title for your script');
      return;
    }
    
    try {
      await createScript(title, context, sections, generatedScript || undefined);
      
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
      setGeneratedScript("");
      setShowScriptEditor(false);
      setActiveStep(0);
      
    } catch (error: any) {
      console.error('Failed to save script:', error);
      alert(`Failed to save script: ${error.message}`);
    }
  }, [title, context, sections, generatedScript, createScript]);

  // Show loading state if not authenticated
  if (!user) {
    return (
      <div className="min-h-screen bg-stone-50">
        <div className="max-w-4xl mx-auto p-6">
          <div className="flex items-center justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-emerald-600" />
            <span className="ml-2 text-stone-600">Checking authentication...</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <ThemeProvider theme={theme}>
      <div className="min-h-screen bg-stone-50">
        <div className="max-w-4xl mx-auto p-6">
          {/* Header */}
          <div className="flex items-center gap-4 mb-6">
            <Link href="/dashboard/skills/interpersonal">
              <Button variant="ghost" size="icon" className="bg-transparent">
                <ArrowLeft className="h-5 w-5" />
              </Button>
            </Link>
            <div>
              <h1 className="text-2xl font-semibold text-stone-900">DEAR MAN Scripting</h1>
              <p className="text-stone-600 text-sm">Build effective communication scripts step by step</p>
            </div>
          </div>

          {/* Context Section */}
          <Card className="border-stone-200 mb-6">
            <CardHeader>
              <CardTitle className="text-stone-900">Situation Context</CardTitle>
              <CardDescription>
                Give a brief overview of the situation you want to address
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-stone-700 mb-2">
                  Script Title
                </label>
                <Input
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g., Asking for a raise, Setting boundaries with friend"
                  className="border-stone-200"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-stone-700 mb-2">
                  Describe the situation
                </label>
                <Textarea
                  value={context}
                  onChange={(e) => setContext(e.target.value)}
                  placeholder="Example: My friend keeps canceling plans last minute. I want to express how this affects me and ask for more consideration..."
                  rows={3}
                  className="border-stone-200"
                />
              </div>
            </CardContent>
          </Card>

          {/* DEAR MAN Stepper */}
          <Card className="border-stone-200 mb-6">
            <CardHeader>
              <CardTitle className="text-stone-900">DEAR MAN Steps</CardTitle>
              <CardDescription>
                Work through each step to build your communication script
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Stepper activeStep={activeStep} orientation="vertical">
                {DEAR_MAN_STEPS.map((step, index) => (
                  <Step key={step.key} completed={isStepComplete(index)}>
                    <StepLabel
                      onClick={() => handleStepClick(index)}
                      sx={{ cursor: 'pointer' }}
                      StepIconProps={{
                        sx: {
                          '&.Mui-active': { color: '#059669' },
                          '&.Mui-completed': { color: '#059669' },
                        }
                      }}
                    >
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-emerald-700">{step.letter}</span>
                        <span className="text-stone-900 font-medium">{step.title}</span>
                        {isStepComplete(index) && activeStep !== index && (
                          <Check className="h-4 w-4 text-emerald-600 ml-2" />
                        )}
                      </div>
                    </StepLabel>
                    <StepContent>
                      <div className="pt-2 pb-4">
                        <p className="text-sm text-stone-600 mb-3">{step.helper}</p>
                        <Textarea
                          value={sections[step.key as keyof DearManSection]}
                          onChange={(e) => updateSection(step.key as keyof DearManSection, e.target.value)}
                          placeholder={step.placeholder}
                          rows={3}
                          className="border-stone-200 mb-4"
                        />
                        <div className="flex gap-2">
                          {index > 0 && (
                            <Button
                              variant="outline"
                              onClick={handleBack}
                              className="border-stone-300"
                            >
                              Back
                            </Button>
                          )}
                          {index < DEAR_MAN_STEPS.length - 1 ? (
                            <Button
                              onClick={handleNext}
                              className="bg-emerald-600 hover:bg-emerald-700 text-white"
                            >
                              Continue
                            </Button>
                          ) : (
                            <Button
                              onClick={generateAIScript}
                              disabled={isGenerating || !canGenerateScript()}
                              className="bg-emerald-600 hover:bg-emerald-700 text-white"
                            >
                              {isGenerating ? (
                                <>
                                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                                  Generating...
                                </>
                              ) : (
                                <>
                                  <Sparkles className="h-4 w-4 mr-2" />
                                  Generate Script
                                </>
                              )}
                            </Button>
                          )}
                        </div>
                      </div>
                    </StepContent>
                  </Step>
                ))}
              </Stepper>

              {/* Generate Button (also available outside of stepper) */}
              {activeStep === DEAR_MAN_STEPS.length && !showScriptEditor && (
                <div className="mt-6 p-4 bg-stone-100 rounded-lg">
                  <p className="text-stone-700 mb-4">
                    Great job completing all the steps! Now generate your AI-powered script.
                  </p>
                  <Button
                    onClick={generateAIScript}
                    disabled={isGenerating || !canGenerateScript()}
                    className="w-full bg-emerald-600 hover:bg-emerald-700 text-white"
                    size="lg"
                  >
                    {isGenerating ? (
                      <>
                        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                        Generating Script...
                      </>
                    ) : (
                      <>
                        <Sparkles className="h-4 w-4 mr-2" />
                        Generate DEAR MAN Script
                      </>
                    )}
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Generated Script Editor */}
          {showScriptEditor && generatedScript && (
            <Card className="border-emerald-200 mb-6 bg-emerald-50/50">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Sparkles className="h-5 w-5 text-emerald-600" />
                    <CardTitle className="text-stone-900">Your Generated Script</CardTitle>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={copyToClipboard}
                      className="border-emerald-200 text-emerald-700 hover:bg-emerald-100"
                    >
                      {copied ? <Check className="h-4 w-4 mr-1" /> : <Copy className="h-4 w-4 mr-1" />}
                      {copied ? "Copied!" : "Copy"}
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={generateAIScript}
                      disabled={isGenerating}
                      className="border-emerald-200 text-emerald-700 hover:bg-emerald-100"
                    >
                      <Sparkles className="h-4 w-4 mr-1" />
                      Regenerate
                    </Button>
                  </div>
                </div>
                <CardDescription>
                  Edit the script below to personalize it further, then save when ready
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Textarea
                  value={generatedScript}
                  onChange={(e) => setGeneratedScript(e.target.value)}
                  rows={12}
                  className="border-emerald-200 bg-white font-mono text-sm"
                />
                <div className="mt-4 flex gap-3">
                  <Button
                    onClick={saveScript}
                    disabled={isSaving || !title.trim()}
                    className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white"
                    size="lg"
                  >
                    {isSaving ? (
                      <>
                        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                        Saving...
                      </>
                    ) : (
                      <>
                        <FileText className="h-4 w-4 mr-2" />
                        Save Script
                      </>
                    )}
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => {
                      setShowScriptEditor(false);
                      setGeneratedScript("");
                    }}
                    className="border-stone-300"
                  >
                    Cancel
                  </Button>
                </div>
                {!title.trim() && (
                  <p className="text-sm text-amber-600 mt-2">
                    Please add a title at the top before saving.
                  </p>
                )}
              </CardContent>
            </Card>
          )}

          {/* Saved Scripts Section */}
          {isLoading ? (
            <Card className="border-stone-200">
              <CardContent className="flex items-center justify-center py-8">
                <Loader2 className="h-6 w-6 animate-spin text-emerald-600" />
                <span className="ml-2 text-stone-600">Loading your scripts...</span>
              </CardContent>
            </Card>
          ) : scripts.length > 0 && (
            <Card className="border-stone-200">
              <CardHeader>
                <div className="flex items-center gap-2">
                  <Clock className="h-5 w-5 text-stone-500" />
                  <CardTitle className="text-stone-900">Your Saved Scripts</CardTitle>
                </div>
                <CardDescription>
                  Click on a script to expand and view its contents
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {scripts.map((script) => (
                    <SavedScriptCard
                      key={script.id}
                      script={script}
                      onMarkAsUsed={markAsUsed}
                      onDelete={deleteScript}
                    />
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Empty State */}
          {!isLoading && scripts.length === 0 && !showScriptEditor && (
            <Card className="border-stone-200 text-center py-8">
              <div className="w-16 h-16 bg-stone-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <FileText className="h-8 w-8 text-stone-400" />
              </div>
              <h3 className="text-lg font-medium text-stone-900 mb-2">No scripts yet</h3>
              <p className="text-stone-600 max-w-md mx-auto">
                Complete the steps above to create your first DEAR MAN script and improve your communication skills.
              </p>
            </Card>
          )}
        </div>
      </div>
    </ThemeProvider>
  );
}
