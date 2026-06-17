import { db } from './index'
import type { Program, ProgramSplit, Template, TemplateExercise } from '@/types'

interface SeedExercise { name: string; sets: number; reps: number | null }
interface SeedSplit { label: string; exercises: SeedExercise[] }
interface SeedProgram { name: string; description: string; splits: SeedSplit[] }

const PROGRAMS: SeedProgram[] = [
  {
    name: 'Push Pull Legs — 6-Day',
    description: 'Classic 6-day PPL with A/B variants for each split, maximizing volume and frequency.',
    splits: [
      { label: 'Push A', exercises: [{ name: 'Flat Barbell Bench Press', sets: 4, reps: 8 }, { name: 'Overhead Press (Barbell)', sets: 4, reps: 8 }, { name: 'Incline Dumbbell Press', sets: 3, reps: 10 }, { name: 'Lateral Raise', sets: 3, reps: 12 }, { name: 'Tricep Pushdown (Rope)', sets: 3, reps: 12 }] },
      { label: 'Pull A', exercises: [{ name: 'Barbell Row', sets: 4, reps: 8 }, { name: 'Lat Pulldown', sets: 4, reps: 10 }, { name: 'Seated Cable Row', sets: 3, reps: 10 }, { name: 'Face Pull', sets: 3, reps: 15 }, { name: 'Barbell Curl', sets: 3, reps: 12 }] },
      { label: 'Legs A', exercises: [{ name: 'Barbell Squat', sets: 4, reps: 8 }, { name: 'Romanian Deadlift', sets: 3, reps: 10 }, { name: 'Leg Press', sets: 3, reps: 12 }, { name: 'Leg Curl (Lying)', sets: 3, reps: 12 }, { name: 'Standing Calf Raise', sets: 4, reps: 15 }] },
      { label: 'Push B', exercises: [{ name: 'Dumbbell Bench Press', sets: 4, reps: 10 }, { name: 'Arnold Press', sets: 3, reps: 10 }, { name: 'Machine Chest Press', sets: 3, reps: 12 }, { name: 'Lateral Raise', sets: 3, reps: 12 }, { name: 'Tricep Pushdown (Bar)', sets: 3, reps: 12 }, { name: 'Overhead Tricep Extension', sets: 3, reps: 12 }] },
      { label: 'Pull B', exercises: [{ name: 'Pull-Up', sets: 4, reps: 8 }, { name: 'T-Bar Row', sets: 4, reps: 10 }, { name: 'Chest-Supported Row', sets: 3, reps: 10 }, { name: 'Face Pull', sets: 3, reps: 15 }, { name: 'Incline Dumbbell Curl', sets: 3, reps: 12 }, { name: 'Hammer Curl', sets: 3, reps: 12 }] },
      { label: 'Legs B', exercises: [{ name: 'Front Squat', sets: 4, reps: 8 }, { name: 'Stiff-Leg Deadlift', sets: 3, reps: 10 }, { name: 'Hack Squat', sets: 3, reps: 12 }, { name: 'Leg Curl (Seated)', sets: 3, reps: 12 }, { name: 'Bulgarian Split Squat', sets: 3, reps: 10 }, { name: 'Seated Calf Raise', sets: 4, reps: 15 }] },
    ],
  },
  {
    name: 'Push Pull Legs — 3-Day',
    description: 'Simple 3-day PPL rotation. Train push, pull, and legs once per week.',
    splits: [
      { label: 'Push', exercises: [{ name: 'Flat Barbell Bench Press', sets: 4, reps: 8 }, { name: 'Overhead Press (Barbell)', sets: 4, reps: 8 }, { name: 'Incline Dumbbell Press', sets: 3, reps: 10 }, { name: 'Lateral Raise', sets: 3, reps: 12 }, { name: 'Tricep Pushdown (Rope)', sets: 3, reps: 12 }] },
      { label: 'Pull', exercises: [{ name: 'Barbell Row', sets: 4, reps: 8 }, { name: 'Lat Pulldown', sets: 4, reps: 10 }, { name: 'Seated Cable Row', sets: 3, reps: 10 }, { name: 'Face Pull', sets: 3, reps: 15 }, { name: 'Barbell Curl', sets: 3, reps: 12 }] },
      { label: 'Legs', exercises: [{ name: 'Barbell Squat', sets: 4, reps: 8 }, { name: 'Romanian Deadlift', sets: 3, reps: 10 }, { name: 'Leg Press', sets: 3, reps: 12 }, { name: 'Leg Curl (Lying)', sets: 3, reps: 12 }, { name: 'Standing Calf Raise', sets: 4, reps: 15 }] },
    ],
  },
  {
    name: 'Upper Lower — 4-Day',
    description: 'Alternate upper and lower body across 4 training days with A/B variants.',
    splits: [
      { label: 'Upper A', exercises: [{ name: 'Flat Barbell Bench Press', sets: 4, reps: 8 }, { name: 'Barbell Row', sets: 4, reps: 8 }, { name: 'Overhead Press (Barbell)', sets: 3, reps: 8 }, { name: 'Lat Pulldown', sets: 3, reps: 10 }, { name: 'Barbell Curl', sets: 3, reps: 12 }, { name: 'Tricep Pushdown (Rope)', sets: 3, reps: 12 }] },
      { label: 'Lower A', exercises: [{ name: 'Barbell Squat', sets: 4, reps: 8 }, { name: 'Romanian Deadlift', sets: 3, reps: 10 }, { name: 'Leg Press', sets: 3, reps: 12 }, { name: 'Leg Curl (Lying)', sets: 3, reps: 12 }, { name: 'Standing Calf Raise', sets: 4, reps: 15 }] },
      { label: 'Upper B', exercises: [{ name: 'Incline Dumbbell Press', sets: 4, reps: 10 }, { name: 'Dumbbell Row', sets: 4, reps: 10 }, { name: 'Dumbbell Shoulder Press', sets: 3, reps: 10 }, { name: 'Seated Cable Row', sets: 3, reps: 12 }, { name: 'Hammer Curl', sets: 3, reps: 12 }, { name: 'Overhead Tricep Extension', sets: 3, reps: 12 }] },
      { label: 'Lower B', exercises: [{ name: 'Deadlift', sets: 3, reps: 5 }, { name: 'Hack Squat', sets: 3, reps: 10 }, { name: 'Bulgarian Split Squat', sets: 3, reps: 10 }, { name: 'Leg Curl (Seated)', sets: 3, reps: 12 }, { name: 'Standing Calf Raise', sets: 4, reps: 15 }] },
    ],
  },
  {
    name: 'Upper Lower — 2-Day',
    description: 'Minimal 2-day split alternating upper and lower body. Great for busy schedules.',
    splits: [
      { label: 'Upper', exercises: [{ name: 'Flat Barbell Bench Press', sets: 3, reps: 8 }, { name: 'Barbell Row', sets: 3, reps: 8 }, { name: 'Overhead Press (Barbell)', sets: 3, reps: 10 }, { name: 'Barbell Curl', sets: 3, reps: 12 }, { name: 'Tricep Pushdown (Rope)', sets: 3, reps: 12 }] },
      { label: 'Lower', exercises: [{ name: 'Barbell Squat', sets: 3, reps: 8 }, { name: 'Romanian Deadlift', sets: 3, reps: 10 }, { name: 'Leg Press', sets: 3, reps: 12 }, { name: 'Standing Calf Raise', sets: 4, reps: 15 }] },
    ],
  },
  {
    name: 'Bro Split — 5-Day',
    description: 'One muscle group per day with high volume. Classic bodybuilding split.',
    splits: [
      { label: 'Chest', exercises: [{ name: 'Flat Barbell Bench Press', sets: 4, reps: 8 }, { name: 'Incline Dumbbell Press', sets: 4, reps: 10 }, { name: 'Chest Fly (Dumbbell)', sets: 3, reps: 12 }, { name: 'Pec Deck Machine', sets: 3, reps: 15 }, { name: 'Dips (Chest)', sets: 3, reps: null }] },
      { label: 'Back', exercises: [{ name: 'Deadlift', sets: 3, reps: 5 }, { name: 'Barbell Row', sets: 4, reps: 8 }, { name: 'Lat Pulldown', sets: 4, reps: 10 }, { name: 'Seated Cable Row', sets: 3, reps: 12 }, { name: 'Face Pull', sets: 3, reps: 15 }] },
      { label: 'Shoulders', exercises: [{ name: 'Overhead Press (Barbell)', sets: 4, reps: 8 }, { name: 'Dumbbell Shoulder Press', sets: 3, reps: 10 }, { name: 'Lateral Raise', sets: 4, reps: 12 }, { name: 'Rear Delt Fly (Dumbbell)', sets: 3, reps: 15 }, { name: 'Shrug', sets: 3, reps: 12 }] },
      { label: 'Arms', exercises: [{ name: 'Barbell Curl', sets: 3, reps: 10 }, { name: 'Incline Dumbbell Curl', sets: 3, reps: 12 }, { name: 'Hammer Curl', sets: 3, reps: 12 }, { name: 'Tricep Pushdown (Rope)', sets: 3, reps: 12 }, { name: 'Skull Crushers', sets: 3, reps: 10 }, { name: 'Overhead Tricep Extension', sets: 3, reps: 12 }] },
      { label: 'Legs', exercises: [{ name: 'Barbell Squat', sets: 4, reps: 8 }, { name: 'Romanian Deadlift', sets: 3, reps: 10 }, { name: 'Leg Press', sets: 3, reps: 12 }, { name: 'Leg Extension', sets: 3, reps: 15 }, { name: 'Leg Curl (Lying)', sets: 3, reps: 12 }, { name: 'Standing Calf Raise', sets: 4, reps: 15 }] },
    ],
  },
  {
    name: 'Full Body — 3-Day',
    description: 'Hit every muscle group each session. Ideal for beginners training 3 days per week.',
    splits: [
      { label: 'Full Body A', exercises: [{ name: 'Barbell Squat', sets: 3, reps: 8 }, { name: 'Flat Barbell Bench Press', sets: 3, reps: 8 }, { name: 'Barbell Row', sets: 3, reps: 8 }, { name: 'Overhead Press (Barbell)', sets: 3, reps: 10 }, { name: 'Barbell Curl', sets: 3, reps: 12 }] },
      { label: 'Full Body B', exercises: [{ name: 'Deadlift', sets: 3, reps: 5 }, { name: 'Incline Dumbbell Press', sets: 3, reps: 10 }, { name: 'Lat Pulldown', sets: 3, reps: 10 }, { name: 'Lateral Raise', sets: 3, reps: 12 }, { name: 'Tricep Pushdown (Rope)', sets: 3, reps: 12 }] },
      { label: 'Full Body C', exercises: [{ name: 'Romanian Deadlift', sets: 3, reps: 10 }, { name: 'Dumbbell Bench Press', sets: 3, reps: 10 }, { name: 'Dumbbell Row', sets: 3, reps: 10 }, { name: 'Dumbbell Shoulder Press', sets: 3, reps: 10 }, { name: 'Barbell Curl', sets: 3, reps: 12 }] },
    ],
  },
  {
    name: 'Full Body — 2-Day',
    description: 'Minimalist 2-day full body routine for those with limited training days.',
    splits: [
      { label: 'Full Body A', exercises: [{ name: 'Barbell Squat', sets: 3, reps: 8 }, { name: 'Flat Barbell Bench Press', sets: 3, reps: 8 }, { name: 'Barbell Row', sets: 3, reps: 8 }, { name: 'Overhead Press (Barbell)', sets: 3, reps: 10 }, { name: 'Barbell Curl', sets: 3, reps: 12 }] },
      { label: 'Full Body B', exercises: [{ name: 'Deadlift', sets: 3, reps: 5 }, { name: 'Incline Dumbbell Press', sets: 3, reps: 10 }, { name: 'Lat Pulldown', sets: 3, reps: 10 }, { name: 'Lateral Raise', sets: 3, reps: 12 }, { name: 'Tricep Pushdown (Rope)', sets: 3, reps: 12 }] },
    ],
  },
  {
    name: 'Arnold Split — 6-Day',
    description: 'Arnold-style 6-day split pairing chest/back, shoulders/arms, and legs with A/B variants.',
    splits: [
      { label: 'Chest & Back A', exercises: [{ name: 'Flat Barbell Bench Press', sets: 4, reps: 8 }, { name: 'Barbell Row', sets: 4, reps: 8 }, { name: 'Incline Dumbbell Press', sets: 3, reps: 10 }, { name: 'Lat Pulldown', sets: 3, reps: 10 }, { name: 'Chest Fly (Dumbbell)', sets: 3, reps: 12 }, { name: 'Seated Cable Row', sets: 3, reps: 12 }] },
      { label: 'Shoulders & Arms A', exercises: [{ name: 'Overhead Press (Barbell)', sets: 4, reps: 8 }, { name: 'Barbell Curl', sets: 3, reps: 10 }, { name: 'Lateral Raise', sets: 4, reps: 12 }, { name: 'Tricep Pushdown (Rope)', sets: 3, reps: 12 }, { name: 'Rear Delt Fly (Dumbbell)', sets: 3, reps: 15 }, { name: 'Hammer Curl', sets: 3, reps: 12 }] },
      { label: 'Legs A', exercises: [{ name: 'Barbell Squat', sets: 4, reps: 8 }, { name: 'Romanian Deadlift', sets: 3, reps: 10 }, { name: 'Leg Press', sets: 3, reps: 12 }, { name: 'Leg Curl (Lying)', sets: 3, reps: 12 }, { name: 'Standing Calf Raise', sets: 4, reps: 15 }] },
      { label: 'Chest & Back B', exercises: [{ name: 'Dumbbell Bench Press', sets: 4, reps: 10 }, { name: 'Dumbbell Row', sets: 4, reps: 10 }, { name: 'Cable Crossover', sets: 3, reps: 12 }, { name: 'Straight-Arm Lat Pulldown', sets: 3, reps: 12 }, { name: 'Pec Deck Machine', sets: 3, reps: 15 }, { name: 'Face Pull', sets: 3, reps: 15 }] },
      { label: 'Shoulders & Arms B', exercises: [{ name: 'Dumbbell Shoulder Press', sets: 3, reps: 10 }, { name: 'Incline Dumbbell Curl', sets: 3, reps: 12 }, { name: 'Arnold Press', sets: 3, reps: 10 }, { name: 'Overhead Tricep Extension', sets: 3, reps: 12 }, { name: 'Upright Row', sets: 3, reps: 12 }, { name: 'Skull Crushers', sets: 3, reps: 10 }] },
      { label: 'Legs B', exercises: [{ name: 'Deadlift', sets: 3, reps: 5 }, { name: 'Hack Squat', sets: 3, reps: 10 }, { name: 'Bulgarian Split Squat', sets: 3, reps: 10 }, { name: 'Leg Extension', sets: 3, reps: 15 }, { name: 'Seated Calf Raise', sets: 4, reps: 15 }] },
    ],
  },
  {
    name: 'Chest & Back / Shoulders & Arms / Legs — 3-Day',
    description: 'Three-day rotation pairing chest with back, shoulders with arms, and a dedicated leg day.',
    splits: [
      { label: 'Chest & Back', exercises: [{ name: 'Flat Barbell Bench Press', sets: 4, reps: 8 }, { name: 'Barbell Row', sets: 4, reps: 8 }, { name: 'Incline Dumbbell Press', sets: 3, reps: 10 }, { name: 'Lat Pulldown', sets: 3, reps: 10 }, { name: 'Cable Crossover', sets: 3, reps: 12 }, { name: 'Face Pull', sets: 3, reps: 15 }] },
      { label: 'Shoulders & Arms', exercises: [{ name: 'Overhead Press (Barbell)', sets: 4, reps: 8 }, { name: 'Barbell Curl', sets: 3, reps: 10 }, { name: 'Lateral Raise', sets: 4, reps: 12 }, { name: 'Tricep Pushdown (Rope)', sets: 3, reps: 12 }, { name: 'Hammer Curl', sets: 3, reps: 12 }, { name: 'Overhead Tricep Extension', sets: 3, reps: 12 }] },
      { label: 'Legs', exercises: [{ name: 'Barbell Squat', sets: 4, reps: 8 }, { name: 'Romanian Deadlift', sets: 3, reps: 10 }, { name: 'Leg Press', sets: 3, reps: 12 }, { name: 'Leg Curl (Lying)', sets: 3, reps: 12 }, { name: 'Leg Extension', sets: 3, reps: 15 }, { name: 'Standing Calf Raise', sets: 4, reps: 15 }] },
    ],
  },
  {
    name: 'Push Pull — 2-Day',
    description: 'Simple 2-day split: all pushing movements one day, all pulling the next.',
    splits: [
      { label: 'Push', exercises: [{ name: 'Flat Barbell Bench Press', sets: 3, reps: 8 }, { name: 'Overhead Press (Barbell)', sets: 3, reps: 8 }, { name: 'Lateral Raise', sets: 3, reps: 12 }, { name: 'Tricep Pushdown (Rope)', sets: 3, reps: 12 }] },
      { label: 'Pull', exercises: [{ name: 'Barbell Row', sets: 3, reps: 8 }, { name: 'Lat Pulldown', sets: 3, reps: 10 }, { name: 'Face Pull', sets: 3, reps: 15 }, { name: 'Barbell Curl', sets: 3, reps: 12 }] },
    ],
  },
]

