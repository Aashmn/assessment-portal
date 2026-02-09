# SEAL Assessment Platform

Modern, animated admin portal for the School of Entrepreneurship And Leadership (SEAL) assessment management system.

## Features

- **4 Assessment Categories**: Leadership, AOIO, Gallup CliftonStrengths, and HR Test with unique gradient themes
- **Smooth Animations**: Powered by Framer Motion with spring physics and micro-interactions
- **Modern UI**: Glass morphism effects, gradient overlays, and elevated shadows
- **Interactive Cards**: 3D hover effects with rotating icons and floating animations
- **Test Management**: Quick access banner to create and manage assessments
- **Quick Actions Panel**: Staggered entrance animations with icon-enhanced buttons
- **Recent Activity Feed**: Color-coded activity dots with smooth hover transitions
- **Responsive Design**: Mobile-optimized with animated sidebar and adaptive layouts
- **Premium Design System**: Clean white/black/red color scheme with modern gradients

## Design Elements

### Color Scheme
- **Primary**: Red gradient (#dc2626 to #b91c1c) for primary actions
- **Accent Gradients**: Unique gradients for each assessment type
- **Background**: Subtle gradient from white to light gray (#fafafa to #f5f5f5)
- **Text**: Black (#000000) for headings, gray (#737373) for secondary text

### Modern Effects
- Glass morphism with backdrop blur on header and banner
- Animated gradient borders on card hover
- Box shadows with layered depth
- Smooth spring-based transitions
- Icon rotation and scale animations
- Staggered entrance animations
- Activity indicators with colored dots
- Animated search bar expansion

### Micro-interactions
- Button scale on press
- Icon rotation on card hover (360°)
- Card lift effect on hover (-8px)
- Smooth focus states with glowing outlines
- Animated modal with spring physics
- Gradient overlay opacity transitions

## Tech Stack

- **React 18** - Modern JSX (no TypeScript)
- **Framer Motion** - Smooth animations and transitions
- **Lucide React** - Beautiful, consistent icon system
- **React Router** - Client-side navigation
- **Radix UI** - Accessible component primitives
- **Vite** - Lightning-fast build tooling

## Getting Started

```bash
npm install
npm run dev
```

The app will automatically open at the assessments page with all animations enabled.

## Project Structure

```
src/
├── AdminHome.jsx    # Main assessment dashboard with animations
├── App.jsx          # Router configuration
├── index.css        # Modern CSS with glass morphism effects
└── main.jsx         # React entry point
```

## Animation Features

- Staggered card entrance (0.1s delay per card)
- Sidebar navigation slide-in with spring physics
- Search bar expansion on focus
- Modal slide-up with backdrop blur
- Activity feed items fade and slide in
- Icon rotation and scale on hover
- Button press animations
- Smooth page transitions

## Accessibility

- High contrast text on all backgrounds
- Keyboard navigation support
- ARIA labels on interactive elements
- Focus visible states with red outline
- Screen reader friendly

## Responsive Breakpoints

- **Desktop**: Full sidebar, 2-column grid
- **Tablet** (< 1024px): Single column grid
- **Mobile** (< 768px): Animated hamburger menu
- **Small Mobile** (< 480px): Optimized compact layout
