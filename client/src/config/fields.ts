// client/src/config/fields.ts

// Options for <select>. Value is optional; label will be used if value is omitted.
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
  placeholder?: string;

  /**
   * If set, this select’s options will come from Lookup Management
   * (category id). If the category is empty/missing, `options` below
   * will be used as fallback.
   */
  lookupId?: string;

  // Fallback static options (used when no lookupId, or lookup empty).
  options?: FieldOption[];

  defaultValue?: any;
};

/* =========================
   Accounts
   ========================= */
export const ACCOUNT_FIELDS: FieldDef[] = [
  {
    id: "accountName",
    label: "Account Name",
    type: "text",
    required: true,
    placeholder: "e.g., Contoso Ltd.",
  },
  {
    id: "owner",
    label: "Owner",
    type: "select",
    lookupId: "lkp-owners",
    required: true,
    options: [
      { label: "Sarah Johnson" },
      { label: "Mike Chen" },
      { label: "Emily Rodriguez" },
    ],
  },
  {
    id: "industry",
    label: "Industry",
    type: "select",
    lookupId: "lkp-industries", // <-- live from Lookup
    options: [
      { label: "Technology" },
      { label: "Logistics" },
      { label: "Financial Services" },
      { label: "Manufacturing" },
    ],
  },
  {
    id: "employees",
    label: "Employees",
    type: "text", // keep text so ranges like "100–250" are valid
    placeholder: "e.g., 100–250",
  },
  {
    id: "revenue",
    label: "Revenue (USD)",
    type: "number",
    placeholder: "e.g., 1250000",
  },
  {
    id: "health",
    label: "Health",
    type: "select",
    lookupId: "lkp-account-health",
    options: [{ label: "Healthy" }, { label: "At Risk" }],
    defaultValue: "Healthy",
  },
  {
    id: "notes",
    label: "Notes",
    type: "textarea",
    placeholder: "Context, relationships, risks…",
  },
];

/* =========================
   Contacts
   ========================= */
export const CONTACT_FIELDS: FieldDef[] = [
  {
    id: "fullName",
    label: "Full Name",
    type: "text",
    required: true,
    placeholder: "e.g., Jane Smith",
  },
  {
    id: "email",
    label: "Email",
    type: "email",
    required: true,
    placeholder: "name@company.com",
  },
  { id: "phone", label: "Phone", type: "tel", placeholder: "+63 9xx xxx xxxx" },
  {
    id: "accountName",
    label: "Account",
    type: "text",
    placeholder: "e.g., Contoso Ltd.",
  },
  {
    id: "title",
    label: "Title/Role",
    type: "text",
    placeholder: "e.g., IT Manager",
  },
  {
    id: "owner",
    label: "Owner",
    type: "select",
    lookupId: "lkp-owners",
    options: [
      { label: "Sarah Johnson" },
      { label: "Mike Chen" },
      { label: "Emily Rodriguez" },
    ],
  },
  {
    id: "notes",
    label: "Notes",
    type: "textarea",
    placeholder: "Context, relationships, risks…",
  },
];

/* =========================
   Leads
   ========================= */
export const LEAD_FIELDS: FieldDef[] = [
  { id: "fullName", label: "Full Name", type: "text", required: true, placeholder: "e.g., Juan Dela Cruz" },
  { id: "email", label: "Email", type: "email", placeholder: "name@company.com" },
  { id: "phone", label: "Phone", type: "tel", placeholder: "+63 9xx xxx xxxx" },
  { id: "company", label: "Company", type: "text", placeholder: "e.g., Contoso Ltd." },
  { id: "title", label: "Title/Role", type: "text", placeholder: "e.g., IT Manager" },
  {
    id: "source",
    label: "Source",
    type: "select",
    lookupId: "lkp-lead-sources",
    options: [
      { label: "Website" },
      { label: "Referral" },
      { label: "Event" },
      { label: "Email" },
      { label: "Cold Call" },
    ],
    defaultValue: "Website",
  },
  {
    id: "status",
    label: "Status",
    type: "select",
    lookupId: "lkp-lead-status",
    options: [
      { label: "New" },
      { label: "Contacted" },
      { label: "Qualified" },
      { label: "Disqualified" },
    ],
    defaultValue: "New",
  },
  {
    id: "owner",
    label: "Owner",
    type: "select",
    lookupId: "lkp-owners",
    options: [
      { label: "Sarah Johnson" },
      { label: "Mike Chen" },
      { label: "Emily Rodriguez" },
    ],
  },
  {
    id: "notes",
    label: "Notes",
    type: "textarea",
    placeholder: "Context, next steps, objections…",
  },
];

/* =========================
   Opportunities
   ========================= */
