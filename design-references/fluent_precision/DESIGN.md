---
name: Fluent Precision
colors:
  surface: '#f9f9f9'
  surface-dim: '#dadada'
  surface-bright: '#f9f9f9'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#f3f3f3'
  surface-container: '#eeeeee'
  surface-container-high: '#e8e8e8'
  surface-container-highest: '#e2e2e2'
  on-surface: '#1a1c1c'
  on-surface-variant: '#414752'
  inverse-surface: '#2f3131'
  inverse-on-surface: '#f1f1f1'
  outline: '#717783'
  outline-variant: '#c1c6d4'
  surface-tint: '#005eb1'
  primary: '#004f96'
  on-primary: '#ffffff'
  primary-container: '#0067c0'
  on-primary-container: '#dbe7ff'
  inverse-primary: '#a6c8ff'
  secondary: '#006e06'
  on-secondary: '#ffffff'
  secondary-container: '#91f77e'
  on-secondary-container: '#007306'
  tertiary: '#a30014'
  on-tertiary: '#ffffff'
  tertiary-container: '#cc1723'
  on-tertiary-container: '#ffdfdc'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#d5e3ff'
  primary-fixed-dim: '#a6c8ff'
  on-primary-fixed: '#001c3b'
  on-primary-fixed-variant: '#004787'
  secondary-fixed: '#94fa81'
  secondary-fixed-dim: '#79dd68'
  on-secondary-fixed: '#002200'
  on-secondary-fixed-variant: '#005303'
  tertiary-fixed: '#ffdad6'
  tertiary-fixed-dim: '#ffb3ad'
  on-tertiary-fixed: '#410003'
  on-tertiary-fixed-variant: '#930011'
  background: '#f9f9f9'
  on-background: '#1a1c1c'
  surface-variant: '#e2e2e2'
typography:
  display:
    fontFamily: Hanken Grotesk
    fontSize: 40px
    fontWeight: '700'
    lineHeight: 48px
    letterSpacing: -0.02em
  headline-lg:
    fontFamily: Hanken Grotesk
    fontSize: 28px
    fontWeight: '600'
    lineHeight: 36px
  headline-md:
    fontFamily: Hanken Grotesk
    fontSize: 20px
    fontWeight: '600'
    lineHeight: 28px
  body-lg:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 24px
  body-md:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '400'
    lineHeight: 20px
  label-md:
    fontFamily: JetBrains Mono
    fontSize: 12px
    fontWeight: '500'
    lineHeight: 16px
    letterSpacing: 0.02em
  label-sm:
    fontFamily: Inter
    fontSize: 11px
    fontWeight: '600'
    lineHeight: 16px
rounded:
  sm: 0.25rem
  DEFAULT: 0.5rem
  md: 0.75rem
  lg: 1rem
  xl: 1.5rem
  full: 9999px
spacing:
  unit: 4px
  container-padding: 24px
  gutter: 16px
  sidebar-width: 280px
  stack-sm: 8px
  stack-md: 16px
  stack-lg: 32px
---

## Brand & Style
The design system is engineered for a desktop-first personal finance experience, emphasizing clarity, security, and precision. The brand personality is professional yet accessible, utilizing a modern Windows-inspired aesthetic to evoke a sense of native stability and long-term trust. 

The design style leans heavily into **Modern Corporate** with **Glassmorphic** accents. It leverages material effects like "Mica" for top-level window surfaces to ground the application within the OS, while using "Acrylic" for transient or sidebar elements to provide depth. The interface prioritizes high legibility and a logical hierarchy to make complex financial data feel manageable and under control.

## Colors
The palette is rooted in a crisp light theme. **Primary Blue** (#0067C0) is used for focal actions and interactive states, symbolizing growth and stability. **Success Green** (#107C10) is strictly reserved for positive financial indicators, such as savings goals and income. **Danger Red** (#C50F1F) is used for expenses, over-budget alerts, and critical errors.

Neutral tones utilize a refined grayscale. Backgrounds use a subtle off-white to reduce eye strain, while borders use a very low-contrast grey to define boundaries without adding visual noise. The "Mica" effect should be applied to the main application background, reacting to the user's desktop wallpaper to create a harmonious integrated feel.

## Typography
Typography is organized to ensure that financial figures are the hero of the interface. **Hanken Grotesk** is used for headlines and large displays to provide a clean, contemporary feel that mimics the modern Windows font stack. **Inter** is used for all body copy and UI controls for its exceptional readability at small sizes. 

For data-heavy elements, such as transaction IDs or specific currency balances in tables, **JetBrains Mono** is used as a label font to ensure character alignment and a "technical" financial precision. High contrast is maintained between text and backgrounds to ensure accessibility and professional polish.

## Layout & Spacing
The layout follows a **Fixed Grid** philosophy for the main content area, centered with generous margins, while the navigation remains anchored in a fluid sidebar. 

1. **Sidebar:** A 280px wide navigation rail using the "Acrylic" translucent effect.
2. **Main Canvas:** A clean, white surface with a max-width of 1200px for dashboard content, utilizing a 12-column grid.
3. **Spacing Rhythm:** Based on a 4px baseline grid. Component internal padding should favor 12px or 16px to maintain a spacious, professional feel. 

On mobile and smaller viewports, the sidebar collapses into a bottom navigation bar, and the 12-column grid reflows into a single column with 16px side margins.

## Elevation & Depth
Depth is communicated through **Tonal Layers** and **Low-Contrast Outlines** rather than heavy shadows. 

- **Level 0 (Floor):** The "Mica" desktop background layer.
- **Level 1 (Card/Surface):** White solid backgrounds with a 1px #E5E5E5 border. This is where most interaction occurs.
- **Level 2 (Popovers/Modals):** Floating elements use a soft, ultra-diffused ambient shadow (`0px 8px 32px rgba(0,0,0,0.08)`) and a semi-transparent border to create a "lifted" effect.
- **Backdrop Blur:** Applied to sidebars and modal backdrops at a 20px-30px radius to maintain context while focusing user attention.

## Shapes
This design system uses a **Rounded** shape language to soften the "industrial" feel of financial data. Standard UI elements like buttons and input fields utilize an 8px (`0.5rem`) corner radius. Larger containers, such as dashboard cards and modals, use a 12px-16px (`1rem`) radius to distinguish them from smaller interactive components.

## Components
- **Buttons:** Primary buttons are solid Primary Blue with white text. Secondary buttons use a subtle grey border with no fill. All buttons feature a 1px "shine" top-border to mimic tactile depth.
- **Cards:** White backgrounds, 1px subtle borders, and 16px padding. Used to group financial metrics like "Total Balance" or "Monthly Spend."
- **Input Fields:** Minimalist design with a 1px bottom-heavy border. When focused, the border transitions to Primary Blue with a subtle 2px outer glow.
- **Chips/Badges:** Used for transaction categories (e.g., "Food," "Transport"). These use low-saturation background tints of the primary colors with high-saturation text for readability.
- **Progress Bars:** Thin, 4px height bars with rounded caps. Success Green is used for goal progress, while Primary Blue is used for general loading or budget tracking.
- **Data Tables:** Clean, no vertical lines. Horizontal dividers should be 1px and very light (#F0F0F0). Row hover states should use a soft grey (#F9F9F9).