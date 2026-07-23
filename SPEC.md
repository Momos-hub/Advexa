# SPEC.md — ReimburseAI Presentation

## Concept & Vision

A sleek, futuristic health-tech product launch presentation for "ReimburseAI" - an explainable AI framework for transparent health insurance claim auditing. The presentation tells a compelling story: Problem → Need → Existing Attempts → Missing Link → Innovation. The design feels like a premium tech startup pitch with clean animations and professional visuals.

## Design Language

### Aesthetic Direction
Health-tech meets financial technology — clean, trustworthy, futuristic. Inspired by modern SaaS dashboards with glassmorphism elements and subtle gradients.

### Color Palette
- **Primary**: `#3B82F6` (Blue - trust, healthcare)
- **Secondary**: `#10B981` (Emerald - financial growth, fairness)
- **Accent**: `#8B5CF6` (Purple - AI/technology)
- **Background**: `#0F172A` (Dark slate) → `#1E293B` (Lighter slate gradient)
- **Text Primary**: `#F8FAFC` (White)
- **Text Secondary**: `#94A3B8` (Muted)
- **Glass**: `rgba(255, 255, 255, 0.05)` with blur

### Typography
- **Headings**: Inter (700 weight)
- **Body**: Inter (400, 500 weight)
- **Monospace accents**: JetBrains Mono for technical elements

### Spatial System
- Slide padding: 60px
- Card gaps: 24px
- Border radius: 16px for cards, 24px for large containers

### Motion Philosophy
- Slide transitions: 500ms ease-out with slight scale
- Element animations: Staggered fade-in with upward motion
- Hover states: Subtle lift with glow
- Progress indicators: Smooth width transitions

## Layout & Structure

### 8-Slide Flow
1. **Title Slide** — Hero with animated icons
2. **Problem Background** — Visual flow showing claim discrepancy
3. **Business Need** — Three stakeholder cards with center missing layer
4. **Existing Solutions** — Three fragmented AI approaches
5. **Literature Review** — Four research blocks
6. **Research Gap** — Bridge animation between worlds
7. **Proposed Innovation** — Complete flow diagram
8. **Impact & Future Scope** — Timeline visualization

### Navigation
- Bottom progress dots
- Keyboard arrow navigation
- Click/tap to advance

## Features & Interactions

- Smooth slide transitions with content stagger
- Animated icons and elements on slide entry
- Interactive navigation dots
- Keyboard navigation (left/right arrows)
- Auto-sizing to viewport

## Component Inventory

### SlideContainer
- Full viewport height
- Centered content
- Gradient background
- Transition wrapper

### GlassCard
- Semi-transparent background
- Backdrop blur
- Border glow on hover
- Rounded corners

### IconBadge
- Circular container
- Gradient background
- Icon centered
- Glow effect

### ProgressIndicator
- Dot navigation
- Active state highlight
- Clickable

### FlowDiagram
- Connected nodes
- Animated arrows
- Labeled steps

## Technical Approach

- React 18 with TypeScript
- Tailwind CSS for styling
- Framer Motion for animations
- Custom hooks for slide management
- Responsive design
