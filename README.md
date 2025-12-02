# Calendar App (React + Vite)

A small calendar application built with React and Vite. This project provides a compact UI to view months, select dates, and add/edit/delete simple events stored in component state.

## Overview

Purpose:
- Provide a lightweight, responsive calendar UI with an events panel.
- Demonstrate component state management, responsive CSS, and basic accessibility guidance.

Core features:
- Month navigation (previous / next).
- Select a date (today and future dates only) to add an event.
- Add or edit an event: time (HH:MM) and short text (max 60 chars).
- Delete events.
- Responsive layout and a dark-themed UI with a popup event editor.

Event data shape (in memory):
- Events are kept in React state as:
  {
    id: number,
    date: Date,
    time: "HH:MM",
    text: string
  }

Note: Events are not persisted — refreshing the page clears them.

## Quick start

1. Install
   - npm install
   - or yarn

2. Run development server
   - npm run dev
   - open the provided localhost URL

3. Build
   - npm run build
   - npm run preview

## Usage

- Navigate months with the chevrons in the header.
- Click a day (today or later) to open the event popup.
- Enter hours and minutes (numeric fields), add a description (<= 60 chars), then Add Event / Update Event.
- Use the edit icon on an event to re-open it for editing; use the delete icon to remove it.

Accessibility & integration notes:
- Replace decorative icon <i> elements with semantic <button> elements and provide aria-label attributes for screen readers.
- When the event popup opens, move focus to the first input and trap focus inside the popup; restore focus to the trigger on close.
- Synchronize visual state (e.g., .current-day) with ARIA attributes (aria-current, aria-selected) for assistive tech.

Styling & responsive behavior:
- Styles live in `src/index.css` and `src/Components/CalendarApp.css`.
- The UI uses clamp(), aspect-ratio and cqi for responsive sizing. Consider extracting repeated colors and radii into CSS variables for theming.
- Mobile behavior: the layout stacks vertically and the popup repositions centrally.

Development notes:
- The app stores events in local component state (no backend). For persistence, add localStorage or a simple API.
- Consider converting icon elements to accessible buttons and adding keyboard handlers (Enter/Space) for activation.

Contributing
- Fork, add improvements (accessibility, persistence, tests), and open a PR.
- Keep changes focused and add brief notes to the README for any new functionality.

License
- No license specified. Add one if you plan to share or publish this project.
