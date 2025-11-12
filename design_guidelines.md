# CRM Application Design Guidelines

## Design Approach: Design System + SaaS Reference

**Selected Approach**: Hybrid - Drawing from **Linear's** clean data management + **Notion's** customizable interface + **Material Design** for enterprise data patterns

**Rationale**: This is a utility-focused, data-heavy enterprise application requiring clarity, efficiency, and professional polish. The design must support complex workflows while remaining intuitive for users with different roles.

## Typography System

**Font Stack**: 
- Primary: Inter or DM Sans (via Google Fonts CDN)
- Fallback: system-ui, sans-serif

**Type Scale**:
- Page Headers: text-2xl font-semibold (24px)
- Section Headers: text-lg font-semibold (18px)
- Table Headers: text-sm font-medium uppercase tracking-wide (14px)
- Body/Data: text-sm font-normal (14px)
- Labels: text-xs font-medium (12px)
- Metadata/Timestamps: text-xs text-muted (12px)

## Layout System

**Spacing Primitives**: Use Tailwind units of **2, 4, 6, 8, 12, 16** exclusively
- Component padding: p-4, p-6
- Section spacing: gap-4, gap-6, gap-8
- Page margins: p-6, p-8
- Card/Panel padding: p-6

**Grid Structure**:
- Sidebar: Fixed 240px width (hidden on mobile, toggle-able)
- Main content: Remaining viewport width with max-w-7xl container
- Data tables: Full-width within container
- Dashboard metrics: grid-cols-1 md:grid-cols-2 lg:grid-cols-4

## Core Components

### Navigation (Sidebar)
- Fixed left sidebar (240px width)
- Logo/company name at top (h-16)
- Navigation items: py-2 px-3, with icon (w-5 h-5) + label
- Active state: slightly different background, font-medium
- User profile section at bottom with role badge
- Collapsible on mobile (hamburger menu)

### Data Tables
- Sticky header row with text-xs uppercase font-medium
- Row height: py-3 px-4
- Alternating row treatment for readability
- Hover state on rows
- Action buttons (view/edit/delete) align right in each row
- Column sorting indicators (chevron icons)
- Search bar above table (w-full md:w-96)
- Filter dropdowns and action buttons in toolbar above table

### Forms & Input Fields
- Label: text-sm font-medium mb-2
- Input height: h-10
- Input padding: px-3
- Rounded corners: rounded-md
- Focus state: ring-2 ring-offset-2
- Required field indicator: asterisk or badge
- Helper text: text-xs text-muted mt-1

### Cards & Panels
- Border: border rounded-lg
- Padding: p-6
- Shadow: minimal (shadow-sm)
- Header with title + action button

### Dashboard Metrics Cards
- Grid layout: 4 columns on desktop, 2 on tablet, 1 on mobile
- Height: Auto-fit content
- Icon at top-left (w-10 h-10 rounded-md)
- Metric value: text-3xl font-bold
- Metric label: text-sm text-muted
- Change indicator: text-xs with up/down icon

### Status Badges
- Size: inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium
- Variants: Success, Warning, Danger, Info, Neutral
- Used for: Lead Status, Opportunity Stage, Account Health

### Stage Progression Timeline (Opportunities)
- Horizontal timeline with connected nodes
- Each stage: circle indicator + stage name + duration
- Active stage: larger indicator, font-semibold
- Completed stages: checkmark icon
- Future stages: outline only
- Spacing: gap-4 between stages

### Modal/Drawer Patterns
- Full-screen overlay for forms (add/edit records)
- Slide-in drawer from right (600px width) for details view
- Header: Close button + title + save/cancel actions
- Body: Form fields with consistent spacing (gap-6)
- Footer: Action buttons aligned right

### Stakeholder Management (within Opportunities)
- Mini-table or card list showing contacts
- Add button opens contact selector modal
- Each stakeholder row: Avatar + Name + Role + Remove button
- Role dropdown: Champion, Economic Buyer, Technical Buyer, etc.

### Interaction Log Display
- Timeline view with date separators
- Each interaction: Icon (meeting/email/call) + timestamp + user + note
- Expandable for full details
- "Add Interaction" button at top

## Dashboard Visualizations

**Chart Types**:
- Bar charts for pipeline by stage
- Line chart for conversion trends over time
- Donut chart for lead sources
- Table for top opportunities closing this month

**Chart Layout**: Use Recharts or Chart.js via CDN, cards with p-6, titles text-lg font-semibold mb-4

## Role-Based UI Variations

**Implementation**: Use conditional rendering based on user role
- Admin: Full access, sees all fields/columns
- Manager: Read-all, edit-own, sees performance metrics
- Sales Rep: Limited to assigned records, simplified views

**Visual Indicator**: Role badge in sidebar user profile section

## Responsive Behavior

- Desktop (lg:): Full sidebar + table with all columns
- Tablet (md:): Collapsible sidebar + essential columns only
- Mobile: Hidden sidebar (hamburger menu) + card view instead of tables

## Component Library

**Buttons**:
- Primary: px-4 py-2 rounded-md font-medium
- Secondary: Similar with border
- Icon-only: p-2 rounded-md with icon (w-5 h-5)
- Group actions in button clusters (flex gap-2)

**Icons**: Font Awesome or Heroicons via CDN (w-5 h-5 standard size)

**Dropdowns/Selects**: 
- Height: h-10
- Consistent with input styling
- Chevron-down icon on right

## Animations

**Minimal & Purposeful**:
- Sidebar slide-in/out: duration-200
- Modal fade: duration-150
- No scroll-based animations
- Hover states: Simple opacity/background changes

## Images

**No images required** - This is a data-focused enterprise application. All visual elements are UI components, icons, and data visualizations. Avatar placeholders use initials in circular containers.

---

**Design Philosophy**: Prioritize clarity, speed, and information density. Every pixel should serve the user's workflow. Consistency across modules is critical for user confidence and efficiency.