import { useState, useCallback, useEffect } from 'react';
import { createDearManScript, getDearManScripts, updateDearManScript, deleteDearManScript, logActivity } from '@/hooks/use-entries';

export interface DearManSection {
  describe: string;
  express: string;
  assert: string;
  reinforce: string;
  mindful: string;
  appearConfident: string;
  negotiate: string;
}

export interface DearManScript {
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
  generated_script: string | null;
  created_at: string;
  used: boolean;
  used_at: string | null;
}

export interface UseDearManReturn {
  scripts: DearManScript[];
  isLoading: boolean;
  isSaving: boolean;
  createScript: (title: string, context: string, sections: DearManSection, generatedScript?: string) => Promise<DearManScript>;
  updateScript: (id: string, updates: Partial<DearManScript>) => Promise<void>;
  deleteScript: (id: string) => Promise<void>;
  markAsUsed: (id: string) => Promise<void>;
  refreshScripts: () => Promise<void>;
}

export function useDearMan(): UseDearManReturn {
  const [scripts, setScripts] = useState<DearManScript[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  const refreshScripts = useCallback(async () => {
    setIsLoading(true);
    try {
      const data = await getDearManScripts();
      setScripts(data);
    } catch (error) {
      console.error('Failed to fetch scripts:', error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const createScript = useCallback(async (
    title: string, 
    context: string, 
    sections: DearManSection,
    generatedScript?: string
  ): Promise<DearManScript> => {
    console.log('createScript called with:', { title, context, sections, generatedScript });
    setIsSaving(true);
    const tempId = `temp-${Date.now()}`;
    const tempScript: DearManScript = {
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
      generated_script: generatedScript || null,
      created_at: new Date().toISOString(),
      used: false,
      used_at: null,
    };

    console.log('Temp script created:', tempScript);

    // Optimistic update
    setScripts(prev => [tempScript, ...prev]);

    try {
      console.log('Calling createDearManScript with:', {
        title: title || "Untitled Script",
        situation_context: context || undefined,
        describe_text: sections.describe || undefined,
        express_text: sections.express || undefined,
        assert_text: sections.assert || undefined,
        reinforce_text: sections.reinforce || undefined,
        mindful_notes: sections.mindful || undefined,
        appear_confident: sections.appearConfident || undefined,
        negotiate_text: sections.negotiate || undefined,
        generated_script: generatedScript || undefined,
      });
      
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
        generated_script: generatedScript || undefined,
      });

      // Replace temp with real entry
      setScripts(prev => prev.map(s => s.id === tempId ? result : s));

      // Log activity for streak tracking (non-blocking - don't await)
      logActivity('interpersonal', 'dear-man').catch(err => {
        console.warn('Failed to log activity (non-critical):', err);
      });

      setIsSaving(false);
      return result;
    } catch (error) {
      console.error('Failed to save script:', error);
      // Rollback
      setScripts(prev => prev.filter(s => s.id !== tempId));
      setIsSaving(false);
      throw error;
    }
  }, []);

  const updateScript = useCallback(async (id: string, updates: Partial<DearManScript>) => {
    const previousScripts = [...scripts];
    
    // Optimistic update
    setScripts(scripts.map((s) => (s.id === id ? { ...s, ...updates } : s)));

    try {
      await updateDearManScript(id, updates);
    } catch (error) {
      console.error('Failed to update script:', error);
      // Rollback
      setScripts(previousScripts);
      throw error;
    }
  }, [scripts]);

  const markAsUsed = useCallback(async (id: string) => {
    const previousScripts = [...scripts];
    
    // Optimistic update
    setScripts(scripts.map((s) => 
      s.id === id 
        ? { ...s, used: true, used_at: new Date().toISOString() } 
        : s
    ));

    try {
      await updateDearManScript(id, { 
        used: true, 
        used_at: new Date().toISOString() 
      });
    } catch (error) {
      console.error('Failed to mark as used:', error);
      // Rollback
      setScripts(previousScripts);
      throw error;
    }
  }, [scripts]);

  const deleteScript = useCallback(async (id: string) => {
    const previousScripts = [...scripts];
    
    // Optimistic update
    setScripts(scripts.filter(s => s.id !== id));

    try {
      await deleteDearManScript(id);
    } catch (error) {
      console.error('Failed to delete script:', error);
      // Rollback
      setScripts(previousScripts);
      throw error;
    }
  }, [scripts]);

  // Initial load
  useEffect(() => {
    if (isLoading && scripts.length === 0) {
      refreshScripts();
    }
  }, [isLoading, scripts.length, refreshScripts]);

  return {
    scripts,
    isLoading,
    isSaving,
    createScript,
    updateScript,
    deleteScript,
    markAsUsed,
    refreshScripts,
  };
}