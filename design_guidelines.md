# Brain Tumor Detection System - Design Guidelines

## Design Approach: Medical-Grade Design System

**Selected Approach:** Fluent Design System adapted for medical applications
**Justification:** Medical diagnostic tools require maximum clarity, data density management, and professional trust. Fluent's emphasis on depth, motion restraint, and information hierarchy aligns perfectly with clinical workflow needs.

**Core Principles:**
- Clinical Clarity: Every element serves diagnostic accuracy
- Cognitive Load Management: Dense information presented with clear hierarchy
- Professional Trust: Conservative, reliable aesthetic befitting medical context
- Workflow Efficiency: Minimal clicks from upload to diagnosis

---

## Color Palette

**Light Mode (Primary):**
- Background: 0 0% 98% (clinical white)
- Surface: 0 0% 100%
- Primary: 210 100% 45% (medical blue - trust, reliability)
- Text Primary: 220 15% 20%
- Text Secondary: 220 10% 45%
- Border: 220 13% 90%

**Dark Mode (Secondary):**
- Background: 220 15% 12%
- Surface: 220 15% 16%
- Primary: 210 100% 55%
- Text Primary: 220 15% 95%
- Text Secondary: 220 10% 70%
- Border: 220 13% 25%

**Semantic Colors:**
- Success/Benign: 145 65% 42%
- Warning/Attention: 35 95% 55%
- Error/Malignant: 355 75% 52%
- Info: 210 100% 50%

---

## Typography

**Font Families:**
- Primary: 'Inter' (body, UI, data)
- Monospace: 'JetBrains Mono' (metrics, coordinates, technical data)

**Scale:**
- Display: 32px/40px, font-weight 600 (dashboard headers)
- H1: 24px/32px, font-weight 600 (section titles)
- H2: 20px/28px, font-weight 600 (card headers)
- H3: 16px/24px, font-weight 600 (subsections)
- Body: 14px/22px, font-weight 400 (primary text)
- Small: 12px/18px, font-weight 400 (metadata, labels)
- Caption: 11px/16px, font-weight 500 (technical annotations)

---

## Layout System

**Spacing Primitives:** Tailwind units of 2, 4, 6, 8, 12, 16
- Component padding: p-4 to p-6
- Section spacing: gap-8 to gap-12
- Page margins: px-8 to px-16
- Card spacing: p-6

**Grid System:**
- Dashboard: 12-column responsive grid
- Scan viewer: Asymmetric 2-column (8:4 ratio - viewer:details)
- Report layout: Single column max-w-5xl with side panels
- Case list: Full-width table with sticky headers

---

## Component Library

**Navigation:**
- Top app bar: 64px height, includes radiologist profile, notification bell, settings
- Side navigation: 280px width, collapsible to 64px icons-only
- Breadcrumbs: Show scan navigation path (Patient > Scans > Analysis)

**Upload Interface:**
- Drag-and-drop zone: 400px height, dashed border, prominent "Upload MRI Scan" text
- Supported formats badge: Small pills showing DICOM, JPG, PNG
- Upload progress: Linear progress bar with percentage and file name

**MRI Viewer:**
- Canvas-based viewer: Full viewport height minus headers (calc(100vh - 128px))
- Toolbar overlay: Bottom-anchored, semi-transparent background with blur
- Tools: Zoom, pan, brightness/contrast, measurement ruler, annotation marker
- Tumor highlight overlay: Semi-transparent red region with 40% opacity

**Analysis Dashboard:**
- Segmentation view: 2x2 grid showing original, preprocessed, segmented, classified
- Feature metrics card: Grid of key measurements (tumor size mm², location coordinates, intensity values)
- Classification result: Large confidence score display with color-coded type indicator

**Report Components:**
- Report header: Patient info, scan date, radiologist name, report ID
- Visual summary: Side-by-side before/after with annotations
- Findings section: Structured text with bullet points, measurements table
- Action buttons: Download PDF, Share, Archive (right-aligned)

**Data Tables:**
- Patient cases list: Sortable columns (Date, Patient ID, Status, Tumor Type, Actions)
- Row hover: Subtle background change (light: 220 13% 95%, dark: 220 15% 20%)
- Status badges: Pill-shaped with semantic colors
- Quick actions: Icon buttons (View, Edit, Download) in actions column

**Forms:**
- Input fields: 48px height, 1px border, focus state with 2px primary border
- Text areas: Min 120px height for diagnosis notes
- Radio groups: For tumor classification selection
- File input: Custom styled to match upload zone aesthetic

**Overlays:**
- Modal dialogs: max-w-2xl, centered, backdrop blur-sm with dark overlay
- Side panels: 480px width, slide-in from right for detailed views
- Toast notifications: Top-right positioned, auto-dismiss in 5s

---

## Animations

**Minimal Motion:**
- Page transitions: None (instant for medical urgency)
- Hover states: Subtle 150ms opacity/background changes only
- Upload progress: Smooth linear animation
- Loading states: Simple spinner, no elaborate animations
- Tumor highlighting: Fade-in 300ms when analysis completes

---

## Images

**Hero Section:** No traditional hero - medical apps prioritize immediate workflow access

**Functional Images:**
- MRI Scans: Display actual medical images in viewer canvas
- Tumor Visualization: Highlighted regions overlaid on scans
- Report Graphics: Auto-generated visual summaries and diagrams
- Empty States: Simple illustration showing "No scans uploaded" with upload CTA

**Image Treatment:**
- Medical scans: Preserve original quality, no filters or effects
- Overlay graphics: Semi-transparent with clear boundaries
- Icons: Use Heroicons for UI elements, custom medical icons for anatomical references

---

## Visual Hierarchy

**Information Architecture:**
1. Primary focus: MRI scan viewer (largest viewport allocation)
2. Secondary: Analysis results and metrics (right panel)
3. Tertiary: Patient context and history (collapsible left sidebar)
4. Navigation: Persistent top bar for system-wide actions

**Content Density:**
- Dashboard: High density - 3-4 cards per row showing recent cases
- Scan viewer: Low density - focus on single large image
- Reports: Medium density - balanced text and visuals
- Archives: High density - table view with compact rows