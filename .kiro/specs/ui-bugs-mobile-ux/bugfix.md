# Bugfix Requirements Document

## Introduction

Multiple UI and UX issues affecting the Forma fitness app on mobile devices. These bugs span the Progress screen (Strength Tab and PR Board Tab), the Add Exercise modal during session logging, keyboard interaction with the bottom sheet, and button alignment/sizing on the session editing screen. Together they degrade the mobile user experience with layout problems, poor touch targets, and content visibility issues.

## Bug Analysis

### Current Behavior (Defect)

1.1 WHEN a user opens the Strength Tab on the Progress screen THEN the system only displays a single exercise's strength progress with a search box, requiring manual exercise lookup instead of showing an overview of all exercises

1.2 WHEN a user views the PR Board Tab on the Progress screen THEN the column headers (EXERCISE, WEIGHT, REPS, EST 1RM) and row data do not align properly, appearing cramped on mobile viewports

1.3 WHEN a user views the PR Board Tab THEN the EST 1RM column is empty for all entries despite the column header being present

1.4 WHEN a user opens the Add Exercise bottom sheet during session logging THEN a visible horizontal scrollbar appears on the body part and exercise type tag rows

1.5 WHEN a user attempts to tap body part or exercise type filter tags in the Add Exercise sheet on mobile THEN the touch targets are too small (py-0.5 / text-xs badge height) making them difficult to activate

1.6 WHEN the keyboard opens after tapping the search input inside the Add Exercise bottom sheet THEN the bottom sheet content is obscured by the keyboard, hiding search results

1.7 WHEN a user views the "Exercise" and "Cardio" action buttons on the active session screen THEN the icon and text inside are not visually center-aligned

1.8 WHEN a user attempts to tap the camera/media floating action button on the active session screen THEN the button is relatively small (h-12 w-12) and positioned where it can be hard to reach

### Expected Behavior (Correct)

2.1 WHEN a user opens the Strength Tab on the Progress screen THEN the system SHALL display a combined overview chart showing estimated 1RM trends for all exercises by default, with the ability to select/deselect individual exercises to filter the view, and an info button explaining that the chart shows estimated one-rep max progression

2.2 WHEN a user views the PR Board Tab on the Progress screen THEN the system SHALL display columns (EXERCISE, WEIGHT, REPS, EST 1RM) with proper alignment using consistent column widths that render correctly on mobile viewports without cramping

2.3 WHEN a user views the PR Board Tab THEN the system SHALL display calculated EST 1RM values (using Epley formula: weight × (1 + reps/30)) for each personal record entry

2.4 WHEN a user opens the Add Exercise bottom sheet during session logging THEN the system SHALL hide the horizontal scrollbar on filter tag rows while still allowing horizontal scroll via touch swipe (using CSS scrollbar-hide or equivalent)

2.5 WHEN a user attempts to tap body part or exercise type filter tags in the Add Exercise sheet on mobile THEN the system SHALL provide touch targets with a minimum tappable height of 36px (py-2 or equivalent) for comfortable mobile interaction

2.6 WHEN the keyboard opens after tapping the search input inside the Add Exercise bottom sheet THEN the system SHALL adjust the bottom sheet position or layout so that search results remain visible above the keyboard

2.7 WHEN a user views the "Exercise" and "Cardio" action buttons on the active session screen THEN the system SHALL render the icon and text center-aligned both horizontally and vertically within the button

2.8 WHEN a user attempts to tap the camera/media floating action button on the active session screen THEN the system SHALL provide a touch target of at least 48×48px with adequate spacing from screen edges for easy mobile interaction

### Unchanged Behavior (Regression Prevention)

3.1 WHEN a user searches for and selects a specific exercise in the Strength Tab THEN the system SHALL CONTINUE TO display the line chart for that selected exercise with correct Est. 1RM data points

3.2 WHEN a user views the PR Board Tab with valid personal records THEN the system SHALL CONTINUE TO display exercise names, weight values, rep counts, trophy indicators for recent PRs, and the delete button for each entry

3.3 WHEN a user selects an exercise from the Add Exercise search results THEN the system SHALL CONTINUE TO add that exercise to the active session correctly

3.4 WHEN a user scrolls horizontally through filter tags in the Add Exercise sheet THEN the system SHALL CONTINUE TO allow smooth horizontal scrolling through all available tags

3.5 WHEN a user taps the Finish/Save button on the active session screen THEN the system SHALL CONTINUE TO end the session, calculate PRs, and navigate to the summary screen

3.6 WHEN a user opens any bottom sheet in the app THEN the system SHALL CONTINUE TO display the sheet with the rounded top corners, drag handle, backdrop overlay, and close-on-backdrop-tap behavior
