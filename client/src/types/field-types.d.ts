// Ensures FieldDef / FieldOption types always exist and match the arrays
declare module "@/config/fields" {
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
    options?: FieldOption[];
  };

  // These arrays already exist in your repo; this just gives them types.
  export const ACCOUNT_FIELDS: FieldDef[];
  export const CONTACT_FIELDS: FieldDef[];
  export const OPPORTUNITY_FIELDS: FieldDef[];
  export const LEAD_FIELDS: FieldDef[];
  export const PRODUCT_FIELDS: FieldDef[];
}
