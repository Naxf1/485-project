---
name: Fixlane
description: An agent that suggests, a supervisor who decides.
colors:
  stone-ground: "#f1ece4"
  platform-white: "#fffdf9"
  platform-shade: "#f7f2ea"
  seam: "#e6ddd0"
  rail-bed: "#ddd4c7"
  ink: "#2b2a26"
  ink-muted: "#675f54"
  night-stone: "#2b2a26"
  slate-signal: "#345e78"
  slate-signal-deep: "#284b61"
  line-electrical: "#b8913a"
  line-plumbing: "#3f6e8c"
  line-hvac: "#6f8b5e"
  line-furniture: "#b07a4f"
  line-it: "#7d5a7a"
  line-cleaning: "#4f8580"
  line-other: "#8c8275"
  terracotta-urgent: "#a8482f"
  stone-hover: "rgba(127, 110, 90, 0.12)"
  machine-sand: "#d8cbb6"
  machine-edge: "#bfb099"
  machine-slot: "#141311"
  display-panel: "#2b2a26"
  display-amber: "#f0c66e"
  display-lamp-off: "#4a453d"
  paper-feed-dark: "#6b6255"
  receipt-paper: "#fffefb"
  receipt-paper-dark: "#34312b"
  receipt-rule-dark: "#5a5348"
  machine-shadow: "rgba(60, 45, 25, 0.14)"
  machine-shadow-dark: "rgba(0, 0, 0, 0.3)"
  slot-inner-shadow: "rgba(0, 0, 0, 0.6)"
typography:
  display:
    fontFamily: "Readex Pro, system-ui, sans-serif"
    fontSize: "3rem"
    fontWeight: 600
    lineHeight: 1.08
    letterSpacing: "-0.03em"
  headline:
    fontFamily: "Readex Pro, system-ui, sans-serif"
    fontSize: "1.875rem"
    fontWeight: 600
    lineHeight: 1.2
    letterSpacing: "-0.015em"
  title:
    fontFamily: "Readex Pro, system-ui, sans-serif"
    fontSize: "1.125rem"
    fontWeight: 600
    lineHeight: 1.3
  body:
    fontFamily: "Readex Pro, system-ui, sans-serif"
    fontSize: "15px"
    fontWeight: 400
    lineHeight: 1.55
    fontFeature: "'tnum' 1"
  label:
    fontFamily: "Readex Pro, system-ui, sans-serif"
    fontSize: "0.8125rem"
    fontWeight: 600
  display-min:
    fontFamily: "Readex Pro, system-ui, sans-serif"
    fontSize: "2.25rem"
    fontWeight: 600
  brand:
    fontFamily: "Readex Pro, system-ui, sans-serif"
    fontSize: "1.3rem"
    fontWeight: 700
  stat:
    fontFamily: "Readex Pro, system-ui, sans-serif"
    fontSize: "1.5rem"
    fontWeight: 600
  stub-number:
    fontFamily: "Readex Pro, system-ui, sans-serif"
    fontSize: "1.25rem"
    fontWeight: 600
  lead:
    fontFamily: "Readex Pro, system-ui, sans-serif"
    fontSize: "1.0625rem"
    fontWeight: 400
  body-lg:
    fontFamily: "Readex Pro, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
  small:
    fontFamily: "Readex Pro, system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
  caption:
    fontFamily: "Readex Pro, system-ui, sans-serif"
    fontSize: "0.75rem"
    fontWeight: 400
  micro:
    fontFamily: "Readex Pro, system-ui, sans-serif"
    fontSize: "0.6875rem"
    fontWeight: 600
rounded:
  rail: "2px"
  line-chip: "3px"
  printer-mouth: "5px"
  slot: "7px"
  machine-screen: "12px"
  machine-foot: "14px"
  machine-top: "22px"
  tag: "4px"
  badge: "6px"
  control: "8px"
  card: "10px"
  station: "50%"
spacing:
  row-y: "18px"
  row-x: "24px"
  card: "28px"
  gutter: "32px"
components:
  button-primary:
    backgroundColor: "{colors.slate-signal}"
    textColor: "{colors.platform-white}"
    rounded: "{rounded.control}"
    padding: "0 18px"
    height: "44px"
  button-primary-hover:
    backgroundColor: "{colors.slate-signal-deep}"
  button-quiet:
    backgroundColor: "transparent"
    textColor: "{colors.ink}"
    rounded: "{rounded.control}"
    height: "44px"
  badge-urgent:
    backgroundColor: "{colors.terracotta-urgent}"
    textColor: "{colors.platform-white}"
    rounded: "{rounded.badge}"
  card:
    backgroundColor: "{colors.platform-white}"
    rounded: "{rounded.card}"
    padding: "{spacing.card}"
  topbar:
    backgroundColor: "{colors.night-stone}"
    textColor: "{colors.platform-white}"
    height: "64px"
