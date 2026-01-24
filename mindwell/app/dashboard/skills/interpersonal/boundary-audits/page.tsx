"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { ArrowLeft, Plus, Trash2, Edit, User, Users, Briefcase, Heart, UserCircle, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import {
  createBoundaryAudit,
  getBoundaryAudits,
  updateBoundaryAudit,
  deleteBoundaryAudit,
  logActivity,
} from "@/hooks/use-entries";

interface BoundaryAuditEntry {
  id: string;
  person_name: string;
  relationship_type: string | null;
  boundary_status: string;
  specific_boundaries: string[] | null;
  action_items: string[] | null;
  created_at: string;
}

// Local form state uses different structure for boundaries
interface BoundaryFormState {
  time: { checked: boolean; notes: string };
  emotional: { checked: boolean; notes: string };
  physical: { checked: boolean; notes: string };
  material: { checked: boolean; notes: string };
  digital: { checked: boolean; notes: string };
}

const RELATIONSHIP_TYPES = [
  { value: "family", label: "Family", icon: Users },
  { value: "friend", label: "Friend", icon: User },
  { value: "coworker", label: "Coworker", icon: Briefcase },
  { value: "romantic", label: "Romantic Partner", icon: Heart },
  { value: "acquaintance", label: "Acquaintance", icon: UserCircle },
  { value: "other", label: "Other", icon: User },
];

const BOUNDARY_TYPES = [
  { key: "time", label: "Time Boundaries", description: "How much time you spend together" },
  { key: "emotional", label: "Emotional Boundaries", description: "Sharing feelings and support" },
  { key: "physical", label: "Physical Boundaries", description: "Personal space and touch" },
  { key: "material", label: "Material/Financial", description: "Sharing money or possessions" },
  { key: "digital", label: "Digital Boundaries", description: "Online and phone communication" },
] as const;

const STATUS_OPTIONS = [
  { value: "appropriate", label: "Appropriate", color: "bg-emerald-500" },
  { value: "too-loose", label: "Too Loose", color: "bg-amber-500" },
  { value: "too-rigid", label: "Too Rigid", color: "bg-red-500" },
];

const getStatusBadge = (status: string) => {
  const option = STATUS_OPTIONS.find((o) => o.value === status);
  return option ? (
    <Badge className={`${option.color} text-white`}>{option.label}</Badge>
  ) : null;
};

