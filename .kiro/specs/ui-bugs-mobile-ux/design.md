# UI Bugs Mobile UX — Bugfix Design

## Overview

Eight UI/UX defects across the Forma fitness app's Progress screen (StrengthTab, PRBoardTab), Add Exercise bottom sheet (ExerciseSearch), and Active Session screen degrade the mobile experience. The bugs range from missing features (multi-exercise overview, EST 1RM calculation) to layout issues (column alignment, scrollbar visibility, keyboard pushing content) and touch target sizing. The fix strategy addresses each defect with targeted component-level changes while preserving existing functionality.

## Glossary

- **Bug_Condition (C)**: The set of UI states/interactions where visual or functional defects are present — missing overview chart, misaligned columns, empty 1RM values, visible scrollbar, small touch targets, keyboard occlusion, misaligned button content, undersized FAB
- **Property (P)**: The desired correct rendering and interaction behavior for each affected component
- **Preservation**: Existing behaviors that must remain unchanged — exercise selection/chart display, PR data display, exercise search/selection, horizontal scroll, session save flow, bottom sheet mechanics
- **StrengthTab**: Component at `src/components/progress/StrengthTab.tsx` showing strength progression charts
- **PRBoardTab**: Component at `src/components/progress/PRBoardTab.tsx` displaying personal records in a table
- **ExerciseSearch**: Component at `src/components/log/ExerciseSearch.tsx` for filtering and selecting exercises
- **ActiveSession**: Page at `src/pages/ActiveSession.tsx` with the session logging interface
- **Epley Formula**: EST 1RM = weight × (1 + reps/30)

## Bug Details

### Bug Condition

The bugs manifest across four components when users interact with the Progress screen, Add Exercise sheet, or Active Session screen on mobile devices. Each defect is independently triggerable.

**Formal Specification:**
```
FUNCTION isBugCondition(input)
  INPUT: input of type { component: string, interaction: string, viewport: string }
  OUTPUT: boolean
  
  RETURN (input.component == "StrengthTab" AND input.interaction == "open")
         OR (input.component == "PRBoardTab" AND input.interaction == "view" AND input.viewport == "mobile")
         OR (input.component == "PRBoardTab" AND input.interaction == "view_est1rm")
         OR (input.component == "ExerciseSearch" AND input.interaction == "view_tags")
         OR (input.component == "ExerciseSearch" AND input.interaction == "tap_tag" AND input.viewport == "mobile")
         OR (input.component == "ExerciseSearch" AND input.interaction == "keyboard_open")
         OR (input.component == "ActiveSession" AND input.interaction == "view_action_buttons")
         OR (input.component == "ActiveSession" AND input.interaction == "tap_media_fab")
END FUNCTION
```

### Examples

- **Defect 1.1**: User opens StrengthTab → sees only a search box and single-exercise chart instead of a multi-exercise overview
- **Defect 1.2**: User views PRBoardTab on 375px phone → columns are cramped, text truncates poorly due to fixed `grid-cols-[1fr_4rem_3rem_4.5rem_1.5rem]`
- **Defect 1.3**: User views PRBoardTab → EST 1RM column shows the raw `pr.estimated1RM` value (which is actually populated from `prEngine.ts`), but the column header says "Est 1RM" suggesting a display/calculation issue
- **Defect 1.4**: User opens ExerciseSearch → horizontal scrollbar visible on body part and exercise type filter rows (no `scrollbar-hide` class)
- **Defect 1.5**: User taps body part badge → touch target is only `py-0.5` (~20px height) from Badge component, well below 36px minimum
- **Defect 1.6**: User taps search input in bottom sheet → keyboard pushes viewport up but bottom sheet content gets hidden behind keyboard
- **Defect 1.7**: User views Exercise/Cardio buttons → `flex items-center justify-center` on Button but parent flex layout may not center content within the secondary variant styling
- **Defect 1.8**: User taps camera FAB → button is `h-12 w-12` (48×48) but positioned at `bottom-20 right-4` which may be hard to reach; touch target is borderline

## Expected Behavior

### Preservation Requirements

**Unchanged Behaviors:**
- Selecting a specific exercise in StrengthTab must continue to display its line chart with correct Est. 1RM data points
- PR Board must continue to display exercise names, weight values, rep counts, trophy indicators for recent PRs, and delete button
- Selecting an exercise from search results must continue to add it to the active session
- Horizontal scrolling through filter tags must continue to work smoothly
- Finish/Save button must continue to end session, calculate PRs, and navigate to summary
- All bottom sheets must continue to display with rounded corners, drag handle, backdrop overlay, and close-on-tap behavior