---

# Design System: Fixlane

## Overview

**Creative North Star: "The Desert Stone Metro"**

Every ticket is a journey on a metro line. Its category is the line, and its lifecycle (New, Triaged, Assigned, In progress, Resolved) is the row of stations it travels. The transit-diagram idea is kept, but the saturated transit inks are replaced by muted earth colours on warm stone. Calm, legible, and quietly local, the interface stays a standard working tool: tabs, rows, forms and buttons are ordinary web controls. The world lends only type, palette, density and one signature move, the line.

Rejected along the way, and not to be revived: bright primary transit colours, Najdi heritage geometry, carbon-copy paper, the generic white helpdesk dashboard.

**Key Characteristics:**
- Warm stone ground with white "platform" cards and a near-black stone header.
- A band of every line colour under the header.
- Each ticket row carries its own 5-station line in its category colour.
- The "Today" panel: a ruled list, label left, large number right.
- One workhorse face (Readex Pro) with tabular figures everywhere.

## Colors

Muted earth inks on stone; colour is reserved for lines, priority and state.

### Primary
- **Slate Signal** (#345e78): primary buttons, links, focus ring, the agent's own line. Deepens to #284b61 on hover.

### Line colours (one per category)
- **Electrical** (#b8913a), **Plumbing** (#3f6e8c), **HVAC** (#6f8b5e), **Furniture** (#b07a4f), **IT** (#7d5a7a), **Cleaning** (#4f8580), **Other** (#8c8275).

### Neutral
- **Stone Ground** (#f1ece4): page field. **Platform White** (#fffdf9): cards. **Platform Shade** (#f7f2ea): row hover, reply quote. **Seam** (#e6ddd0): dividers. **Rail Bed** (#ddd4c7): untravelled track. **Ink** (#2b2a26) and **Ink Muted** (#675f54): text. **Night Stone** (#2b2a26): header.

### State
- **Terracotta Urgent** (#a8482f): solid Urgent badge and the "High or urgent" count. High, Medium and Low use soft tints (#f3ded3, #f2e8cf, #e8e3da) with deep text.
- Dark theme: night stone (#1c1a17) ground, #262420 cards, and the same lines brightened (for example HVAC #93ae82, Plumbing #6e9bb8).

### Named Rules
**The Line Is the Category Rule.** A category colour appears only as a line, a station or the category swatch, never as a fill behind text.

**The Terracotta Is Urgent Rule.** The only solid saturated fills in the app are the Urgent badge and the Urgent ticket stub.

## Typography

**Font:** Readex Pro (self-hosted variable, `frontend/src/fonts/`), falling back to system-ui. One family does every job, with tabular figures on so IDs, rooms and counts align.

### Hierarchy
- **Display** (600, clamp to 3rem, 1.08, -0.03em): the login tagline only.
- **Headline** (600, 1.875rem, 1.2): page titles.
- **Title** (600, 1.125rem): card and panel headings.
- **Body** (400, 15px, 1.55, max 68ch for prose).
- **Label** (600, 0.8125rem): form labels, badges, station names.
- **Supporting sizes:** stat numbers in the Today panel (1.5rem), the stub's ticket number (1.25rem), the brand name (1.3rem), the login lead (1.0625rem), row titles (1rem), secondary text (0.875rem), captions (0.75rem), and tags plus the stub's "Ticket" label (0.6875rem).

## Layout

Centred shell up to 1200px with 44px top padding. Working views use a two-column grid: content plus a 320px Today panel with a 32px gutter. The panel is sticky on desktop and moves above the content below 1000px. Queue rows use a three-column grid (details | 240px line | 120px meta) that stacks below 720px. Review pairs the suggestion with a 340px decision panel. Every control is at least 44px tall.

## Elevation & Depth

Flat with one soft lift. Cards and the Today panel share `0 1px 2px rgba(60,45,25,.06), 0 2px 8px rgba(60,45,25,.05)` plus a 1px seam border. The decision panel takes a 2px Slate Signal border, not a shadow.

## Shapes

Gentle radii: tags 4px, badges 6px, controls 8px, cards 10px. Stations are perfect circles on 4px rounded rails (6px on the large Review line).

## Components

- **Metro line (signature).** Five ring stations on a rail. Filled stations are behind the ticket, the ringed station with a halo is "you are here", and the travelled rail is in the category colour. Small rows add a caption ("HVAC line · at New"). A Duplicate keeps a dashed rail with no progress.
- **Today panel.** A white card titled "Today" (or "Your tickets"), with ruled rows: label left, a 1.5rem number right, terracotta for urgent counts and amber for flagged counts when they are non-zero.
- **Ticket log (ticket page).** The ticket page is one card split in two: the ticket on the left, and on the right a printer column (360px; below the ticket on narrow screens) with a "Ticket log · live" lamp (grey and "complete" once resolved) and a dark slot. Out of the slot hangs a receipt with a torn zigzag foot: a stub header (FIXLANE, the ticket number, the line), then one line per station on a vertical rail in the category colour. Each line gives the station, its time, and who or what moved it ("Approved by SUP-01 → TECH-01"); small "+ 52 min" notes show the time between stations. Passed stations are filled dots, the current one is a ring with a blinking print cursor, the next one is dashed and says what it is waiting for. The footer says how far along the ticket is. The receipt slides out once when the page opens. In dark mode the paper is #34312b.
- **Sign-in passes.** On the sign-in page the three demo accounts are paper tickets in the same shape as the list rows: the body holds the avatar, name and one-line description; the stub says "Pass", the role and "Enter". Reporter stubs use the ok tint (green), the supervisor stub is inverted (ink on the page colour), so the one account that decides stands apart.

- **Stamped ticket (How it works).** Under the sign-in headline, one ticket explains the flow: three dashed stamp slots and a dark stub (T-1007). The reporter's slot holds a green "Filed" stamp, the agent's a slate "Read" stamp, both tilted and pressed in once on load; the supervisor's slot holds an empty dashed "Sign here" circle. The note below says only the supervisor's stamp assigns the work. Screen readers hear an ordered list of the three steps.
- **Ticket (list row).** Every ticket in Queue and My tickets is shaped like a paper ticket: a white body (title, place and time, the "Agent" note, status badges, the metro line) and a 150px tear-off stub (104px on phones) separated by a dashed tear line with 11px round notches cut top and bottom. The stub shows the ticket number and is filled with its priority colour: Urgent is solid terracotta with white text, High #f3ded3, Medium #f2e8cf, Low and none #e8e3da. On hover the ticket lifts by 1px.
- **Ticket machine (Report a problem).** The report form sits on the white screen of a sand-stone ticket machine (#d8cbb6, edge #bfb099; dark theme #4a4339). The machine's top edge carries a status lamp (green Ready, blinking amber while the agent works), the FIXLANE name, a spoken status line, and the six line colours. Under the screen: Print my ticket, then a dark slot. After printing, the finished ticket (the same Ticket component, in its priority colour) slides out of the slot once, the controls become View ticket / Report another problem / My tickets, and the agent's suggestion card follows. A How it works card sits beside it. While the agent works, its progress shows on the machine's display panel: a dark #2b2a26 screen with an amber (#f0c66e) readout of the current step and five lamps that light one by one (the last lights only when the answer arrives), while a strip of paper feeds out of the slot. Printing plays a short synthesised printer sound (motor hum, print-head ticks, paper tear) lasting as long as the slide-out; a Sound switch on the machine turns it off and the choice is remembered.
- **Buttons.** Primary is Slate Signal; quiet is outlined with Ink on hover; disabled drops to 55% opacity.
- **Tabs.** Text tabs with counts; the active tab is Ink with a 3px underline.
- **Inputs.** A 1px #8c8275 border, 8px radius, Ink border on hover, and a 3px Slate focus ring; invalid fields take a terracotta border.
- **Header.** Night Stone bar with the line band; the active nav item gets an ochre underline.

## Do's and Don'ts

### Do:
- **Do** draw a ticket's progress as its metro line, coloured by category; on the ticket page, as the printed ticket log.
- **Do** keep the Today panel beside every list view.
- **Do** show list tickets as paper tickets whose stub takes the priority colour.
- **Do** pair every agent verdict with its reason.
- **Do** use SVG icons from `components/Icons.tsx` in one 2px stroke.

### Don't:
- **Don't** put kickers or eyebrows above headings.
- **Don't** use bright primary transit inks; the palette is muted earth.
- **Don't** use unicode glyphs (✓ › ←) as icons.
- **Don't** fill large areas with line colours.