let seeded = false

export async function seedPrograms() {
  if (seeded) return
  const count = await db.programs.count()
  if (count > 0) { seeded = true; return }

  const now = new Date().toISOString()

  for (let pi = 0; pi < PROGRAMS.length; pi++) {
    const p = PROGRAMS[pi]
    const programId = `seed-prog-${pi + 1}`

    const program: Program = {
      id: programId,
      userId: '',
      name: p.name,
      description: p.description,
      isActive: pi === 1, // PPL 3-Day is active by default
      startedAt: now.slice(0, 10),
      pausedAt: null,
      createdAt: now,
      updatedAt: now,
    }
    await db.programs.add(program)

    for (let si = 0; si < p.splits.length; si++) {
      const s = p.splits[si]
      const templateId = `seed-tmpl-${pi + 1}-${si + 1}`
      const splitId = `seed-split-${pi + 1}-${si + 1}`

      const template: Template = {
        id: templateId,
        userId: '',
        programSplitId: splitId,
        name: `${p.name} — ${s.label}`,
        isPinned: false,
        createdAt: now,
        updatedAt: now,
      }
      await db.templates.add(template)

      for (let ei = 0; ei < s.exercises.length; ei++) {
        const ex = s.exercises[ei]
        const exercise = await db.exercises.where('name').equals(ex.name).first()
        const te: TemplateExercise = {
          id: `seed-te-${pi + 1}-${si + 1}-${ei + 1}`,
          templateId,
          exerciseId: exercise?.id ?? '',
          orderIndex: ei,
          defaultSets: ex.sets,
          defaultWeightKg: null,
          defaultReps: ex.reps,
          notes: null,
        }
        await db.templateExercises.add(te)
      }

      const split: ProgramSplit = {
        id: splitId,
        programId,
        label: s.label,
        notes: null,
        displayOrder: si,
        defaultTemplateId: templateId,
      }
      await db.programSplits.add(split)
    }
  }

  seeded = true
}