**Scope:**
All interactions that do NOT involve the eight identified defect conditions should be completely unaffected. This includes:
- Chart rendering logic for individual exercises
- PR calculation logic in `prEngine.ts`
- Exercise database queries and filtering logic
- Session state management (useSessionStore)
- Navigation between tabs and pages
- Data persistence (Dexie/IndexedDB operations)

## Hypothesized Root Cause

Based on code analysis, the root causes are:

1. **StrengthTab Missing Overview (1.1)**: The component is designed as single-exercise-only — it has a search/select pattern but no multi-exercise aggregation view. The entire component needs an additional "overview" mode with multi-line chart.

2. **PRBoardTab Column Alignment (1.2)**: The grid template `grid-cols-[1fr_4rem_3rem_4.5rem_1.5rem]` uses fixed widths that become cramped on narrow viewports (< 375px). The fixed sizes don't scale with viewport.

3. **PRBoardTab EST 1RM Display (1.3)**: Looking at the code, `pr.estimated1RM` IS displayed (`<span>{pr.estimated1RM}</span>`). The `PersonalRecord` type has `estimated1RM` field and `prEngine.ts` calculates it. The bug report says EST 1RM is "empty" — this likely means older PRs created before the field was added have `undefined`/`null` values. The fix should calculate on-the-fly as fallback: `pr.estimated1RM ?? (pr.weightKg * (1 + pr.reps / 30))`.

4. **ExerciseSearch Scrollbar Visible (1.4)**: The filter rows use `overflow-x-auto` without hiding the scrollbar. Missing `scrollbar-hide` utility or equivalent CSS.

5. **ExerciseSearch Touch Targets (1.5)**: Badge component uses `py-0.5` (2px vertical padding) resulting in ~20px height. The wrapping `<button>` has no padding of its own. Touch target is well below 36px minimum.

6. **Keyboard Pushing Content (1.6)**: The BottomSheet uses `max-h-[90dvh]` and `fixed inset-x-0 bottom-0`. When the virtual keyboard opens on mobile, `dvh` recalculates but the content may still be hidden. Needs `visualViewport` API or `padding-bottom` adjustment.

7. **Button Center Alignment (1.7)**: The Exercise/Cardio buttons use `<Button variant="secondary" className="flex-1 flex items-center justify-center gap-2">`. The Button component may apply its own flex/padding that conflicts. Need to verify the Button's internal styling.

8. **Camera FAB Size (1.8)**: The button is `h-12 w-12` which is exactly 48×48px — technically meeting minimum but the positioning `bottom-20 right-4` may make it hard to reach. Increasing to `h-14 w-14` (56px) with adjusted positioning improves ergonomics.

## Correctness Properties

Property 1: Bug Condition - Multi-Exercise Overview Display

_For any_ state where the StrengthTab is opened with 2+ exercises having logged data, the fixed component SHALL display a combined overview chart showing estimated 1RM trends for all exercises with the ability to select/deselect individual exercises and an info button explaining the chart.

**Validates: Requirements 2.1**

Property 2: Bug Condition - PR Board Column Alignment

_For any_ viewport width ≥ 320px where the PRBoardTab displays records, the fixed component SHALL render columns (EXERCISE, WEIGHT, REPS, EST 1RM, actions) with proper alignment using responsive widths that don't cramp or overlap.

**Validates: Requirements 2.2**

Property 3: Bug Condition - EST 1RM Calculation Display

_For any_ PersonalRecord entry displayed in the PRBoardTab, the fixed component SHALL show a calculated EST 1RM value using the Epley formula (weight × (1 + reps/30)), falling back to runtime calculation if the stored value is missing.

**Validates: Requirements 2.3**

Property 4: Bug Condition - Hidden Scrollbar with Touch Scroll

_For any_ state where the ExerciseSearch filter tag rows have overflow content, the fixed component SHALL hide the visible scrollbar while maintaining horizontal swipe scrolling functionality.

**Validates: Requirements 2.4**

Property 5: Bug Condition - Filter Tag Touch Targets

_For any_ filter tag (body part or exercise type) rendered in ExerciseSearch, the fixed component SHALL provide a tappable area with minimum height of 36px for comfortable mobile interaction.

