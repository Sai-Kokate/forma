import { db } from './index'
import type { Exercise } from '@/types'

type SeedExercise = Pick<Exercise, 'name' | 'canonicalName' | 'primaryMuscles' | 'secondaryMuscles' | 'defaultEquipment' | 'isCompound' | 'category'>

const exercises: SeedExercise[] = [
  // ── Chest ──────────────────────────────────
  { name: 'Flat Barbell Bench Press', canonicalName: 'bench press', primaryMuscles: ['chest'], secondaryMuscles: ['triceps', 'shoulders'], defaultEquipment: 'barbell', isCompound: true, category: 'strength' },
  { name: 'Incline Barbell Bench Press', canonicalName: 'incline bench press', primaryMuscles: ['chest'], secondaryMuscles: ['triceps', 'shoulders'], defaultEquipment: 'barbell', isCompound: true, category: 'strength' },
  { name: 'Dumbbell Bench Press', canonicalName: 'dumbbell bench press', primaryMuscles: ['chest'], secondaryMuscles: ['triceps', 'shoulders'], defaultEquipment: 'dumbbell', isCompound: true, category: 'strength' },
  { name: 'Incline Dumbbell Press', canonicalName: 'incline dumbbell press', primaryMuscles: ['chest'], secondaryMuscles: ['triceps', 'shoulders'], defaultEquipment: 'dumbbell', isCompound: true, category: 'strength' },
  { name: 'Chest Fly (Dumbbell)', canonicalName: 'chest fly', primaryMuscles: ['chest'], secondaryMuscles: [], defaultEquipment: 'dumbbell', isCompound: false, category: 'strength' },
  { name: 'Cable Crossover', canonicalName: 'cable crossover', primaryMuscles: ['chest'], secondaryMuscles: [], defaultEquipment: 'cable', isCompound: false, category: 'strength' },
  { name: 'Machine Chest Press', canonicalName: 'machine chest press', primaryMuscles: ['chest'], secondaryMuscles: ['triceps'], defaultEquipment: 'machine', isCompound: true, category: 'strength' },
  { name: 'Push-Up', canonicalName: 'push up', primaryMuscles: ['chest'], secondaryMuscles: ['triceps', 'shoulders', 'core'], defaultEquipment: 'bodyweight', isCompound: true, category: 'strength' },
  { name: 'Dips (Chest)', canonicalName: 'chest dips', primaryMuscles: ['chest'], secondaryMuscles: ['triceps', 'shoulders'], defaultEquipment: 'bodyweight', isCompound: true, category: 'strength' },

  // ── Back ───────────────────────────────────
  { name: 'Deadlift', canonicalName: 'deadlift', primaryMuscles: ['back'], secondaryMuscles: ['hamstrings', 'glutes', 'core'], defaultEquipment: 'barbell', isCompound: true, category: 'strength' },
  { name: 'Barbell Row', canonicalName: 'barbell row', primaryMuscles: ['back'], secondaryMuscles: ['biceps'], defaultEquipment: 'barbell', isCompound: true, category: 'strength' },
  { name: 'Dumbbell Row', canonicalName: 'dumbbell row', primaryMuscles: ['back'], secondaryMuscles: ['biceps'], defaultEquipment: 'dumbbell', isCompound: true, category: 'strength' },
  { name: 'Pull-Up', canonicalName: 'pull up', primaryMuscles: ['back'], secondaryMuscles: ['biceps'], defaultEquipment: 'bodyweight', isCompound: true, category: 'strength' },
  { name: 'Chin-Up', canonicalName: 'chin up', primaryMuscles: ['back'], secondaryMuscles: ['biceps'], defaultEquipment: 'bodyweight', isCompound: true, category: 'strength' },
  { name: 'Lat Pulldown', canonicalName: 'lat pulldown', primaryMuscles: ['back'], secondaryMuscles: ['biceps'], defaultEquipment: 'cable', isCompound: true, category: 'strength' },
  { name: 'Seated Cable Row', canonicalName: 'seated cable row', primaryMuscles: ['back'], secondaryMuscles: ['biceps'], defaultEquipment: 'cable', isCompound: true, category: 'strength' },
  { name: 'T-Bar Row', canonicalName: 't-bar row', primaryMuscles: ['back'], secondaryMuscles: ['biceps'], defaultEquipment: 'barbell', isCompound: true, category: 'strength' },
  { name: 'Face Pull', canonicalName: 'face pull', primaryMuscles: ['back'], secondaryMuscles: ['shoulders'], defaultEquipment: 'cable', isCompound: false, category: 'strength' },
  { name: 'Machine Row', canonicalName: 'machine row', primaryMuscles: ['back'], secondaryMuscles: ['biceps'], defaultEquipment: 'machine', isCompound: true, category: 'strength' },

  // ── Shoulders ──────────────────────────────
  { name: 'Overhead Press (Barbell)', canonicalName: 'overhead press', primaryMuscles: ['shoulders'], secondaryMuscles: ['triceps'], defaultEquipment: 'barbell', isCompound: true, category: 'strength' },
  { name: 'Dumbbell Shoulder Press', canonicalName: 'dumbbell shoulder press', primaryMuscles: ['shoulders'], secondaryMuscles: ['triceps'], defaultEquipment: 'dumbbell', isCompound: true, category: 'strength' },
  { name: 'Lateral Raise', canonicalName: 'lateral raise', primaryMuscles: ['shoulders'], secondaryMuscles: [], defaultEquipment: 'dumbbell', isCompound: false, category: 'strength' },
  { name: 'Front Raise', canonicalName: 'front raise', primaryMuscles: ['shoulders'], secondaryMuscles: [], defaultEquipment: 'dumbbell', isCompound: false, category: 'strength' },
  { name: 'Rear Delt Fly', canonicalName: 'rear delt fly', primaryMuscles: ['shoulders'], secondaryMuscles: ['back'], defaultEquipment: 'dumbbell', isCompound: false, category: 'strength' },
  { name: 'Arnold Press', canonicalName: 'arnold press', primaryMuscles: ['shoulders'], secondaryMuscles: ['triceps'], defaultEquipment: 'dumbbell', isCompound: true, category: 'strength' },
  { name: 'Machine Shoulder Press', canonicalName: 'machine shoulder press', primaryMuscles: ['shoulders'], secondaryMuscles: ['triceps'], defaultEquipment: 'machine', isCompound: true, category: 'strength' },
  { name: 'Upright Row', canonicalName: 'upright row', primaryMuscles: ['shoulders'], secondaryMuscles: ['biceps'], defaultEquipment: 'barbell', isCompound: true, category: 'strength' },

  // ── Biceps ─────────────────────────────────
  { name: 'Barbell Curl', canonicalName: 'barbell curl', primaryMuscles: ['biceps'], secondaryMuscles: ['forearms'], defaultEquipment: 'barbell', isCompound: false, category: 'strength' },
  { name: 'Dumbbell Curl', canonicalName: 'dumbbell curl', primaryMuscles: ['biceps'], secondaryMuscles: ['forearms'], defaultEquipment: 'dumbbell', isCompound: false, category: 'strength' },
  { name: 'Hammer Curl', canonicalName: 'hammer curl', primaryMuscles: ['biceps'], secondaryMuscles: ['forearms'], defaultEquipment: 'dumbbell', isCompound: false, category: 'strength' },
  { name: 'Preacher Curl', canonicalName: 'preacher curl', primaryMuscles: ['biceps'], secondaryMuscles: [], defaultEquipment: 'barbell', isCompound: false, category: 'strength' },
  { name: 'Cable Curl', canonicalName: 'cable curl', primaryMuscles: ['biceps'], secondaryMuscles: [], defaultEquipment: 'cable', isCompound: false, category: 'strength' },
  { name: 'Incline Dumbbell Curl', canonicalName: 'incline dumbbell curl', primaryMuscles: ['biceps'], secondaryMuscles: [], defaultEquipment: 'dumbbell', isCompound: false, category: 'strength' },
  { name: 'Concentration Curl', canonicalName: 'concentration curl', primaryMuscles: ['biceps'], secondaryMuscles: [], defaultEquipment: 'dumbbell', isCompound: false, category: 'strength' },

  // ── Triceps ────────────────────────────────
  { name: 'Tricep Pushdown', canonicalName: 'tricep pushdown', primaryMuscles: ['triceps'], secondaryMuscles: [], defaultEquipment: 'cable', isCompound: false, category: 'strength' },
  { name: 'Overhead Tricep Extension', canonicalName: 'overhead tricep extension', primaryMuscles: ['triceps'], secondaryMuscles: [], defaultEquipment: 'dumbbell', isCompound: false, category: 'strength' },
  { name: 'Skull Crushers', canonicalName: 'skull crushers', primaryMuscles: ['triceps'], secondaryMuscles: [], defaultEquipment: 'barbell', isCompound: false, category: 'strength' },
  { name: 'Close-Grip Bench Press', canonicalName: 'close grip bench press', primaryMuscles: ['triceps'], secondaryMuscles: ['chest'], defaultEquipment: 'barbell', isCompound: true, category: 'strength' },
  { name: 'Dips (Triceps)', canonicalName: 'tricep dips', primaryMuscles: ['triceps'], secondaryMuscles: ['chest'], defaultEquipment: 'bodyweight', isCompound: true, category: 'strength' },
  { name: 'Kickbacks', canonicalName: 'kickbacks', primaryMuscles: ['triceps'], secondaryMuscles: [], defaultEquipment: 'dumbbell', isCompound: false, category: 'strength' },

  // ── Quads ──────────────────────────────────
  { name: 'Barbell Squat', canonicalName: 'barbell squat', primaryMuscles: ['quads'], secondaryMuscles: ['glutes', 'hamstrings', 'core'], defaultEquipment: 'barbell', isCompound: true, category: 'strength' },
  { name: 'Front Squat', canonicalName: 'front squat', primaryMuscles: ['quads'], secondaryMuscles: ['glutes', 'core'], defaultEquipment: 'barbell', isCompound: true, category: 'strength' },
  { name: 'Leg Press', canonicalName: 'leg press', primaryMuscles: ['quads'], secondaryMuscles: ['glutes'], defaultEquipment: 'machine', isCompound: true, category: 'strength' },
  { name: 'Leg Extension', canonicalName: 'leg extension', primaryMuscles: ['quads'], secondaryMuscles: [], defaultEquipment: 'machine', isCompound: false, category: 'strength' },
  { name: 'Bulgarian Split Squat', canonicalName: 'bulgarian split squat', primaryMuscles: ['quads'], secondaryMuscles: ['glutes'], defaultEquipment: 'dumbbell', isCompound: true, category: 'strength' },
  { name: 'Goblet Squat', canonicalName: 'goblet squat', primaryMuscles: ['quads'], secondaryMuscles: ['glutes', 'core'], defaultEquipment: 'dumbbell', isCompound: true, category: 'strength' },
  { name: 'Hack Squat', canonicalName: 'hack squat', primaryMuscles: ['quads'], secondaryMuscles: ['glutes'], defaultEquipment: 'machine', isCompound: true, category: 'strength' },
  { name: 'Walking Lunge', canonicalName: 'walking lunge', primaryMuscles: ['quads'], secondaryMuscles: ['glutes', 'hamstrings'], defaultEquipment: 'dumbbell', isCompound: true, category: 'strength' },

  // ── Hamstrings ─────────────────────────────
  { name: 'Romanian Deadlift', canonicalName: 'romanian deadlift', primaryMuscles: ['hamstrings'], secondaryMuscles: ['glutes', 'back'], defaultEquipment: 'barbell', isCompound: true, category: 'strength' },
  { name: 'Leg Curl (Lying)', canonicalName: 'lying leg curl', primaryMuscles: ['hamstrings'], secondaryMuscles: [], defaultEquipment: 'machine', isCompound: false, category: 'strength' },
  { name: 'Leg Curl (Seated)', canonicalName: 'seated leg curl', primaryMuscles: ['hamstrings'], secondaryMuscles: [], defaultEquipment: 'machine', isCompound: false, category: 'strength' },
  { name: 'Stiff-Leg Deadlift', canonicalName: 'stiff leg deadlift', primaryMuscles: ['hamstrings'], secondaryMuscles: ['glutes', 'back'], defaultEquipment: 'barbell', isCompound: true, category: 'strength' },
  { name: 'Good Mornings', canonicalName: 'good mornings', primaryMuscles: ['hamstrings'], secondaryMuscles: ['back', 'glutes'], defaultEquipment: 'barbell', isCompound: true, category: 'strength' },

  // ── Glutes ─────────────────────────────────
  { name: 'Hip Thrust', canonicalName: 'hip thrust', primaryMuscles: ['glutes'], secondaryMuscles: ['hamstrings'], defaultEquipment: 'barbell', isCompound: true, category: 'strength' },
  { name: 'Glute Bridge', canonicalName: 'glute bridge', primaryMuscles: ['glutes'], secondaryMuscles: ['hamstrings'], defaultEquipment: 'bodyweight', isCompound: false, category: 'strength' },
  { name: 'Cable Kickback', canonicalName: 'cable kickback', primaryMuscles: ['glutes'], secondaryMuscles: [], defaultEquipment: 'cable', isCompound: false, category: 'strength' },
  { name: 'Sumo Deadlift', canonicalName: 'sumo deadlift', primaryMuscles: ['glutes'], secondaryMuscles: ['quads', 'hamstrings', 'back'], defaultEquipment: 'barbell', isCompound: true, category: 'strength' },

  // ── Calves ─────────────────────────────────
  { name: 'Standing Calf Raise', canonicalName: 'standing calf raise', primaryMuscles: ['calves'], secondaryMuscles: [], defaultEquipment: 'machine', isCompound: false, category: 'strength' },
  { name: 'Seated Calf Raise', canonicalName: 'seated calf raise', primaryMuscles: ['calves'], secondaryMuscles: [], defaultEquipment: 'machine', isCompound: false, category: 'strength' },

  // ── Core ───────────────────────────────────
  { name: 'Plank', canonicalName: 'plank', primaryMuscles: ['core'], secondaryMuscles: [], defaultEquipment: 'bodyweight', isCompound: false, category: 'strength' },
  { name: 'Hanging Leg Raise', canonicalName: 'hanging leg raise', primaryMuscles: ['core'], secondaryMuscles: [], defaultEquipment: 'bodyweight', isCompound: false, category: 'strength' },
  { name: 'Cable Crunch', canonicalName: 'cable crunch', primaryMuscles: ['core'], secondaryMuscles: [], defaultEquipment: 'cable', isCompound: false, category: 'strength' },
  { name: 'Ab Wheel Rollout', canonicalName: 'ab wheel rollout', primaryMuscles: ['core'], secondaryMuscles: ['shoulders'], defaultEquipment: 'other', isCompound: false, category: 'strength' },
  { name: 'Russian Twist', canonicalName: 'russian twist', primaryMuscles: ['core'], secondaryMuscles: [], defaultEquipment: 'bodyweight', isCompound: false, category: 'strength' },
  { name: 'Mountain Climbers', canonicalName: 'mountain climbers', primaryMuscles: ['core'], secondaryMuscles: ['shoulders'], defaultEquipment: 'bodyweight', isCompound: true, category: 'strength' },

  // ── Forearms ───────────────────────────────
  { name: 'Wrist Curl', canonicalName: 'wrist curl', primaryMuscles: ['forearms'], secondaryMuscles: [], defaultEquipment: 'barbell', isCompound: false, category: 'strength' },
  { name: 'Reverse Wrist Curl', canonicalName: 'reverse wrist curl', primaryMuscles: ['forearms'], secondaryMuscles: [], defaultEquipment: 'barbell', isCompound: false, category: 'strength' },
  { name: 'Farmer Carries', canonicalName: 'farmer carries', primaryMuscles: ['forearms'], secondaryMuscles: ['core'], defaultEquipment: 'dumbbell', isCompound: true, category: 'strength' },

  // ── Full Body / Compound ───────────────────
  { name: 'Clean and Press', canonicalName: 'clean and press', primaryMuscles: ['full_body'], secondaryMuscles: ['shoulders', 'back', 'quads'], defaultEquipment: 'barbell', isCompound: true, category: 'strength' },
  { name: 'Kettlebell Swing', canonicalName: 'kettlebell swing', primaryMuscles: ['full_body'], secondaryMuscles: ['glutes', 'hamstrings', 'core'], defaultEquipment: 'kettlebell', isCompound: true, category: 'strength' },
  { name: 'Burpees', canonicalName: 'burpees', primaryMuscles: ['full_body'], secondaryMuscles: ['chest', 'quads', 'core'], defaultEquipment: 'bodyweight', isCompound: true, category: 'plyometric' },
  { name: 'Thrusters', canonicalName: 'thrusters', primaryMuscles: ['full_body'], secondaryMuscles: ['quads', 'shoulders'], defaultEquipment: 'barbell', isCompound: true, category: 'strength' },

  // ── Cardio ─────────────────────────────────
  { name: 'Treadmill Run', canonicalName: 'treadmill run', primaryMuscles: ['quads'], secondaryMuscles: ['hamstrings', 'calves'], defaultEquipment: 'machine', isCompound: true, category: 'cardio' },
  { name: 'Cycling (Stationary)', canonicalName: 'stationary cycling', primaryMuscles: ['quads'], secondaryMuscles: ['hamstrings', 'calves'], defaultEquipment: 'machine', isCompound: true, category: 'cardio' },
  { name: 'Rowing Machine', canonicalName: 'rowing machine', primaryMuscles: ['back'], secondaryMuscles: ['biceps', 'quads'], defaultEquipment: 'machine', isCompound: true, category: 'cardio' },
  { name: 'Elliptical', canonicalName: 'elliptical', primaryMuscles: ['full_body'], secondaryMuscles: [], defaultEquipment: 'machine', isCompound: true, category: 'cardio' },
  { name: 'Stair Climber', canonicalName: 'stair climber', primaryMuscles: ['quads'], secondaryMuscles: ['glutes', 'calves'], defaultEquipment: 'machine', isCompound: true, category: 'cardio' },
  { name: 'Jump Rope', canonicalName: 'jump rope', primaryMuscles: ['calves'], secondaryMuscles: ['core'], defaultEquipment: 'other', isCompound: true, category: 'cardio' },
]

let seeded = false

export async function seedExercises() {
  if (seeded) return
  const count = await db.exercises.count()
  if (count > 0) { seeded = true; return }

  const now = new Date().toISOString()
  const records: Exercise[] = exercises.map((e, i) => ({
    ...e,
    id: `seed-${String(i + 1).padStart(3, '0')}`,
    userId: null,
    isCustom: false,
    source: 'seeded' as const,
    createdAt: now,
  }))

  await db.exercises.bulkAdd(records)
  seeded = true
}
