"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, Plus, Trash2, Edit, User, Users, Briefcase, Heart, UserCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";

interface BoundaryAudit {
  id: string;
  name: string;
  relationshipType: string;
  status: "appropriate" | "too-loose" | "too-rigid";
  boundaries: {
    time: { checked: boolean; notes: string };
    emotional: { checked: boolean; notes: string };
    physical: { checked: boolean; notes: string };
    material: { checked: boolean; notes: string };
    digital: { checked: boolean; notes: string };
  };
  actionItems: string;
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
  const [audits, setAudits] = useState<BoundaryAudit[]>([]);
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [editingAudit, setEditingAudit] = useState<BoundaryAudit | null>(null);

  const [name, setName] = useState("");
  const [relationshipType, setRelationshipType] = useState("");
  const [status, setStatus] = useState<"appropriate" | "too-loose" | "too-rigid">("appropriate");
  const [boundaries, setBoundaries] = useState<BoundaryAudit["boundaries"]>({
    time: { checked: false, notes: "" },
    emotional: { checked: false, notes: "" },
    physical: { checked: false, notes: "" },
    material: { checked: false, notes: "" },
    digital: { checked: false, notes: "" },
  });
  const [actionItems, setActionItems] = useState("");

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
    setEditingAudit(null);
  };

  const saveAudit = () => {
    if (!name.trim() || !relationshipType) return;

    const audit: BoundaryAudit = {
      id: editingAudit?.id || crypto.randomUUID(),
      name,
      relationshipType,
      status,
      boundaries,
      actionItems,
    };

    if (editingAudit) {
      setAudits(audits.map((a) => (a.id === editingAudit.id ? audit : a)));
    } else {
      setAudits([...audits, audit]);
    }

    resetForm();
    setIsAddOpen(false);
  };

  const startEdit = (audit: BoundaryAudit) => {
    setEditingAudit(audit);
    setName(audit.name);
    setRelationshipType(audit.relationshipType);
    setStatus(audit.status);
    setBoundaries(audit.boundaries);
    setActionItems(audit.actionItems);
    setIsAddOpen(true);
  };

  const deleteAudit = (id: string) => {
    setAudits(audits.filter((a) => a.id !== id));
  };

  const updateBoundary = (key: keyof BoundaryAudit["boundaries"], field: "checked" | "notes", value: boolean | string) => {
    setBoundaries({
      ...boundaries,
      [key]: { ...boundaries[key], [field]: value },
    });
  };

  const getStatusCounts = () => ({
    appropriate: audits.filter((a) => a.status === "appropriate").length,
    tooLoose: audits.filter((a) => a.status === "too-loose").length,
    tooRigid: audits.filter((a) => a.status === "too-rigid").length,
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
                <DialogTitle>{editingAudit ? "Edit" : "Add"} Person</DialogTitle>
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

                <Button onClick={saveAudit} className="w-full bg-emerald-600 hover:bg-emerald-700 text-white">
                  {editingAudit ? "Update" : "Add"} Person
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

        {audits.length === 0 ? (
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
              const relType = RELATIONSHIP_TYPES.find((t) => t.value === audit.relationshipType);
              const Icon = relType?.icon || User;
              return (
                <Card
                  key={audit.id}
                  className={`border-stone-200 border-l-4 ${
                    audit.status === "appropriate"
                      ? "border-l-emerald-500"
                      : audit.status === "too-loose"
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
                          <p className="font-medium text-stone-900">{audit.name}</p>
                          <p className="text-sm text-stone-500">{relType?.label}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        {getStatusBadge(audit.status)}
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
