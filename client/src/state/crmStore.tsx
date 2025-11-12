// client/src/state/crmStore.tsx
import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import * as FIELD from "@/config/fields";

/** ===== Entities ===== */
type Entity = "accounts" | "contacts" | "opportunities" | "leads" | "products";

/** ===== Field types ===== */
export type FieldOption = { label: string; value?: string };
export type FieldDef = {
  id: string;
  label: string;
  type:
    | "text"
    | "textarea"
    | "number"
    | "email"
    | "tel"
    | "select"
    | "date"
    | "time"
    | "checkbox";
  required?: boolean;
  defaultValue?: any;
  placeholder?: string;
  /** If set, this select pulls options from Lookup Management (by category id). */
  lookupId?: string;
  /** Fallback: static options (used when lookupId is not set). */
  options?: FieldOption[];
};

/** ===== Lookup category ===== */
export type LookupCategory = {
  id: string;
  name: string;
  description?: string;
  options: string[];
};

/** ===== CRM state & actions ===== */
type CRMState = {
  salesReps: any[];
  opportunities: any[];
  customFields: Record<Entity, FieldDef[]>;
  lookupCategories: LookupCategory[];
};

type CRMActions = {
  // Sales / Opportunities
  setQuota: (repId: string, quota: number) => void;
  addOpportunity: (opp: any) => void;
  closeOpportunityWon: (opportunityId: string) => void;

  // Custom fields
  setFields: (entity: Entity, fields: FieldDef[]) => void;
  addField: (entity: Entity, field: FieldDef) => void;
  updateField: (entity: Entity, fieldId: string, patch: Partial<FieldDef>) => void;
  deleteField: (entity: Entity, fieldId: string) => void;
  moveField: (entity: Entity, from: number, to: number) => void;

  // Lookup categories
  addLookupCategory: (c: LookupCategory) => void;
  updateLookupCategory: (id: string, patch: Partial<LookupCategory>) => void;
  deleteLookupCategory: (id: string) => void;
  addLookupOption: (categoryId: string, value: string) => void;
  deleteLookupOption: (categoryId: string, value: string) => void;
};

const CRMContext = createContext<{ state: CRMState; actions: CRMActions } | null>(null);

/** ===== Seeds / helpers ===== */
const LS_FIELDS_KEY = "customFields.v1";
const LS_LOOKUPS_KEY = "lookupCategories.v1";

const seedCustomFields: Record<Entity, FieldDef[]> = {
  accounts: ((FIELD as any).ACCOUNT_FIELDS ?? []) as FieldDef[],
  contacts: ((FIELD as any).CONTACT_FIELDS ?? []) as FieldDef[],
  opportunities: ((FIELD as any).OPPORTUNITY_FIELDS ?? []) as FieldDef[],
  leads: ((FIELD as any).LEAD_FIELDS ?? []) as FieldDef[],
  products: ((FIELD as any).PRODUCT_FIELDS ?? []) as FieldDef[],
};

const seedLookups: LookupCategory[] = [
  {
    id: "lkp-industries",
    name: "Industries",
    description: "Standard industry list",
    options: ["Technology", "Financial Services", "Logistics", "Healthcare", "Retail"],
  },
  {
    id: "lkp-service-lines",
    name: "Service Lines",
    description: "Delivery catalog",
    options: ["Modern Work", "Cloud Services", "Security", "Data & AI", "Infrastructure"],
  },
];