export const OPPORTUNITY_FIELDS: FieldDef[] = [
  {
    id: "opportunityName",
    label: "Opportunity Name",
    type: "text",
    required: true,
    placeholder: "e.g., Azure Migration – Contoso",
  },
  {
    id: "accountName",
    label: "Account",
    type: "text",
    required: true,
    placeholder: "e.g., Contoso Ltd.",
  },
  {
    id: "serviceLine",
    label: "Service Line",
    type: "select",
    lookupId: "lkp-service-lines", // <-- live from Lookup
    options: [
      { label: "Cloud Services" },
      { label: "Infrastructure" },
      { label: "Security" },
      { label: "Productivity" },
    ],
  },
  { id: "primaryContact", label: "Primary Contact", type: "text", placeholder: "e.g., John Davis" },

  {
    id: "stage",
    label: "Stage",
    type: "select",
    lookupId: "lkp-opportunity-stages",
    defaultValue: "Qualification",
    options: [
      { label: "Prospecting" },
      { label: "Qualification" },
      { label: "Proposal" },
      { label: "Negotiation" },
      { label: "Closed Won" },
      { label: "Closed Lost" },
    ],
  },
  { id: "probability", label: "Probability (%)", type: "number", defaultValue: 50, placeholder: "0–100" },
  { id: "estCloseDate", label: "Est. Close Date", type: "date" },

  { id: "valueOneTime", label: "One-time Value (USD)", type: "number", defaultValue: 0 },
  { id: "valueRecurring", label: "Recurring / month (USD)", type: "number", defaultValue: 0 },
  { id: "termMonths", label: "Term (months)", type: "number", defaultValue: 12 },

  { id: "expectedMarginPercent", label: "Expected Margin (%)", type: "number", defaultValue: 30 },
  { id: "discountPercent", label: "Discount (%)", type: "number", defaultValue: 0 },

  {
    id: "owner",
    label: "Sales Stage Owner",
    type: "select",
    lookupId: "lkp-owners",
    options: [
      { label: "Sarah Johnson" },
      { label: "Mike Chen" },
      { label: "Emily Rodriguez" },
    ],
  },

  { id: "nextStep", label: "Next Step", type: "text", placeholder: "e.g., Final pricing review" },
  { id: "nextStepDueDate", label: "Next Step Due", type: "date" },
  { id: "notes", label: "Notes", type: "textarea", placeholder: "Risks, stakeholders, blockers…" },
];

/* =========================
   Interactions / Activities
   ========================= */
export const INTERACTION_FIELDS: FieldDef[] = [
  {
    id: "type",
    label: "Type",
    type: "select",
    lookupId: "lkp-interaction-types",
    defaultValue: "Meeting",
    options: [{ label: "Meeting" }, { label: "Email" }, { label: "Call" }, { label: "SMS" }],
  },
  { id: "withName", label: "With", type: "text", placeholder: "e.g., John Davis (TechCorp)" },
  { id: "subject", label: "Subject", type: "text", placeholder: "Brief subject" },
  { id: "notes", label: "Notes", type: "textarea", placeholder: "Detailed notes about the interaction" },
  { id: "date", label: "Date", type: "date" },
  { id: "time", label: "Time", type: "time" },
  {
    id: "loggedBy",
    label: "Logged By",
    type: "select",
    lookupId: "lkp-owners",
    options: [
      { label: "Sarah Johnson" },
      { label: "Mike Chen" },
      { label: "Emily Rodriguez" },
    ],
  },
  { id: "relatedTo", label: "Related To (ID)", type: "text", placeholder: "e.g., OPP-0000001-SJ" },
];

/* =========================
   Products / Pricing
   ========================= */
export const PRODUCT_FIELDS: FieldDef[] = [
  {
    id: "productName",
    label: "Product/Service Name",
    type: "text",
    required: true,
    placeholder: "e.g., Azure Subscription",
  },
  { id: "sku", label: "SKU/Code", type: "text", placeholder: "e.g., AZR-BASE-001" },
  {
    id: "category",
    label: "Category",
    type: "select",
    lookupId: "lkp-product-categories",
    options: [
      { label: "Cloud Services" },
      { label: "Infrastructure" },
      { label: "Security" },
      { label: "Productivity" },
      { label: "Consulting" },
    ],
  },
  {
    id: "currency",
    label: "Currency",
    type: "select",
    defaultValue: "USD",
    options: [{ label: "USD ($)", value: "USD" }, { label: "EUR (€)", value: "EUR" }, { label: "PHP (₱)", value: "PHP" }],
  },
  { id: "unitPrice", label: "List Price", type: "number", defaultValue: 0, placeholder: "e.g., 2500" },
  { id: "unitCost", label: "Unit Cost", type: "number", defaultValue: 0, placeholder: "e.g., 1800" },
  { id: "isRecurring", label: "Recurring?", type: "checkbox", defaultValue: false, placeholder: "Bill on a cycle" },
  {
    id: "billingCycle",
    label: "Billing Cycle",
    type: "select",
    lookupId: "lkp-billing-cycles",
    options: [{ label: "Monthly" }, { label: "Quarterly" }, { label: "Annual" }],
  },
  {
    id: "status",
    label: "Status",
    type: "select",
    lookupId: "lkp-product-status",
    defaultValue: "Active",
    options: [{ label: "Active" }, { label: "Deprecated" }, { label: "Draft" }],
  },
  { id: "discountable", label: "Allow Discounts?", type: "checkbox", defaultValue: true },
  {
    id: "description",
    label: "Description",
    type: "textarea",
    placeholder: "Internal notes, SKU mapping, inclusions…",
  },
];
