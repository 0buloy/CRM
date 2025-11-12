# IT Solutions CRM Application

## Overview

This is a comprehensive Customer Relationship Management (CRM) system designed specifically for an IT Solutions company. The application manages the complete sales lifecycle from lead generation through opportunity closure, including contact management, pipeline tracking, interaction logging, and advanced analytics.

The system supports multi-user access with role-based permissions and provides real-time tracking of sales metrics, opportunity stages, and change history. It features a customizable data model with lookup tables, custom fields, and calculated metrics to adapt to evolving business needs.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Framework**: React 18 with TypeScript, using Vite as the build tool and development server.

**Routing**: Client-side routing implemented with Wouter, a lightweight alternative to React Router. All routes are defined in `App.tsx` with distinct paths for each major module (Dashboard, Accounts, Contacts, Leads, Opportunities, Interactions, Products, Sales Reps, Lookup, Custom Fields, Calculations, Config, ChangeLog, and Login).

**UI Component Library**: Radix UI primitives with custom styling via shadcn/ui components. This approach provides:
- Accessible, unstyled UI primitives from Radix
- Customized components following the "new-york" style variant
- Full TypeScript support with component props validation

**Styling System**: 
- Tailwind CSS with custom design tokens defined in `tailwind.config.ts`
- CSS variables for theming support (light/dark modes)
- Design system based on Linear's clean data management and Notion's customizable interface patterns
- Consistent spacing using Tailwind units (2, 4, 6, 8, 12, 16)
- Typography hierarchy using Inter or DM Sans fonts

**State Management**:
- TanStack Query (React Query) for server state management and data fetching
- React Context for theme management (light/dark mode)
- Local component state using React hooks for UI interactions

**Layout Pattern**:
- Sidebar navigation (fixed 240px width, collapsible on mobile)
- Main content area with responsive grid layouts
- Data-heavy tables with sticky headers and sorting capabilities
- Dashboard with metric cards and visualization charts (using Recharts)

### Backend Architecture

**Server Framework**: Express.js running on Node.js with TypeScript.

**API Design**: RESTful API architecture with routes prefixed under `/api`. The routing system is modular, with all application routes registered in `server/routes.ts`.

**Development Server**: Custom Vite integration for hot module replacement (HMR) during development. The production build serves static assets from the `dist/public` directory.

**Storage Layer**: Abstract storage interface (`IStorage`) with initial in-memory implementation (`MemStorage`). This abstraction allows for easy migration to persistent database storage without changing application logic.

**Session Management**: Designed to use `connect-pg-simple` for PostgreSQL-backed session storage, indicating planned integration with persistent user sessions.

### Data Architecture

**Database ORM**: Drizzle ORM configured for PostgreSQL dialect.

**Schema Definition**: Centralized schema definitions in `shared/schema.ts` with Zod validation schemas generated from Drizzle tables. Currently includes a basic user authentication schema with plans for comprehensive CRM entities.

**Planned Data Entities** (based on application structure):
- **Accounts**: Companies/organizations being sold to
- **Contacts**: Individual people within accounts
- **Leads**: Potential contacts not yet qualified for the pipeline
- **Opportunities**: Sales pipeline deals with stages, values, and forecasting
- **OpportunityStakeholders**: Links contacts to opportunities with roles (Champion, Economic Buyer, Technical Buyer, Decision Maker, Influencer, End User)
- **InteractionLog**: Communications and meetings with customers (Email, Call, Meeting, SMS, Video Conference)
- **Products**: Services and products offered with pricing, cost, and margin calculations
- **SalesReps**: Sales team members with territories, quotas, and performance metrics
- **Lookup**: Configurable dropdown options and data lists (Industries, Deal Stages, Interaction Types, Lead Sources, Contact Roles)
- **CustomFields**: User-defined fields for extending core entities
- **Calculations**: Custom formulas and metrics (Gross Profit Margin, Weighted Forecast, Commission Amount, Deal Velocity)
- **Config**: System-wide configuration settings
- **ChangeLog**: Audit trail tracking all entity modifications with timestamps and user attribution

**Data Relationships**:
- Accounts contain multiple Contacts
- Leads convert to Opportunities when qualified
- Opportunities belong to Accounts and link to multiple Contacts via OpportunityStakeholders
- InteractionLog entries can reference Contacts, Leads, or Opportunities
- Opportunities track stage progression history for velocity metrics

### Authentication & Authorization

**Planned Authentication**: User login system with username/password credentials stored in the database. Session-based authentication using PostgreSQL-backed sessions.

**User Model**: Basic user schema with unique usernames and hashed passwords. The system is designed for multi-user access with role-based permissions (though role implementation is pending).

### Design System

**Theme Support**: Dual theme system (light/dark) with CSS variable-based theming. Theme preference persists in localStorage.

**Component Patterns**:
- Data tables with search, sort, and action menus
- Modal dialogs for create/edit operations
- Badge components for status indicators
- Card layouts for dashboard metrics and configuration panels
- Responsive grid layouts adapting from mobile to desktop

**Design Guidelines**: Documented in `design_guidelines.md`, emphasizing:
- Clean, utility-focused enterprise interface
- Professional typography hierarchy
- Consistent spacing and layout primitives
- Data table patterns for scannable information display

## External Dependencies

### Database

**PostgreSQL via Neon**: Configured to use `@neondatabase/serverless` for PostgreSQL database access. Connection string expected via `DATABASE_URL` environment variable.

**Drizzle Kit**: Schema migration management with migrations output to `./migrations` directory.

### UI Component Libraries

**Radix UI**: Comprehensive set of accessible, unstyled component primitives including dialogs, dropdowns, popovers, tooltips, and form controls.

**Recharts**: Chart visualization library for dashboard analytics (bar charts, line charts, pie charts).

**Embla Carousel**: Carousel/slider component for image galleries or content rotation.

**cmdk**: Command menu component for quick navigation and actions.

### Utility Libraries

**date-fns**: Date manipulation and formatting.

**class-variance-authority (CVA)**: Type-safe variant styling for components.

**clsx & tailwind-merge**: Conditional className utilities optimized for Tailwind CSS.

**React Hook Form**: Form state management with `@hookform/resolvers` for validation schema integration.

**Zod**: Runtime type validation and schema definition, integrated with Drizzle for type-safe database operations.

### Development Tools

**Vite**: Fast build tool and development server with HMR support.

**TypeScript**: Type safety across frontend and backend code.

**ESBuild**: Bundler for production server build.

**Replit Plugins**: Development enhancements including runtime error overlay, cartographer (code mapping), and dev banner.

### Fonts

**Google Fonts**: Inter and DM Sans font families loaded via CDN for consistent typography.