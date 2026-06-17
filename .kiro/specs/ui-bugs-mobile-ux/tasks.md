# Implementation Plan

- [ ] 1. Write bug condition exploration tests
  - **Property 1: Bug Condition** - Mobile UI Defects Across Progress, ExerciseSearch, and ActiveSession
  - **CRITICAL**: These tests MUST FAIL on unfixed code - failure confirms the bugs exist
  - **DO NOT attempt to fix the tests or the code when they fail**
  - **NOTE**: These tests encode the expected behavior - they will validate the fixes when they pass after implementation
  - **GOAL**: Surface counterexamples that demonstrate the 8 UI bugs exist
  - **Scoped PBT Approach**: For each deterministic UI bug, scope the property to the concrete rendering case that triggers it
  - Test cases to write (using Vitest + Testing Library):
    - StrengthTab: Render with 2+ exercises having logged data → assert multi-exercise overview chart is rendered with select/deselect toggles and info button (will FAIL — only search+single chart exists)
    - PRBoardTab Alignment: Render at 375px width with records → assert grid columns use responsive widths without cramping
    - PRBoardTab EST 1RM: Render with PersonalRecord entries where `estimated1RM` is undefined → assert a calculated fallback value is displayed (will FAIL — shows empty)
    - ExerciseSearch Scrollbar: Render filter tag rows → assert scrollbar-hide CSS is applied (will FAIL — scrollbar visible)
    - ExerciseSearch Touch Targets: Render filter tags → assert minimum tappable height ≥ 36px (will FAIL — ~20px from py-0.5)
    - BottomSheet Keyboard: Simulate keyboard open via visualViewport resize → assert bottom sheet adjusts layout (will FAIL — no keyboard handling)
    - ActiveSession Buttons: Render Exercise/Cardio buttons → assert icon and text are center-aligned within button (will FAIL if Button internals conflict)
    - ActiveSession FAB: Render camera FAB → assert dimensions ≥ 56×56px (will FAIL — currently 48×48)
  - Run tests on UNFIXED code
  - **EXPECTED OUTCOME**: Tests FAIL (this is correct - it proves the bugs exist)
  - Document counterexamples: StrengthTab has no overview mode, PRBoardTab EST 1RM cells empty for legacy records, Badge touch targets ~20px, scrollbar visible in computed styles
  - Mark task complete when tests are written, run, and failures are documented
  - _Requirements: 1.1, 1.2, 1.3, 1.4, 1.5, 1.6, 1.7, 1.8_

- [ ] 2. Write preservation property tests (BEFORE implementing fix)
  - **Property 2: Preservation** - Existing Functionality Unchanged for Non-Bug Interactions
  - **IMPORTANT**: Follow observation-first methodology
  - Observe behavior on UNFIXED code for non-buggy inputs:
    - Observe: Selecting a specific exercise in StrengthTab displays its line chart with correct Est. 1RM data points
    - Observe: PRBoardTab renders exercise names, weight values, rep counts, trophy indicators, and delete buttons correctly
    - Observe: Selecting an exercise from ExerciseSearch results adds it to the active session
    - Observe: Horizontal scrolling through filter tags works smoothly via touch
    - Observe: Bottom sheets open with rounded corners, drag handle, backdrop overlay, and close-on-backdrop-tap
  - Write property-based tests capturing observed behavior patterns:
    - Generate random PersonalRecord data (with valid `estimated1RM`) → verify PRBoardTab renders exercise name, weight, reps, trophy, delete button for each record
    - Generate random exercise log data → verify StrengthTab single-exercise chart renders correctly when an exercise is selected
    - Generate random filter tag selections → verify ExerciseSearch preserves selection/deselection behavior and adds exercises to session on select
    - Verify BottomSheet mechanics: open/close, backdrop tap, drag handle presence, rounded corners
  - Run tests on UNFIXED code
  - **EXPECTED OUTCOME**: Tests PASS (this confirms baseline behavior to preserve)
  - Mark task complete when tests are written, run, and passing on unfixed code
  - _Requirements: 3.1, 3.2, 3.3, 3.4, 3.5, 3.6_

