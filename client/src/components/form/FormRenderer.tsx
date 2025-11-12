// client/src/components/form/FormRenderer.tsx
import React from "react";
import { useCRM, useLookupOptions } from "@/state/crmStore";
import type { FieldDef } from "@/state/crmStore";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";

type Props = {
  fields: FieldDef[];
  value: Record<string, any>;
  onChange: (next: Record<string, any>) => void;
  columns?: 1 | 2 | 3;
};

export default function FormRenderer({ fields, value, onChange, columns = 1 }: Props) {
  // subscribe so the form re-renders when lookup options change
  useCRM();

  const grid =
    columns === 3 ? "grid-cols-1 md:grid-cols-3" :
    columns === 2 ? "grid-cols-1 md:grid-cols-2" :
    "grid-cols-1";

  const setVal = (id: string, v: any) => onChange({ ...value, [id]: v });

  return (
    <div className={`grid ${grid} gap-4`}>
      {fields.map((f) => {
        const id = f.id;
        const v = value[id];

        if (f.type === "select") {
          const lookupOptions = useLookupOptions(f.lookupId);
          const options = (lookupOptions.length
            ? lookupOptions.map((o) => ({ label: o, value: o }))
            : f.options || []
          );

          return (
            <div key={id} className="grid gap-1">
              <Label htmlFor={id}>
                {f.label} {f.required ? <span className="text-destructive">*</span> : null}
              </Label>
              <Select
                value={v ?? ""}
                onValueChange={(val) => setVal(id, val)}
              >
                <SelectTrigger id={id}>
                  <SelectValue placeholder={f.placeholder || "Select..."} />
                </SelectTrigger>
                <SelectContent>
                  {options.map((o) => (
                    <SelectItem key={o.value ?? o.label} value={(o.value ?? o.label) as string}>
                      {o.label ?? o.value}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          );
        }

        if (f.type === "textarea") {
          return (
            <div key={id} className="grid gap-1">
              <Label htmlFor={id}>{f.label}</Label>
              <Textarea
                id={id}
                placeholder={f.placeholder}
                value={v ?? ""}
                onChange={(e) => setVal(id, e.target.value)}
              />
            </div>
          );
        }

        if (f.type === "checkbox") {
          return (
            <div key={id} className="flex items-center gap-2">
              <Checkbox
                id={id}
                checked={!!v}
                onCheckedChange={(checked) => setVal(id, !!checked)}
              />
              <Label htmlFor={id}>{f.label}</Label>
            </div>
          );
        }

        // text/number/email/tel/date/time -> use <Input>
        const htmlType =
          f.type === "number" ? "number" :
          f.type === "email" ? "email" :
          f.type === "tel" ? "tel" :
          f.type === "date" ? "date" :
          f.type === "time" ? "time" : "text";

        return (
          <div key={id} className="grid gap-1">
            <Label htmlFor={id}>
              {f.label} {f.required ? <span className="text-destructive">*</span> : null}
            </Label>
            <Input
              id={id}
              type={htmlType}
              placeholder={f.placeholder}
              value={v ?? ""}
              onChange={(e) => setVal(id, e.target.value)}
            />
          </div>
        );
      })}
    </div>
  );
}
