# Design Brief

## Overview
Brutalist minimalist Quality Management System (QMS). Zero decoration, high precision, trust-focused. Supports user roles (Admin, Minor, Major, Critical), in-app notifications with unread badges, SLA tracking with status badges, e-signature approval flow, escalation rules, and user approval workflow. Clean compliance interface emphasizing clarity over visual flourish.

## Tone & Differentiation
Austere, functional, professional. Status and severity indicators use color strategically — not for decoration, but for compliance signaling. SLA tracking uses green (on-track), yellow (approaching <24h), red (overdue). E-signatures use left-border accent with timestamp. Role badges identify user capability scope. Admin-gated user approval. Notification indicator in sticky header. Tabs as primary navigation. Every visual element serves information hierarchy.

## Palette

| Token                | Light              | Dark               | Usage                              |
|:-------------------|:-------------------|:-------------------|:-----------------------------------|
| Background         | 0.99 0 0           | 0.14 0 0           | Main surface                       |
| Foreground         | 0.18 0 0           | 0.93 0 0           | Primary text                       |
| Card               | 1.0 0 0            | 0.18 0 0           | Card backgrounds                   |
| Primary (Indigo)   | 0.32 0.11 260      | 0.75 0.12 260      | Buttons, Admin role, e-signature borders |
| Accent (Teal)      | 0.45 0.15 130      | 0.70 0.12 130      | Highlights, secondary actions      |
| Destructive        | 0.55 0.22 25       | 0.65 0.19 22       | Alerts, critical actions           |
| Success (Emerald)  | 0.50 0.20 120      | 0.60 0.20 120      | On-track SLA status                |
| Warning (Amber)    | 0.65 0.15 50       | 0.70 0.15 50       | Approaching SLA, escalation        |
| Border             | 0.93 0 0           | 0.25 0 0           | Input fields, cards                |

## Typography
- **Display**: Bricolage Grotesque (headers, navigation, tab labels, role badges, e-signature signer) — structural, geometric, technical edge
- **Body**: General Sans (body text, form labels, descriptions, notifications, e-signature metadata) — clean, precise, modern
- **Scale**: 12px/14px/16px/18px/20px/24px/32px

## Elevation & Depth
No shadows. Borders only. Visual hierarchy via borders, spacing, and typography weight. Cards use 1px solid border at `--border` color. Notification unread state uses left border accent at primary color.

## Structural Zones

| Zone                  | Treatment                                       | Background            |
|:---------------------|:-----------------------------------------------|:---------------------|
| Header (sticky)       | 1px border-bottom, notification bell, Admin badge | `--sidebar` (0.97/0.16) |
| Tab Navigation        | Text only, underline active, semantic color     | `--sidebar`           |
| Sidebar Nav           | 1px border-right at `--border`                  | `--sidebar` (0.97/0.16) |
| Main Content          | Clean white/dark baseline                       | `--background`        |
| Cards/Panels          | 1px border, no shadow                           | `--card`              |
| Notification Dropdown | Card-styled, items with unread background      | `--card`              |
| SLA Status Badges     | Inline badges: green (on-track), yellow (approaching), red (overdue) | Semantic color /15 |
| E-Signature Panel     | Bordered card, left border accent (primary), muted background | `--muted` /30 |
| User Approval Modal   | Centered overlay, card-style, role dropdown     | `--card`              |
| Approval Gate Screen  | Full-screen centered message, no nav            | `--background`        |
| Escalation Panel      | Bordered card, threshold inputs with warning     | `--card`              |
| Input Fields          | 1px border at `--input`, focus ring             | `--input`             |
| Role Badge (header)   | Semantic color by role, 1px border              | Per-role background   |
| Footer                | Minimal, same as content                        | `--background`        |

## Spacing & Rhythm
Density-optimized for compliance data. Small unit: 4px. Vertical rhythm: 16px, 24px, 32px. Form inputs padded 8px vertically, 12px horizontally. Notification items spaced 8px. Feature ideas cards use 16px grid gap.

## Component Patterns
- **Tabs**: Text only, underline on active, no pill backgrounds
- **Buttons**: Solid fill on primary, outline on secondary, minimal border-radius (rounded-sm)
- **Severity Badges**: Inline-flex with status dot + text. Color-coded: green (low), amber (medium), red (critical)
- **Status Labels**: Small inline badges (open/closed/pending)
- **SLA Status Badges**: Inline badges — green "On Track" (success), yellow "Approaching" (warning), red "Overdue" (destructive). Shown per-deviation on list and detail pages.
- **E-Signature Panel**: Card with left primary border, muted background. Shows signer name (semibold), timestamp (muted, smaller text), optional note (italic). Admin can revoke via destructive-colored link.
- **Role Badges**: Per-role semantic color. Displayed in header next to user name. Admin = primary indigo.
- **User Approval Modal**: Overlay with centered card. Shows user email, role dropdown (Minor/Major/Critical), Approve/Reject buttons. Role must be selected before Approve enabled.
- **Approval Gate Screen**: Full-screen centered message "Your account is awaiting approval. Contact your administrator." No app navigation visible.
- **Notification Badge**: Red circle with count. Hidden when count is 0. Clears when dropdown opens
- **Notification Items**: Border-left accent on unread, subtle background differentiation
- **Escalation Threshold**: Amber warning border/background, threshold input + toggle
- **Forms**: Single column, field labels above inputs, minimal whitespace

## Motion
`transition-smooth`: 0.2s ease-in-out for all interactive elements. No decorative animations. Notification badge fade-out on clear.

## Constraints
- No gradients
- No drop shadows
- No decorative elements
- Max 2 font families
- Color used only for semantic meaning (severity, status, role, primary actions)
- Minimal border-radius (0, 4px, 8px)
- Role badges use per-role OKLCH values for semantic distinction

## Signature Detail
Admin role badge visible in header — admins instantly understand their full scope. Minor/Major/Critical role badges on regular users. Notification unread state uses subtle left-border accent at primary color, not invasive badge dots. SLA status badges provide instant visual feedback on deviation timeline. E-signature panel authenticates CAPA and deviation closures with tamper-proof record (signer name, timestamp, admin revoke trail). User approval modal gates access — users cannot proceed until approved and role-assigned by admin. Escalation thresholds surface within compliance workflow, not as separate admin interface.