export default function BoundaryAuditsPage() {
  const [audits, setAudits] = useState<BoundaryAuditEntry[]>([]);
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [editingAuditId, setEditingAuditId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  const [name, setName] = useState("");
  const [relationshipType, setRelationshipType] = useState("");
  const [status, setStatus] = useState<"appropriate" | "too-loose" | "too-rigid">("appropriate");
  const [boundaries, setBoundaries] = useState<BoundaryFormState>({
    time: { checked: false, notes: "" },
    emotional: { checked: false, notes: "" },
    physical: { checked: false, notes: "" },
    material: { checked: false, notes: "" },
    digital: { checked: false, notes: "" },
  });
  const [actionItems, setActionItems] = useState("");

  // Fetch audits on mount
  useEffect(() => {
    async function fetchAudits() {
      try {
        const data = await getBoundaryAudits();
        setAudits(data);
      } catch (error) {
        console.error('Failed to fetch boundary audits:', error);
      } finally {
        setIsLoading(false);
      }
    }
    fetchAudits();
  }, []);

  // Helper to convert form boundaries to array for DB
  const boundariesToArray = (): string[] => {
    return Object.entries(boundaries)
      .filter(([_, val]) => val.checked)
      .map(([key, val]) => val.notes ? `${key}: ${val.notes}` : key);
  };

  // Helper to convert DB array back to form state
  const arrayToBoundaries = (arr: string[] | null): BoundaryFormState => {
    const result: BoundaryFormState = {
      time: { checked: false, notes: "" },
      emotional: { checked: false, notes: "" },
      physical: { checked: false, notes: "" },
      material: { checked: false, notes: "" },
      digital: { checked: false, notes: "" },
    };
    if (!arr) return result;
    
    arr.forEach(item => {
      const [key, ...noteParts] = item.split(': ');
      const boundaryKey = key as keyof BoundaryFormState;
      if (result[boundaryKey]) {
        result[boundaryKey] = { checked: true, notes: noteParts.join(': ') };
      }
    });
    return result;
  };

  const resetForm = () => {
    setName("");
    setRelationshipType("");
    setStatus("appropriate");
    setBoundaries({
      time: { checked: false, notes: "" },
      emotional: { checked: false, notes: "" },
      physical: { checked: false, notes: "" },
      material: { checked: false, notes: "" },
      digital: { checked: false, notes: "" },
    });
    setActionItems("");
    setEditingAuditId(null);
  };

  const saveAudit = async () => {
    if (!name.trim() || !relationshipType) return;

    setIsSaving(true);
    const specificBoundaries = boundariesToArray();
    const actionItemsArray = actionItems.trim() ? [actionItems.trim()] : [];

    if (editingAuditId) {
      // Update existing
      const previousAudits = [...audits];
      const updatedAudit: BoundaryAuditEntry = {
        id: editingAuditId,
        person_name: name,
        relationship_type: relationshipType,
        boundary_status: status,
        specific_boundaries: specificBoundaries,
        action_items: actionItemsArray,
        created_at: audits.find(a => a.id === editingAuditId)?.created_at || new Date().toISOString(),
      };

      // Optimistic update
      setAudits(audits.map(a => a.id === editingAuditId ? updatedAudit : a));

      try {
        await updateBoundaryAudit(editingAuditId, {
          person_name: name,
          relationship_type: relationshipType,
          boundary_status: status,
          specific_boundaries: specificBoundaries,
          action_items: actionItemsArray,
        });
        resetForm();
        setIsAddOpen(false);
      } catch (error) {
        console.error('Failed to update audit:', error);
        setAudits(previousAudits);
      }
    } else {
      // Create new
      const tempId = `temp-${Date.now()}`;
      const tempAudit: BoundaryAuditEntry = {
        id: tempId,
        person_name: name,
        relationship_type: relationshipType,
        boundary_status: status,
        specific_boundaries: specificBoundaries,
        action_items: actionItemsArray,
        created_at: new Date().toISOString(),
      };

      // Optimistic update
      setAudits(prev => [...prev, tempAudit]);

      try {
        const result = await createBoundaryAudit({
          person_name: name,
          relationship_type: relationshipType,
          boundary_status: status,
          specific_boundaries: specificBoundaries,
          action_items: actionItemsArray,
        });

        // Replace temp with real entry
        setAudits(prev => prev.map(a => a.id === tempId ? result : a));

        // Log activity for streak tracking
        await logActivity('interpersonal', 'boundary-audits');

        resetForm();
        setIsAddOpen(false);
      } catch (error) {
        console.error('Failed to create audit:', error);
        setAudits(prev => prev.filter(a => a.id !== tempId));
      }
    }

    setIsSaving(false);
  };

  const startEdit = (audit: BoundaryAuditEntry) => {
    setEditingAuditId(audit.id);
    setName(audit.person_name);
    setRelationshipType(audit.relationship_type || "");
    setStatus(audit.boundary_status as "appropriate" | "too-loose" | "too-rigid");
    setBoundaries(arrayToBoundaries(audit.specific_boundaries));
    setActionItems(audit.action_items?.join('\n') || "");
    setIsAddOpen(true);
  };

  const deleteAudit = async (id: string) => {
    const previousAudits = [...audits];
    
    // Optimistic update
    setAudits(audits.filter(a => a.id !== id));

    try {
      await deleteBoundaryAudit(id);
    } catch (error) {
      console.error('Failed to delete audit:', error);
      setAudits(previousAudits);
    }
  };

  const updateBoundary = (key: keyof BoundaryFormState, field: "checked" | "notes", value: boolean | string) => {
    setBoundaries({
      ...boundaries,
      [key]: { ...boundaries[key], [field]: value },
    });
  };

  const getStatusCounts = () => ({
    appropriate: audits.filter((a) => a.boundary_status === "appropriate").length,
    tooLoose: audits.filter((a) => a.boundary_status === "too-loose").length,
    tooRigid: audits.filter((a) => a.boundary_status === "too-rigid").length,
  });

  const counts = getStatusCounts();

  return (
    <div className="min-h-screen bg-stone-50">
      <div className="max-w-4xl mx-auto p-6">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-4">
            <Link href="/dashboard/skills/interpersonal">
              <Button variant="ghost" size="icon" className="bg-transparent">
                <ArrowLeft className="h-5 w-5" />
              </Button>
            </Link>
            <div>
              <h1 className="text-2xl font-semibold text-stone-900">Boundary Audits</h1>
              <p className="text-stone-600 text-sm">Assess boundaries with people in your life</p>
            </div>
          </div>
          <Dialog open={isAddOpen} onOpenChange={(open) => { setIsAddOpen(open); if (!open) resetForm(); }}>
            <DialogTrigger asChild>
              <Button className="bg-emerald-600 hover:bg-emerald-700 text-white">
                <Plus className="h-4 w-4 mr-2" />
                Add Person
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>{editingAuditId ? "Edit" : "Add"} Person</DialogTitle>
                <DialogDescription>Assess your boundaries with this person</DialogDescription>
              </DialogHeader>
              <div className="space-y-4 pt-4">
                <div>
                  <label className="block text-sm font-medium text-stone-700 mb-2">Name</label>
                  <Input
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Person's name"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-stone-700 mb-2">Relationship Type</label>
                  <Select value={relationshipType} onValueChange={setRelationshipType}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select relationship type" />
                    </SelectTrigger>
                    <SelectContent>
                      {RELATIONSHIP_TYPES.map((type) => (
                        <SelectItem key={type.value} value={type.value}>
                          {type.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-stone-700 mb-2">Boundary Status</label>
                  <Select value={status} onValueChange={(v) => setStatus(v as typeof status)}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {STATUS_OPTIONS.map((option) => (
                        <SelectItem key={option.value} value={option.value}>
                          {option.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-stone-700 mb-3">Specific Boundaries</label>
                  <div className="space-y-3">
                    {BOUNDARY_TYPES.map((type) => (
                      <div key={type.key} className="border border-stone-200 rounded-lg p-3">
                        <div className="flex items-center gap-2 mb-2">
                          <Checkbox
                            id={type.key}
                            checked={boundaries[type.key].checked}
                            onCheckedChange={(checked) => updateBoundary(type.key, "checked", checked as boolean)}
                          />
                          <label htmlFor={type.key} className="text-sm font-medium text-stone-700 cursor-pointer">
                            {type.label}
                          </label>
                        </div>
                        <p className="text-xs text-stone-500 mb-2">{type.description}</p>
                        {boundaries[type.key].checked && (
                          <Input
                            value={boundaries[type.key].notes}
                            onChange={(e) => updateBoundary(type.key, "notes", e.target.value)}
                            placeholder="Notes about this boundary..."
                            className="text-sm"
                          />
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-stone-700 mb-2">Action Items</label>
                  <Textarea
                    value={actionItems}
                    onChange={(e) => setActionItems(e.target.value)}
                    placeholder="What changes could improve this relationship?"
                    rows={3}
                  />
                </div>

                <Button onClick={saveAudit} disabled={isSaving} className="w-full bg-emerald-600 hover:bg-emerald-700 text-white">
                  {isSaving ? (
                    <>
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      Saving...
                    </>
                  ) : (
                    `${editingAuditId ? "Update" : "Add"} Person`
                  )}
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        {audits.length > 0 && (
          <div className="grid grid-cols-3 gap-4 mb-6">
            <Card className="border-stone-200 border-l-4 border-l-emerald-500">
              <CardContent className="pt-4">
                <p className="text-2xl font-bold text-stone-900">{counts.appropriate}</p>
                <p className="text-sm text-stone-500">Appropriate</p>
              </CardContent>
            </Card>
            <Card className="border-stone-200 border-l-4 border-l-amber-500">
              <CardContent className="pt-4">
                <p className="text-2xl font-bold text-stone-900">{counts.tooLoose}</p>
                <p className="text-sm text-stone-500">Too Loose</p>
              </CardContent>
            </Card>
            <Card className="border-stone-200 border-l-4 border-l-red-500">
              <CardContent className="pt-4">
                <p className="text-2xl font-bold text-stone-900">{counts.tooRigid}</p>
                <p className="text-sm text-stone-500">Too Rigid</p>
              </CardContent>
            </Card>
          </div>
        )}

        {isLoading ? (
          <Card className="border-stone-200">
            <CardContent className="flex items-center justify-center py-12">
              <Loader2 className="h-6 w-6 animate-spin text-emerald-600" />
              <span className="ml-2 text-stone-600">Loading audits...</span>
            </CardContent>
          </Card>
        ) : audits.length === 0 ? (
          <Card className="border-stone-200 border-dashed">
            <CardContent className="pt-12 pb-12 text-center">
              <Users className="h-12 w-12 text-stone-300 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-stone-700 mb-2">No Boundary Audits Yet</h3>
              <p className="text-stone-500 mb-4">Add people from your life to assess your boundaries.</p>
              <Button onClick={() => setIsAddOpen(true)} className="bg-emerald-600 hover:bg-emerald-700 text-white">
                <Plus className="h-4 w-4 mr-2" />
                Add Your First Person
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-3">
            {audits.map((audit) => {
              const relType = RELATIONSHIP_TYPES.find((t) => t.value === audit.relationship_type);
              const Icon = relType?.icon || User;
              return (
                <Card
                  key={audit.id}
                  className={`border-stone-200 border-l-4 ${
                    audit.boundary_status === "appropriate"
                      ? "border-l-emerald-500"
                      : audit.boundary_status === "too-loose"
                      ? "border-l-amber-500"
                      : "border-l-red-500"
                  }`}
                >
                  <CardContent className="pt-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-stone-100 rounded-full flex items-center justify-center">
                          <Icon className="h-5 w-5 text-stone-600" />
                        </div>
                        <div>
                          <p className="font-medium text-stone-900">{audit.person_name}</p>
                          <p className="text-sm text-stone-500">{relType?.label}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        {getStatusBadge(audit.boundary_status)}
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => startEdit(audit)}
                          className="bg-transparent"
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => deleteAudit(audit.id)}
                          className="bg-transparent text-stone-400 hover:text-red-500"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
