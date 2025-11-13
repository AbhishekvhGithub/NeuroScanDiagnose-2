# NeuroScan AI - Brain Tumor Detection System

## Overview

NeuroScan AI is a medical-grade web application for brain tumor detection and analysis. The system enables radiologists and medical professionals to upload MRI scans and receive automated diagnostic reports with tumor segmentation, classification, and detailed feature analysis powered by AI.

**Core Purpose:** Streamline the diagnostic workflow for brain tumor detection by providing rapid, AI-assisted analysis of MRI scans while maintaining medical-grade security and compliance standards.

**Key Features:**
- MRI scan upload with DICOM/JPG/PNG support
- Automated tumor detection and classification
- Detailed feature extraction (texture, shape, intensity analysis)
- PDF report generation for diagnostic findings
- Secure patient data management
- Real-time scan analysis dashboard

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Framework:** React with TypeScript
- **Routing:** wouter (lightweight client-side routing)
- **State Management:** TanStack Query (React Query) for server state
- **UI Framework:** shadcn/ui components built on Radix UI primitives
- **Styling:** Tailwind CSS with custom medical-grade design system

**Design Philosophy:**
- Fluent Design System adapted for medical applications
- Emphasis on clinical clarity and cognitive load management
- Conservative, professional aesthetic befitting medical context
- Light mode primary, dark mode secondary
- Custom color palette focused on trust (medical blue) and semantic clarity

**Key Design Decisions:**
- Component-based architecture with reusable UI primitives
- Type-safe props and strict TypeScript compilation
- Accessibility-first with Radix UI primitives
- Medical-specific components (MRIViewer, AnalysisResults, FeatureExtractionInfo)

### Backend Architecture

**Framework:** Express.js on Node.js
- **Runtime:** ESM modules (type: "module")
- **Build Tool:** esbuild for production bundling
- **Development:** tsx for TypeScript execution in development

**API Design:**
- RESTful endpoints under `/api/*` namespace
- File upload handling via multer middleware
- Session-based authentication with cookie security
- JSON response format with consistent error handling

**Key Components:**
- `server/routes.ts` - API endpoint registration and file upload configuration
- `server/storage.ts` - Data persistence layer abstraction (currently in-memory, database-ready interface)
- `server/db.ts` - Database connection management
- `server/replitAuth.ts` - Authentication integration

### Database & Data Storage

**ORM:** Drizzle ORM
- Type-safe database queries with TypeScript
- Schema-first approach with migrations support
- PostgreSQL dialect configured (Neon serverless)

**Schema Design:**
```
users - User profiles (Replit Auth integration)
  - id, email, firstName, lastName, profileImageUrl
  - createdAt, updatedAt

scans - MRI scan records
  - Patient info: patientId, patientName, hospitalName
  - File data: imageUrl
  - Analysis results: tumorDetected, tumorType, confidence
  - Tumor details: tumorSize, tumorLocation, analysisData (JSONB)
  - Timestamps: uploadDate, reportGenerated

sessions - Authentication sessions
  - sid (session ID), sess (session data), expire
```

**Storage Strategy:**
- File uploads stored in `uploads/` directory (served via authenticated static middleware)
- Scan metadata and analysis results in PostgreSQL
- Analysis data stored as JSONB for flexibility

### Authentication & Authorization

**Provider:** Replit Auth (OpenID Connect)
- OAuth 2.0 / OIDC flow
- Session-based authentication using express-session
- Passport.js integration with custom OIDC strategy

**Security Measures:**
- HTTP-only, secure cookies (1-week TTL)
- Session secret from environment variables
- Protected routes via `isAuthenticated` middleware
- File access restricted to authenticated users
- CSRF protection through cookie settings

**User Flow:**
1. Unauthenticated users see landing page
2. Sign-in redirects to Replit Auth provider
3. Callback establishes session with user claims
4. Dashboard and scan routes protected by auth middleware

### External Dependencies

**Core Infrastructure:**
- **Neon Database** - Serverless PostgreSQL hosting
  - WebSocket connection via `@neondatabase/serverless`
  - Connection pooling for performance
  - DATABASE_URL environment variable required

**Authentication:**
- **Replit Auth** - OpenID Connect provider
  - ISSUER_URL, REPL_ID for configuration
  - SESSION_SECRET for session encryption
  - REPLIT_DOMAINS for allowed domains

**File Processing:**
- **Multer** - Multipart form data handling
  - 50MB file size limit
  - DICOM, JPG, PNG file type filtering
  - Unique filename generation with timestamps

**UI Component Libraries:**
- **Radix UI** - Headless, accessible component primitives
  - Dialog, Dropdown, Popover, Toast, Tabs, etc.
  - Keyboard navigation and ARIA support built-in

**Development Tools:**
- **Vite** - Frontend build tool and dev server
  - HMR (Hot Module Replacement)
  - React Fast Refresh
  - Replit-specific plugins for debugging and banner

**PDF Generation:**
- **jsPDF** - Client-side PDF creation for diagnostic reports
  - Report formatting with patient info and analysis results
  - Feature extraction metrics and preprocessing details

**Utility Libraries:**
- **date-fns** - Date formatting and manipulation
- **clsx / tailwind-merge** - Conditional CSS class handling
- **zod** - Runtime type validation for API inputs
- **cmdk** - Command palette interface

**Type Safety:**
- **TypeScript** - Strict mode compilation
  - Shared types between client and server (`shared/schema.ts`)
  - Path aliases for clean imports (`@/`, `@shared/`)

**Deployment Configuration:**
- Production build combines Vite frontend build + esbuild backend bundle
- Static assets served from `dist/public`
- Environment-based configuration (NODE_ENV)