**Validates: Requirements 2.5**

Property 6: Bug Condition - Keyboard-Aware Bottom Sheet

_For any_ state where the keyboard opens while the ExerciseSearch bottom sheet is active, the fixed component SHALL adjust layout so search results remain visible above the keyboard.

**Validates: Requirements 2.6**

Property 7: Bug Condition - Action Button Center Alignment

_For any_ rendering of the Exercise and Cardio action buttons on the active session screen, the fixed component SHALL render icon and text center-aligned both horizontally and vertically within the button.

**Validates: Requirements 2.7**

Property 8: Bug Condition - Media FAB Touch Target

_For any_ rendering of the camera/media floating action button, the fixed component SHALL provide a touch target of at least 48×48px with adequate visual size and spacing from screen edges.

**Validates: Requirements 2.8**

Property 9: Preservation - Existing Functionality Unchanged

_For any_ interaction that does NOT involve the eight bug conditions (exercise chart display, PR data correctness, exercise selection, horizontal scrolling, session save, bottom sheet mechanics), the fixed code SHALL produce exactly the same behavior as the original code.

**Validates: Requirements 3.1, 3.2, 3.3, 3.4, 3.5, 3.6**

## Fix Implementation

### Changes Required

**File**: `src/components/progress/StrengthTab.tsx`

**Changes**:
1. **Add overview mode**: Default view shows a multi-line chart with all exercises (Est 1RM trends). Each exercise is a separate colored line.
2. **Add select/deselect toggles**: Render exercise list with checkboxes/toggles to filter which lines appear on the chart.
3. **Add info button**: Small info icon/tooltip explaining "This chart shows estimated one-rep max progression over time."
4. **Preserve single-exercise mode**: Keep the existing search-and-select behavior as a secondary "detail" view.

---

**File**: `src/components/progress/PRBoardTab.tsx`

**Changes**:
1. **Fix column alignment**: Change grid template from `grid-cols-[1fr_4rem_3rem_4.5rem_1.5rem]` to responsive widths: `grid-cols-[1fr_3.5rem_2.5rem_4rem_1.5rem]` or use `min-w-0` with truncation.
2. **Add fallback EST 1RM calculation**: Display `pr.estimated1RM ?? Math.round(pr.weightKg * (1 + pr.reps / 30) * 10) / 10` to handle records missing the calculated value.

---

**File**: `src/components/log/ExerciseSearch.tsx`

**Changes**:
1. **Hide scrollbar**: Add `scrollbar-hide` class (or inline `[&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]`) to body part and exercise type filter rows.
2. **Increase touch targets**: Wrap Badge in a button with `min-h-[36px] py-2` padding or apply larger padding directly to the Badge when used as filter tags.
3. **Keyboard handling**: Add `pb-[env(keyboard-inset-bottom,0)]` or use a `useEffect` with `visualViewport` resize listener to add bottom padding when keyboard is open.

---

**File**: `src/pages/ActiveSession.tsx`

**Changes**:
1. **Center-align action buttons**: Ensure the Exercise/Cardio buttons render with `items-center justify-center` properly — may need to override Button's internal styling with `!flex !items-center !justify-center`.
2. **Increase media FAB size**: Change `h-12 w-12` to `h-14 w-14` (56×56px) and adjust icon size from 20 to 24. Adjust positioning to `bottom-24 right-5` for better reachability.

---

**File**: `src/components/ui/BottomSheet.tsx`

**Changes**:
1. **Keyboard awareness**: Add viewport resize handling to adjust bottom sheet height when virtual keyboard is present. Use CSS `env(keyboard-inset-bottom)` or JavaScript `visualViewport` API.

---

**File**: `src/index.css` (or Tailwind config)

**Changes**:
1. **Add scrollbar-hide utility**: If not already present, add a `scrollbar-hide` utility class for cross-browser scrollbar hiding.

## Testing Strategy

### Validation Approach

The testing strategy follows a two-phase approach: first, surface counterexamples that demonstrate the bugs on unfixed code, then verify fixes work correctly and preserve existing behavior.

### Exploratory Bug Condition Checking

**Goal**: Surface counterexamples that demonstrate bugs BEFORE implementing fixes. Confirm or refute root cause analysis.

**Test Plan**: Write component tests using Vitest + Testing Library that render each component and assert the expected visual/behavioral properties. Run on unfixed code to observe failures.