- [ ] 3. Fix for Mobile UI/UX defects across Progress, ExerciseSearch, and ActiveSession

  - [ ] 3.1 Add scrollbar-hide utility to global CSS
    - Add `.scrollbar-hide` class to `src/index.css` with cross-browser scrollbar hiding rules
    - Include `[&::-webkit-scrollbar]:hidden`, `[-ms-overflow-style:none]`, `[scrollbar-width:none]`
    - _Bug_Condition: isBugCondition(input) where component="ExerciseSearch" AND interaction="view_tags"_
    - _Expected_Behavior: Hide visible scrollbar while maintaining horizontal swipe scroll_
    - _Requirements: 2.4_

  - [ ] 3.2 Fix ExerciseSearch scrollbar, touch targets, and keyboard handling
    - Apply `scrollbar-hide` class to body part and exercise type filter tag row containers
    - Increase touch targets on filter tag buttons: add `min-h-[36px] py-2` padding to badge/button wrappers
    - Add keyboard awareness: use `visualViewport` resize listener or `pb-[env(keyboard-inset-bottom,0)]` to add bottom padding when keyboard opens
    - _Bug_Condition: isBugCondition(input) where component="ExerciseSearch" AND interaction IN ("view_tags", "tap_tag", "keyboard_open")_
    - _Expected_Behavior: Scrollbar hidden, touch targets ≥ 36px, content visible above keyboard_
    - _Preservation: Horizontal scrolling still works, exercise selection still adds to session, filter tags still toggle correctly_
    - _Requirements: 2.4, 2.5, 2.6_

  - [ ] 3.3 Fix BottomSheet keyboard awareness
    - Add `visualViewport` API resize handling to adjust bottom sheet height/padding when virtual keyboard is present
    - Use CSS `env(keyboard-inset-bottom)` as fallback or JavaScript-based approach
    - Ensure bottom sheet content remains scrollable and visible above keyboard
    - _Bug_Condition: isBugCondition(input) where component="ExerciseSearch" AND interaction="keyboard_open"_
    - _Expected_Behavior: Bottom sheet adjusts layout so search results remain visible above keyboard_
    - _Preservation: Bottom sheets continue to display with rounded corners, drag handle, backdrop overlay, close-on-tap behavior_
    - _Requirements: 2.6_

  - [ ] 3.4 Fix PRBoardTab column alignment and EST 1RM fallback
    - Change grid template from `grid-cols-[1fr_4rem_3rem_4.5rem_1.5rem]` to responsive widths that render correctly on mobile viewports ≥ 320px
    - Add fallback EST 1RM calculation: display `pr.estimated1RM ?? Math.round(pr.weightKg * (1 + pr.reps / 30) * 10) / 10` for records missing the stored value
    - _Bug_Condition: isBugCondition(input) where component="PRBoardTab" AND interaction IN ("view", "view_est1rm")_
    - _Expected_Behavior: Columns aligned without cramping on mobile viewports; EST 1RM always shows calculated value_
    - _Preservation: Exercise names, weight values, rep counts, trophy indicators, delete buttons still render correctly_
    - _Requirements: 2.2, 2.3_

  - [ ] 3.5 Add StrengthTab multi-exercise overview mode
    - Add default overview mode showing a multi-line chart with Est 1RM trends for all exercises with ≥ 2 logged sessions
    - Add select/deselect toggles for filtering which exercise lines appear on the chart
    - Add info button/tooltip explaining "This chart shows estimated one-rep max progression over time"
    - Preserve existing single-exercise detail view when a specific exercise is selected via search
    - _Bug_Condition: isBugCondition(input) where component="StrengthTab" AND interaction="open"_
    - _Expected_Behavior: Overview chart with all exercises, select/deselect toggles, info button displayed by default_
    - _Preservation: Selecting a specific exercise continues to display its individual line chart with correct data points_
    - _Requirements: 2.1_

  - [ ] 3.6 Fix ActiveSession button alignment and FAB sizing
    - Center-align Exercise/Cardio action buttons: ensure icon and text are center-aligned both horizontally and vertically (override Button internals if needed with explicit flex centering)
    - Increase camera/media FAB from `h-12 w-12` (48px) to `h-14 w-14` (56px) with icon size 24px
    - Adjust FAB positioning for better reachability on mobile
    - _Bug_Condition: isBugCondition(input) where component="ActiveSession" AND interaction IN ("view_action_buttons", "tap_media_fab")_
    - _Expected_Behavior: Buttons center-aligned; FAB ≥ 48px with adequate spacing from edges_
    - _Preservation: Finish/Save button continues to end session, calculate PRs, and navigate to summary_
    - _Requirements: 2.7, 2.8_

  - [ ] 3.7 Verify bug condition exploration tests now pass
    - **Property 1: Expected Behavior** - Mobile UI Defects Fixed
    - **IMPORTANT**: Re-run the SAME tests from task 1 - do NOT write new tests
    - The tests from task 1 encode the expected behavior for all 8 bug conditions
    - When these tests pass, it confirms the expected behavior is satisfied
    - Run bug condition exploration tests from step 1
    - **EXPECTED OUTCOME**: Tests PASS (confirms all 8 bugs are fixed)
    - _Requirements: 2.1, 2.2, 2.3, 2.4, 2.5, 2.6, 2.7, 2.8_

  - [ ] 3.8 Verify preservation tests still pass
    - **Property 2: Preservation** - Non-Bug Interactions Unchanged
    - **IMPORTANT**: Re-run the SAME tests from task 2 - do NOT write new tests
    - Run preservation property tests from step 2
    - **EXPECTED OUTCOME**: Tests PASS (confirms no regressions)
    - Confirm all preservation tests still pass after fixes (no regressions to exercise selection, PR data display, search/add flow, horizontal scrolling, session save, bottom sheet mechanics)

- [ ] 4. Checkpoint - Ensure all tests pass
  - Run full test suite to confirm all exploration tests and preservation tests pass
  - Verify no TypeScript compilation errors across modified files
  - Ensure all tests pass, ask the user if questions arise