export const CRMProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [salesReps, setSalesReps] = useState<any[]>([
    { repId: "REP-001", name: "Sarah Johnson", email: "sarah@company.com", quota: 500000, achieved: 425000 },
    { repId: "REP-002", name: "Michael Chen", email: "michael@company.com", quota: 650000, achieved: 520000 },
  ]);

  const [opportunities, setOpportunities] = useState<any[]>([]);

  const [customFields, setCustomFields] = useState<Record<Entity, FieldDef[]>>(() => {
    try {
      const raw = localStorage.getItem(LS_FIELDS_KEY);
      const saved = raw ? (JSON.parse(raw) as Partial<Record<Entity, FieldDef[]>>) : {};
      return {
        accounts: saved.accounts ?? seedCustomFields.accounts,
        contacts: saved.contacts ?? seedCustomFields.contacts,
        opportunities: saved.opportunities ?? seedCustomFields.opportunities,
        leads: saved.leads ?? seedCustomFields.leads,
        products: saved.products ?? seedCustomFields.products,
      };
    } catch {
      return seedCustomFields;
    }
  });

  const [lookupCategories, setLookupCategories] = useState<LookupCategory[]>(() => {
    try {
      const raw = localStorage.getItem(LS_LOOKUPS_KEY);
      const saved = raw ? (JSON.parse(raw) as LookupCategory[]) : null;
      return Array.isArray(saved) ? saved : seedLookups;
    } catch {
      return seedLookups;
    }
  });

  // Persist
  useEffect(() => {
    localStorage.setItem(LS_FIELDS_KEY, JSON.stringify(customFields));
  }, [customFields]);

  useEffect(() => {
    localStorage.setItem(LS_LOOKUPS_KEY, JSON.stringify(lookupCategories));
  }, [lookupCategories]);

  const actions: CRMActions = {
    // Sales / Opps
    setQuota: (repId, quota) => setSalesReps((prev) => prev.map((r) => (r.repId === repId ? { ...r, quota } : r))),
    addOpportunity: (opp) =>
      setOpportunities((prev) => {
        const exists = prev.some((o) => o.opportunityId === opp.opportunityId);
        return exists ? prev.map((o) => (o.opportunityId === opp.opportunityId ? opp : o)) : [opp, ...prev];
      }),
    closeOpportunityWon: (opportunityId) =>
      setOpportunities((prev) =>
        prev.map((o) => (o.opportunityId === opportunityId ? { ...o, stage: "Closed Won", probability: 100 } : o))
      ),

    // Custom fields
    setFields: (entity, fields) => setCustomFields((prev) => ({ ...prev, [entity]: [...fields] })),
    addField: (entity, field) => setCustomFields((prev) => ({ ...prev, [entity]: [...prev[entity], field] })),
    updateField: (entity, fieldId, patch) =>
      setCustomFields((prev) => ({
        ...prev,
        [entity]: prev[entity].map((f) => (f.id === fieldId ? { ...f, ...patch } : f)),
      })),
    deleteField: (entity, fieldId) =>
      setCustomFields((prev) => ({ ...prev, [entity]: prev[entity].filter((f) => f.id !== fieldId) })),
    moveField: (entity, from, to) =>
      setCustomFields((prev) => {
        const arr = [...prev[entity]];
        const [item] = arr.splice(from, 1);
        arr.splice(to, 0, item);
        return { ...prev, [entity]: arr };
      }),

    // Lookups
    addLookupCategory: (c) => setLookupCategories((prev) => [{ ...c }, ...prev]),
    updateLookupCategory: (id, patch) =>
      setLookupCategories((prev) => prev.map((c) => (c.id === id ? { ...c, ...patch } : c))),
    deleteLookupCategory: (id) => setLookupCategories((prev) => prev.filter((c) => c.id !== id)),
    addLookupOption: (categoryId, value) =>
      setLookupCategories((prev) =>
        prev.map((c) =>
          c.id === categoryId && value.trim()
            ? { ...c, options: Array.from(new Set([...(c.options || []), value.trim()])) }
            : c
        )
      ),
    deleteLookupOption: (categoryId, value) =>
      setLookupCategories((prev) =>
        prev.map((c) => (c.id === categoryId ? { ...c, options: (c.options || []).filter((o) => o !== value) } : c))
      ),
  };

  const value = useMemo(
    () => ({ state: { salesReps, opportunities, customFields, lookupCategories }, actions }),
    [salesReps, opportunities, customFields, lookupCategories]
  );

  return <CRMContext.Provider value={value}>{children}</CRMContext.Provider>;
};

/** ===== Hooks ===== */
export const useCRM = () => {
  const ctx = useContext(CRMContext);
  if (!ctx) throw new Error("useCRM must be used within CRMProvider");
  return ctx;
};

// Returns the field definitions for the given entity
export const useFields = (entity: Entity): FieldDef[] => {
  const {
    state: { customFields },
  } = useCRM();
  return customFields[entity] ?? [];
};

// Optional: get options for a lookup category id
export const useLookupOptions = (lookupId?: string): string[] => {
  const {
    state: { lookupCategories },
  } = useCRM();
  if (!lookupId) return [];
  return lookupCategories.find((c) => c.id === lookupId)?.options ?? [];
};