**Test Cases**:
1. **StrengthTab Overview Test**: Render StrengthTab with mock data → assert multi-exercise overview is shown (will fail — no overview mode exists)
2. **PRBoardTab Alignment Test**: Render PRBoardTab at 375px width → measure column positions → assert no overlap (will fail — fixed widths cause cramping)
3. **PRBoardTab EST 1RM Test**: Render PRBoardTab with records where `estimated1RM` is undefined → assert calculated value shown (will fail — displays empty/undefined)
4. **ExerciseSearch Scrollbar Test**: Render ExerciseSearch → check computed style for scrollbar visibility (will fail — scrollbar visible)
5. **ExerciseSearch Touch Target Test**: Render filter tags → measure button height → assert ≥ 36px (will fail — ~20px)
6. **Bottom Sheet Keyboard Test**: Simulate keyboard open → assert content remains visible (will fail — no keyboard handling)
7. **Button Alignment Test**: Render Exercise/Cardio buttons → assert icon and text are vertically centered (may fail depending on Button internals)
8. **FAB Size Test**: Render camera button → assert dimensions ≥ 48×48px (borderline — currently exactly 48px)

**Expected Counterexamples**:
- StrengthTab renders only search+single chart, no overview
- PRBoardTab EST 1RM cells empty for legacy records
- Badge touch targets measure ~20px height
- Scrollbar is visible in computed styles

### Fix Checking

**Goal**: Verify that for all inputs where bug conditions hold, the fixed components produce expected behavior.

**Pseudocode:**
```
FOR ALL input WHERE isBugCondition(input) DO
  result := renderFixedComponent(input)
  ASSERT expectedBehavior(result)
END FOR
```

### Preservation Checking

**Goal**: Verify that for all inputs where bug conditions do NOT hold, the fixed components produce the same result as the original.

**Pseudocode:**
```
FOR ALL input WHERE NOT isBugCondition(input) DO
  ASSERT renderOriginalComponent(input) = renderFixedComponent(input)
END FOR
```

**Testing Approach**: Property-based testing is recommended for preservation checking because:
- It generates many exercise/PR data combinations automatically
- It catches edge cases in chart rendering and data display
- It provides strong guarantees that non-buggy interactions remain unchanged

**Test Plan**: Snapshot/observe behavior on unfixed code for non-bug interactions, then write property-based tests verifying identical behavior after fix.

**Test Cases**:
1. **Exercise Selection Preservation**: Verify selecting an exercise still shows its individual chart with correct data points
2. **PR Data Display Preservation**: Verify exercise names, weights, reps, trophy icons, and delete buttons still render correctly
3. **Exercise Add Preservation**: Verify selecting from search results still adds exercise to session
4. **Horizontal Scroll Preservation**: Verify filter tags still scroll horizontally via touch
5. **Session Flow Preservation**: Verify Finish button still ends session and navigates to summary
6. **Bottom Sheet Mechanics Preservation**: Verify sheets still open/close with animations, backdrop, and drag handle

### Unit Tests

- Test StrengthTab renders overview chart with multiple exercise lines when data exists
- Test StrengthTab select/deselect toggles filter chart lines
- Test PRBoardTab renders EST 1RM values (both stored and calculated fallback)
- Test PRBoardTab columns don't overflow on 320px viewport
- Test ExerciseSearch filter tags have ≥36px touch targets
- Test ExerciseSearch scrollbar is hidden via CSS
- Test ActiveSession Exercise/Cardio buttons have centered content
- Test ActiveSession camera FAB is ≥48px

### Property-Based Tests

- Generate random sets of PersonalRecord data (with and without `estimated1RM`) and verify PRBoardTab always shows a calculated value
- Generate random exercise log data and verify StrengthTab overview chart includes all exercises with ≥2 sessions
- Generate random filter tag states and verify ExerciseSearch preserves selection/deselection behavior
- Generate random session states and verify ActiveSession preserves all non-UI-bug functionality

### Integration Tests

- Test full flow: open Progress → Strength tab → see overview → select/deselect exercises → verify chart updates
- Test full flow: open Progress → PR Board → verify all columns aligned and EST 1RM populated
- Test full flow: start session → open Add Exercise → scroll tags → tap tag → verify filter applies
- Test full flow: start session → tap camera FAB → verify media picker opens
- Test keyboard flow: open Add Exercise → tap search → keyboard opens → verify results still visible
