import { db } from './index'
import type { Exercise } from '@/types'

type SeedExercise = Pick<Exercise, 'name' | 'canonicalName' | 'primaryMuscles' | 'secondaryMuscles' | 'defaultEquipment' | 'isCompound' | 'category' | 'exerciseType'>

const exercises: SeedExercise[] = [
  // ═══ WARMUP / MOBILITY ═══════════════════════════════════════════
  { name: 'Arm Circles', canonicalName: 'arm circles', primaryMuscles: ['shoulders'], secondaryMuscles: [], defaultEquipment: 'bodyweight', isCompound: false, category: 'mobility', exerciseType: ['warmup', 'upper_body', 'mobility'] },
  { name: 'Shoulder Rolls', canonicalName: 'shoulder rolls', primaryMuscles: ['shoulders'], secondaryMuscles: [], defaultEquipment: 'bodyweight', isCompound: false, category: 'mobility', exerciseType: ['warmup', 'upper_body', 'mobility'] },
  { name: 'Band Pull-Apart', canonicalName: 'band pull apart', primaryMuscles: ['back'], secondaryMuscles: ['shoulders'], defaultEquipment: 'resistance_band', isCompound: false, category: 'mobility', exerciseType: ['warmup', 'upper_body', 'activation'] },
  { name: 'Chest Opener Stretch', canonicalName: 'chest opener stretch', primaryMuscles: ['chest'], secondaryMuscles: ['shoulders'], defaultEquipment: 'bodyweight', isCompound: false, category: 'mobility', exerciseType: ['warmup', 'upper_body', 'mobility'] },
  { name: 'Wall Slides', canonicalName: 'wall slides', primaryMuscles: ['shoulders'], secondaryMuscles: [], defaultEquipment: 'bodyweight', isCompound: false, category: 'mobility', exerciseType: ['warmup', 'upper_body', 'activation'] },
  { name: 'Cat-Cow Stretch', canonicalName: 'cat cow stretch', primaryMuscles: ['core'], secondaryMuscles: ['back'], defaultEquipment: 'bodyweight', isCompound: false, category: 'mobility', exerciseType: ['warmup', 'mobility'] },
  { name: 'Hip Circles', canonicalName: 'hip circles', primaryMuscles: ['glutes'], secondaryMuscles: [], defaultEquipment: 'bodyweight', isCompound: false, category: 'mobility', exerciseType: ['warmup', 'lower_body', 'mobility'] },
  { name: 'Leg Swings (Front/Back)', canonicalName: 'leg swings front back', primaryMuscles: ['hamstrings'], secondaryMuscles: ['quads'], defaultEquipment: 'bodyweight', isCompound: false, category: 'mobility', exerciseType: ['warmup', 'lower_body', 'mobility'] },
  { name: 'Leg Swings (Side)', canonicalName: 'leg swings side', primaryMuscles: ['glutes'], secondaryMuscles: [], defaultEquipment: 'bodyweight', isCompound: false, category: 'mobility', exerciseType: ['warmup', 'lower_body', 'mobility'] },
  { name: 'Inchworm', canonicalName: 'inchworm', primaryMuscles: ['hamstrings'], secondaryMuscles: ['core'], defaultEquipment: 'bodyweight', isCompound: true, category: 'mobility', exerciseType: ['warmup', 'full_body', 'mobility'] },
  { name: "World's Greatest Stretch", canonicalName: 'worlds greatest stretch', primaryMuscles: ['glutes'], secondaryMuscles: ['hamstrings', 'core'], defaultEquipment: 'bodyweight', isCompound: true, category: 'mobility', exerciseType: ['warmup', 'full_body', 'mobility'] },
  { name: 'Glute Bridge (Activation)', canonicalName: 'glute bridge activation', primaryMuscles: ['glutes'], secondaryMuscles: ['hamstrings'], defaultEquipment: 'bodyweight', isCompound: false, category: 'mobility', exerciseType: ['warmup', 'lower_body', 'activation'] },
  { name: 'Clamshells', canonicalName: 'clamshells', primaryMuscles: ['glutes'], secondaryMuscles: [], defaultEquipment: 'resistance_band', isCompound: false, category: 'mobility', exerciseType: ['warmup', 'lower_body', 'activation'] },
  { name: 'Fire Hydrants', canonicalName: 'fire hydrants', primaryMuscles: ['glutes'], secondaryMuscles: [], defaultEquipment: 'bodyweight', isCompound: false, category: 'mobility', exerciseType: ['warmup', 'lower_body', 'activation'] },
  { name: 'Dead Bug', canonicalName: 'dead bug', primaryMuscles: ['core'], secondaryMuscles: [], defaultEquipment: 'bodyweight', isCompound: false, category: 'mobility', exerciseType: ['warmup', 'core', 'activation'] },
  { name: 'Bird Dog', canonicalName: 'bird dog', primaryMuscles: ['core'], secondaryMuscles: ['glutes'], defaultEquipment: 'bodyweight', isCompound: false, category: 'mobility', exerciseType: ['warmup', 'core', 'activation'] },
  { name: 'Shoulder Warmup Rotation', canonicalName: 'shoulder warmup rotation', primaryMuscles: ['shoulders'], secondaryMuscles: [], defaultEquipment: 'bodyweight', isCompound: false, category: 'mobility', exerciseType: ['warmup', 'upper_body', 'activation'] },
  { name: 'Face Pull (Light Warmup)', canonicalName: 'face pull warmup', primaryMuscles: ['shoulders'], secondaryMuscles: ['back'], defaultEquipment: 'cable', isCompound: false, category: 'mobility', exerciseType: ['warmup', 'upper_body', 'activation'] },
  { name: 'Ankle Circles', canonicalName: 'ankle circles', primaryMuscles: ['calves'], secondaryMuscles: [], defaultEquipment: 'bodyweight', isCompound: false, category: 'mobility', exerciseType: ['warmup', 'lower_body', 'mobility'] },
  { name: 'Hip Flexor Stretch', canonicalName: 'hip flexor stretch', primaryMuscles: ['quads'], secondaryMuscles: ['glutes'], defaultEquipment: 'bodyweight', isCompound: false, category: 'mobility', exerciseType: ['warmup', 'lower_body', 'mobility'] },
  { name: 'Wrist Circles', canonicalName: 'wrist circles', primaryMuscles: ['forearms'], secondaryMuscles: [], defaultEquipment: 'bodyweight', isCompound: false, category: 'mobility', exerciseType: ['warmup', 'upper_body', 'mobility'] },

  // ═══ COOLDOWN / STRETCHING ═══════════════════════════════════════
  { name: 'Standing Quad Stretch', canonicalName: 'standing quad stretch', primaryMuscles: ['quads'], secondaryMuscles: [], defaultEquipment: 'bodyweight', isCompound: false, category: 'mobility', exerciseType: ['cooldown', 'lower_body', 'mobility'] },
  { name: 'Seated Hamstring Stretch', canonicalName: 'seated hamstring stretch', primaryMuscles: ['hamstrings'], secondaryMuscles: [], defaultEquipment: 'bodyweight', isCompound: false, category: 'mobility', exerciseType: ['cooldown', 'lower_body', 'mobility'] },
  { name: 'Pigeon Pose', canonicalName: 'pigeon pose', primaryMuscles: ['glutes'], secondaryMuscles: [], defaultEquipment: 'bodyweight', isCompound: false, category: 'mobility', exerciseType: ['cooldown', 'lower_body', 'mobility'] },
  { name: "Child's Pose", canonicalName: 'childs pose', primaryMuscles: ['back'], secondaryMuscles: ['shoulders'], defaultEquipment: 'bodyweight', isCompound: false, category: 'mobility', exerciseType: ['cooldown', 'full_body', 'mobility'] },
  { name: 'Doorway Chest Stretch', canonicalName: 'doorway chest stretch', primaryMuscles: ['chest'], secondaryMuscles: ['shoulders'], defaultEquipment: 'bodyweight', isCompound: false, category: 'mobility', exerciseType: ['cooldown', 'upper_body', 'mobility'] },
  { name: 'Cross-Body Shoulder Stretch', canonicalName: 'cross body shoulder stretch', primaryMuscles: ['shoulders'], secondaryMuscles: [], defaultEquipment: 'bodyweight', isCompound: false, category: 'mobility', exerciseType: ['cooldown', 'upper_body', 'mobility'] },
  { name: 'Tricep Overhead Stretch', canonicalName: 'tricep overhead stretch', primaryMuscles: ['triceps'], secondaryMuscles: [], defaultEquipment: 'bodyweight', isCompound: false, category: 'mobility', exerciseType: ['cooldown', 'upper_body', 'mobility'] },
  { name: 'Foam Roll — Quads', canonicalName: 'foam roll quads', primaryMuscles: ['quads'], secondaryMuscles: [], defaultEquipment: 'other', isCompound: false, category: 'mobility', exerciseType: ['cooldown', 'lower_body'] },
  { name: 'Foam Roll — Thoracic Spine', canonicalName: 'foam roll thoracic', primaryMuscles: ['back'], secondaryMuscles: [], defaultEquipment: 'other', isCompound: false, category: 'mobility', exerciseType: ['cooldown', 'upper_body'] },
  { name: 'Lat Stretch (Overhead Reach)', canonicalName: 'lat stretch overhead', primaryMuscles: ['back'], secondaryMuscles: [], defaultEquipment: 'bodyweight', isCompound: false, category: 'mobility', exerciseType: ['cooldown', 'upper_body', 'mobility'] },
  { name: 'Seated Spinal Twist', canonicalName: 'seated spinal twist', primaryMuscles: ['core'], secondaryMuscles: ['back'], defaultEquipment: 'bodyweight', isCompound: false, category: 'mobility', exerciseType: ['cooldown', 'full_body', 'mobility'] },
  { name: 'Foam Roll — IT Band', canonicalName: 'foam roll it band', primaryMuscles: ['quads'], secondaryMuscles: [], defaultEquipment: 'other', isCompound: false, category: 'mobility', exerciseType: ['cooldown', 'lower_body'] },
  { name: 'Lying Glute Stretch', canonicalName: 'lying glute stretch', primaryMuscles: ['glutes'], secondaryMuscles: [], defaultEquipment: 'bodyweight', isCompound: false, category: 'mobility', exerciseType: ['cooldown', 'lower_body', 'mobility'] },

  // ═══ CHEST ═══════════════════════════════════════════════════════
  { name: 'Flat Barbell Bench Press', canonicalName: 'bench press', primaryMuscles: ['chest'], secondaryMuscles: ['triceps', 'shoulders'], defaultEquipment: 'barbell', isCompound: true, category: 'strength', exerciseType: ['compound', 'push', 'upper_body'] },
  { name: 'Incline Barbell Bench Press', canonicalName: 'incline bench press', primaryMuscles: ['chest'], secondaryMuscles: ['triceps', 'shoulders'], defaultEquipment: 'barbell', isCompound: true, category: 'strength', exerciseType: ['compound', 'push', 'upper_body'] },
  { name: 'Decline Bench Press', canonicalName: 'decline bench press', primaryMuscles: ['chest'], secondaryMuscles: ['triceps'], defaultEquipment: 'barbell', isCompound: true, category: 'strength', exerciseType: ['compound', 'push', 'upper_body'] },
  { name: 'Dumbbell Bench Press', canonicalName: 'dumbbell bench press', primaryMuscles: ['chest'], secondaryMuscles: ['triceps', 'shoulders'], defaultEquipment: 'dumbbell', isCompound: true, category: 'strength', exerciseType: ['compound', 'push', 'upper_body'] },
  { name: 'Incline Dumbbell Press', canonicalName: 'incline dumbbell press', primaryMuscles: ['chest'], secondaryMuscles: ['triceps', 'shoulders'], defaultEquipment: 'dumbbell', isCompound: true, category: 'strength', exerciseType: ['compound', 'push', 'upper_body'] },
  { name: 'Machine Chest Press', canonicalName: 'machine chest press', primaryMuscles: ['chest'], secondaryMuscles: ['triceps'], defaultEquipment: 'machine', isCompound: true, category: 'strength', exerciseType: ['compound', 'push', 'upper_body'] },
  { name: 'Chest Fly (Dumbbell)', canonicalName: 'chest fly', primaryMuscles: ['chest'], secondaryMuscles: [], defaultEquipment: 'dumbbell', isCompound: false, category: 'strength', exerciseType: ['isolation', 'upper_body'] },
  { name: 'Cable Crossover', canonicalName: 'cable crossover', primaryMuscles: ['chest'], secondaryMuscles: [], defaultEquipment: 'cable', isCompound: false, category: 'strength', exerciseType: ['isolation', 'upper_body'] },
  { name: 'Pec Deck Machine', canonicalName: 'pec deck', primaryMuscles: ['chest'], secondaryMuscles: [], defaultEquipment: 'machine', isCompound: false, category: 'strength', exerciseType: ['isolation', 'upper_body'] },
  { name: 'Push-Up', canonicalName: 'push up', primaryMuscles: ['chest'], secondaryMuscles: ['triceps', 'shoulders', 'core'], defaultEquipment: 'bodyweight', isCompound: true, category: 'strength', exerciseType: ['compound', 'push', 'upper_body'] },
  { name: 'Dips (Chest)', canonicalName: 'chest dips', primaryMuscles: ['chest'], secondaryMuscles: ['triceps', 'shoulders'], defaultEquipment: 'bodyweight', isCompound: true, category: 'strength', exerciseType: ['compound', 'push', 'upper_body'] },

  // ═══ BACK ════════════════════════════════════════════════════════
  { name: 'Deadlift', canonicalName: 'deadlift', primaryMuscles: ['back'], secondaryMuscles: ['hamstrings', 'glutes', 'core'], defaultEquipment: 'barbell', isCompound: true, category: 'strength', exerciseType: ['compound', 'hinge', 'pull'] },
  { name: 'Barbell Row', canonicalName: 'barbell row', primaryMuscles: ['back'], secondaryMuscles: ['biceps'], defaultEquipment: 'barbell', isCompound: true, category: 'strength', exerciseType: ['compound', 'pull', 'upper_body'] },
  { name: 'Dumbbell Row', canonicalName: 'dumbbell row', primaryMuscles: ['back'], secondaryMuscles: ['biceps'], defaultEquipment: 'dumbbell', isCompound: true, category: 'strength', exerciseType: ['compound', 'pull', 'upper_body'] },
  { name: 'Pull-Up', canonicalName: 'pull up', primaryMuscles: ['back'], secondaryMuscles: ['biceps'], defaultEquipment: 'bodyweight', isCompound: true, category: 'strength', exerciseType: ['compound', 'pull', 'upper_body'] },
  { name: 'Chin-Up', canonicalName: 'chin up', primaryMuscles: ['back'], secondaryMuscles: ['biceps'], defaultEquipment: 'bodyweight', isCompound: true, category: 'strength', exerciseType: ['compound', 'pull', 'upper_body'] },
  { name: 'Lat Pulldown', canonicalName: 'lat pulldown', primaryMuscles: ['back'], secondaryMuscles: ['biceps'], defaultEquipment: 'cable', isCompound: true, category: 'strength', exerciseType: ['compound', 'pull', 'upper_body'] },
  { name: 'Seated Cable Row', canonicalName: 'seated cable row', primaryMuscles: ['back'], secondaryMuscles: ['biceps'], defaultEquipment: 'cable', isCompound: true, category: 'strength', exerciseType: ['compound', 'pull', 'upper_body'] },
  { name: 'T-Bar Row', canonicalName: 't-bar row', primaryMuscles: ['back'], secondaryMuscles: ['biceps'], defaultEquipment: 'barbell', isCompound: true, category: 'strength', exerciseType: ['compound', 'pull', 'upper_body'] },
  { name: 'Chest-Supported Row', canonicalName: 'chest supported row', primaryMuscles: ['back'], secondaryMuscles: ['biceps'], defaultEquipment: 'machine', isCompound: true, category: 'strength', exerciseType: ['compound', 'pull', 'upper_body'] },
  { name: 'Chest-Supported Incline Row', canonicalName: 'chest supported incline row', primaryMuscles: ['back'], secondaryMuscles: ['biceps', 'shoulders'], defaultEquipment: 'dumbbell', isCompound: true, category: 'strength', exerciseType: ['compound', 'pull', 'upper_body'] },
  { name: 'Face Pull', canonicalName: 'face pull', primaryMuscles: ['back'], secondaryMuscles: ['shoulders'], defaultEquipment: 'cable', isCompound: false, category: 'strength', exerciseType: ['isolation', 'pull', 'upper_body'] },
  { name: 'Straight-Arm Lat Pulldown', canonicalName: 'straight arm pulldown', primaryMuscles: ['back'], secondaryMuscles: [], defaultEquipment: 'cable', isCompound: false, category: 'strength', exerciseType: ['isolation', 'pull', 'upper_body'] },
  { name: 'Single-Arm Lat Pulldown', canonicalName: 'single arm lat pulldown', primaryMuscles: ['back'], secondaryMuscles: [], defaultEquipment: 'cable', isCompound: false, category: 'strength', exerciseType: ['isolation', 'pull', 'upper_body'] },
  { name: 'Landmine Row', canonicalName: 'landmine row', primaryMuscles: ['back'], secondaryMuscles: ['biceps'], defaultEquipment: 'barbell', isCompound: true, category: 'strength', exerciseType: ['compound', 'pull', 'upper_body'] },

  // ═══ SHOULDERS ═══════════════════════════════════════════════════
  { name: 'Overhead Press (Barbell)', canonicalName: 'overhead press', primaryMuscles: ['shoulders'], secondaryMuscles: ['triceps'], defaultEquipment: 'barbell', isCompound: true, category: 'strength', exerciseType: ['compound', 'push', 'upper_body'] },
  { name: 'Dumbbell Shoulder Press', canonicalName: 'dumbbell shoulder press', primaryMuscles: ['shoulders'], secondaryMuscles: ['triceps'], defaultEquipment: 'dumbbell', isCompound: true, category: 'strength', exerciseType: ['compound', 'push', 'upper_body'] },
  { name: 'Arnold Press', canonicalName: 'arnold press', primaryMuscles: ['shoulders'], secondaryMuscles: ['triceps'], defaultEquipment: 'dumbbell', isCompound: true, category: 'strength', exerciseType: ['compound', 'push', 'upper_body'] },
  { name: 'Landmine Press', canonicalName: 'landmine press', primaryMuscles: ['shoulders'], secondaryMuscles: ['chest'], defaultEquipment: 'barbell', isCompound: true, category: 'strength', exerciseType: ['compound', 'push', 'upper_body'] },
  { name: 'Lateral Raise', canonicalName: 'lateral raise', primaryMuscles: ['shoulders'], secondaryMuscles: [], defaultEquipment: 'dumbbell', isCompound: false, category: 'strength', exerciseType: ['isolation', 'upper_body'] },
  { name: 'Front Raise', canonicalName: 'front raise', primaryMuscles: ['shoulders'], secondaryMuscles: [], defaultEquipment: 'dumbbell', isCompound: false, category: 'strength', exerciseType: ['isolation', 'upper_body'] },
  { name: 'Rear Delt Fly (Dumbbell)', canonicalName: 'rear delt fly dumbbell', primaryMuscles: ['shoulders'], secondaryMuscles: ['back'], defaultEquipment: 'dumbbell', isCompound: false, category: 'strength', exerciseType: ['isolation', 'pull', 'upper_body'] },
  { name: 'Rear Delt Fly (Machine)', canonicalName: 'rear delt fly machine', primaryMuscles: ['shoulders'], secondaryMuscles: ['back'], defaultEquipment: 'machine', isCompound: false, category: 'strength', exerciseType: ['isolation', 'upper_body'] },
  { name: 'Upright Row', canonicalName: 'upright row', primaryMuscles: ['shoulders'], secondaryMuscles: ['biceps'], defaultEquipment: 'barbell', isCompound: true, category: 'strength', exerciseType: ['compound', 'pull', 'upper_body'] },
  { name: 'Shrug', canonicalName: 'shrug', primaryMuscles: ['shoulders'], secondaryMuscles: [], defaultEquipment: 'dumbbell', isCompound: false, category: 'strength', exerciseType: ['isolation', 'upper_body'] },

  // ═══ BICEPS ══════════════════════════════════════════════════════
  { name: 'Barbell Curl', canonicalName: 'barbell curl', primaryMuscles: ['biceps'], secondaryMuscles: ['forearms'], defaultEquipment: 'barbell', isCompound: false, category: 'strength', exerciseType: ['isolation', 'pull', 'upper_body'] },
  { name: 'Dumbbell Curl', canonicalName: 'dumbbell curl', primaryMuscles: ['biceps'], secondaryMuscles: ['forearms'], defaultEquipment: 'dumbbell', isCompound: false, category: 'strength', exerciseType: ['isolation', 'pull', 'upper_body'] },
  { name: 'Hammer Curl', canonicalName: 'hammer curl', primaryMuscles: ['biceps'], secondaryMuscles: ['forearms'], defaultEquipment: 'dumbbell', isCompound: false, category: 'strength', exerciseType: ['isolation', 'upper_body'] },
  { name: 'Incline Dumbbell Curl', canonicalName: 'incline dumbbell curl', primaryMuscles: ['biceps'], secondaryMuscles: [], defaultEquipment: 'dumbbell', isCompound: false, category: 'strength', exerciseType: ['isolation', 'pull', 'upper_body'] },
  { name: 'Preacher Curl', canonicalName: 'preacher curl', primaryMuscles: ['biceps'], secondaryMuscles: [], defaultEquipment: 'barbell', isCompound: false, category: 'strength', exerciseType: ['isolation', 'upper_body'] },
  { name: 'Cable Curl', canonicalName: 'cable curl', primaryMuscles: ['biceps'], secondaryMuscles: [], defaultEquipment: 'cable', isCompound: false, category: 'strength', exerciseType: ['isolation', 'upper_body'] },
  { name: 'Concentration Curl', canonicalName: 'concentration curl', primaryMuscles: ['biceps'], secondaryMuscles: [], defaultEquipment: 'dumbbell', isCompound: false, category: 'strength', exerciseType: ['isolation', 'upper_body'] },
  { name: 'Reverse Curl', canonicalName: 'reverse curl', primaryMuscles: ['forearms'], secondaryMuscles: ['biceps'], defaultEquipment: 'barbell', isCompound: false, category: 'strength', exerciseType: ['isolation', 'upper_body'] },

  // ═══ TRICEPS ═════════════════════════════════════════════════════
  { name: 'Tricep Pushdown (Rope)', canonicalName: 'tricep pushdown rope', primaryMuscles: ['triceps'], secondaryMuscles: [], defaultEquipment: 'cable', isCompound: false, category: 'strength', exerciseType: ['isolation', 'push', 'upper_body'] },
  { name: 'Tricep Pushdown (Bar)', canonicalName: 'tricep pushdown bar', primaryMuscles: ['triceps'], secondaryMuscles: [], defaultEquipment: 'cable', isCompound: false, category: 'strength', exerciseType: ['isolation', 'push', 'upper_body'] },
  { name: 'Overhead Tricep Extension', canonicalName: 'overhead tricep extension', primaryMuscles: ['triceps'], secondaryMuscles: [], defaultEquipment: 'cable', isCompound: false, category: 'strength', exerciseType: ['isolation', 'upper_body'] },
  { name: 'Skull Crushers', canonicalName: 'skull crushers', primaryMuscles: ['triceps'], secondaryMuscles: [], defaultEquipment: 'barbell', isCompound: false, category: 'strength', exerciseType: ['isolation', 'upper_body'] },
  { name: 'Close-Grip Bench Press', canonicalName: 'close grip bench press', primaryMuscles: ['triceps'], secondaryMuscles: ['chest'], defaultEquipment: 'barbell', isCompound: true, category: 'strength', exerciseType: ['compound', 'push', 'upper_body'] },
  { name: 'Dips (Triceps)', canonicalName: 'tricep dips', primaryMuscles: ['triceps'], secondaryMuscles: ['chest'], defaultEquipment: 'bodyweight', isCompound: true, category: 'strength', exerciseType: ['compound', 'push', 'upper_body'] },
  { name: 'Kickbacks', canonicalName: 'kickbacks', primaryMuscles: ['triceps'], secondaryMuscles: [], defaultEquipment: 'dumbbell', isCompound: false, category: 'strength', exerciseType: ['isolation', 'upper_body'] },

  // ═══ QUADS ═══════════════════════════════════════════════════════
  { name: 'Barbell Squat', canonicalName: 'barbell squat', primaryMuscles: ['quads'], secondaryMuscles: ['glutes', 'hamstrings', 'core'], defaultEquipment: 'barbell', isCompound: true, category: 'strength', exerciseType: ['compound', 'squat', 'lower_body'] },
  { name: 'Front Squat', canonicalName: 'front squat', primaryMuscles: ['quads'], secondaryMuscles: ['glutes', 'core'], defaultEquipment: 'barbell', isCompound: true, category: 'strength', exerciseType: ['compound', 'squat', 'lower_body'] },
  { name: 'Hack Squat', canonicalName: 'hack squat', primaryMuscles: ['quads'], secondaryMuscles: ['glutes'], defaultEquipment: 'machine', isCompound: true, category: 'strength', exerciseType: ['compound', 'squat', 'lower_body'] },
  { name: 'Smith Machine Squat', canonicalName: 'smith machine squat', primaryMuscles: ['quads'], secondaryMuscles: ['glutes'], defaultEquipment: 'smith_machine', isCompound: true, category: 'strength', exerciseType: ['compound', 'squat', 'lower_body'] },
  { name: 'Leg Press', canonicalName: 'leg press', primaryMuscles: ['quads'], secondaryMuscles: ['glutes'], defaultEquipment: 'machine', isCompound: true, category: 'strength', exerciseType: ['compound', 'squat', 'lower_body'] },
  { name: 'Leg Extension', canonicalName: 'leg extension', primaryMuscles: ['quads'], secondaryMuscles: [], defaultEquipment: 'machine', isCompound: false, category: 'strength', exerciseType: ['isolation', 'lower_body'] },
  { name: 'Bulgarian Split Squat', canonicalName: 'bulgarian split squat', primaryMuscles: ['quads'], secondaryMuscles: ['glutes'], defaultEquipment: 'dumbbell', isCompound: true, category: 'strength', exerciseType: ['compound', 'squat', 'lower_body'] },
  { name: 'Goblet Squat', canonicalName: 'goblet squat', primaryMuscles: ['quads'], secondaryMuscles: ['glutes', 'core'], defaultEquipment: 'dumbbell', isCompound: true, category: 'strength', exerciseType: ['compound', 'squat', 'lower_body'] },
  { name: 'Walking Lunge', canonicalName: 'walking lunge', primaryMuscles: ['quads'], secondaryMuscles: ['glutes', 'hamstrings'], defaultEquipment: 'dumbbell', isCompound: true, category: 'strength', exerciseType: ['compound', 'lower_body'] },
  { name: 'Step-Up', canonicalName: 'step up', primaryMuscles: ['quads'], secondaryMuscles: ['glutes'], defaultEquipment: 'dumbbell', isCompound: true, category: 'strength', exerciseType: ['compound', 'lower_body'] },

  // ═══ HAMSTRINGS ══════════════════════════════════════════════════
  { name: 'Romanian Deadlift', canonicalName: 'romanian deadlift', primaryMuscles: ['hamstrings'], secondaryMuscles: ['glutes', 'back'], defaultEquipment: 'barbell', isCompound: true, category: 'strength', exerciseType: ['compound', 'hinge', 'lower_body'] },
  { name: 'Stiff-Leg Deadlift', canonicalName: 'stiff leg deadlift', primaryMuscles: ['hamstrings'], secondaryMuscles: ['glutes', 'back'], defaultEquipment: 'barbell', isCompound: true, category: 'strength', exerciseType: ['compound', 'hinge', 'lower_body'] },
  { name: 'Good Mornings', canonicalName: 'good mornings', primaryMuscles: ['hamstrings'], secondaryMuscles: ['back', 'glutes'], defaultEquipment: 'barbell', isCompound: true, category: 'strength', exerciseType: ['compound', 'hinge', 'lower_body'] },
  { name: 'Leg Curl (Lying)', canonicalName: 'lying leg curl', primaryMuscles: ['hamstrings'], secondaryMuscles: [], defaultEquipment: 'machine', isCompound: false, category: 'strength', exerciseType: ['isolation', 'lower_body'] },
  { name: 'Leg Curl (Seated)', canonicalName: 'seated leg curl', primaryMuscles: ['hamstrings'], secondaryMuscles: [], defaultEquipment: 'machine', isCompound: false, category: 'strength', exerciseType: ['isolation', 'lower_body'] },

  // ═══ GLUTES ══════════════════════════════════════════════════════
  { name: 'Hip Thrust', canonicalName: 'hip thrust', primaryMuscles: ['glutes'], secondaryMuscles: ['hamstrings'], defaultEquipment: 'barbell', isCompound: true, category: 'strength', exerciseType: ['compound', 'lower_body'] },
  { name: 'Glute Bridge', canonicalName: 'glute bridge', primaryMuscles: ['glutes'], secondaryMuscles: ['hamstrings'], defaultEquipment: 'bodyweight', isCompound: false, category: 'strength', exerciseType: ['isolation', 'lower_body'] },
  { name: 'Cable Kickback', canonicalName: 'cable kickback', primaryMuscles: ['glutes'], secondaryMuscles: [], defaultEquipment: 'cable', isCompound: false, category: 'strength', exerciseType: ['isolation', 'lower_body'] },
  { name: 'Sumo Deadlift', canonicalName: 'sumo deadlift', primaryMuscles: ['glutes'], secondaryMuscles: ['quads', 'hamstrings', 'back'], defaultEquipment: 'barbell', isCompound: true, category: 'strength', exerciseType: ['compound', 'hinge', 'lower_body'] },

  // ═══ CALVES ══════════════════════════════════════════════════════
  { name: 'Standing Calf Raise', canonicalName: 'standing calf raise', primaryMuscles: ['calves'], secondaryMuscles: [], defaultEquipment: 'machine', isCompound: false, category: 'strength', exerciseType: ['isolation', 'lower_body'] },
  { name: 'Seated Calf Raise', canonicalName: 'seated calf raise', primaryMuscles: ['calves'], secondaryMuscles: [], defaultEquipment: 'machine', isCompound: false, category: 'strength', exerciseType: ['isolation', 'lower_body'] },
  { name: 'Leg Press Calf Raise', canonicalName: 'leg press calf raise', primaryMuscles: ['calves'], secondaryMuscles: [], defaultEquipment: 'machine', isCompound: false, category: 'strength', exerciseType: ['isolation', 'lower_body'] },

  // ═══ CORE ════════════════════════════════════════════════════════
  { name: 'Plank', canonicalName: 'plank', primaryMuscles: ['core'], secondaryMuscles: [], defaultEquipment: 'bodyweight', isCompound: false, category: 'strength', exerciseType: ['core'] },
  { name: 'Hanging Leg Raise', canonicalName: 'hanging leg raise', primaryMuscles: ['core'], secondaryMuscles: [], defaultEquipment: 'bodyweight', isCompound: false, category: 'strength', exerciseType: ['core'] },
  { name: 'Cable Crunch', canonicalName: 'cable crunch', primaryMuscles: ['core'], secondaryMuscles: [], defaultEquipment: 'cable', isCompound: false, category: 'strength', exerciseType: ['core'] },
  { name: 'Ab Wheel Rollout', canonicalName: 'ab wheel rollout', primaryMuscles: ['core'], secondaryMuscles: ['shoulders'], defaultEquipment: 'other', isCompound: false, category: 'strength', exerciseType: ['core'] },
  { name: 'Russian Twist', canonicalName: 'russian twist', primaryMuscles: ['core'], secondaryMuscles: [], defaultEquipment: 'bodyweight', isCompound: false, category: 'strength', exerciseType: ['core'] },
  { name: 'Pallof Press', canonicalName: 'pallof press', primaryMuscles: ['core'], secondaryMuscles: [], defaultEquipment: 'cable', isCompound: false, category: 'strength', exerciseType: ['core'] },
  { name: 'Mountain Climbers', canonicalName: 'mountain climbers', primaryMuscles: ['core'], secondaryMuscles: ['shoulders'], defaultEquipment: 'bodyweight', isCompound: true, category: 'strength', exerciseType: ['core', 'cardio'] },

  // ═══ FOREARMS / CARRIES ══════════════════════════════════════════
  { name: 'Wrist Curl', canonicalName: 'wrist curl', primaryMuscles: ['forearms'], secondaryMuscles: [], defaultEquipment: 'barbell', isCompound: false, category: 'strength', exerciseType: ['isolation', 'upper_body'] },
  { name: "Farmer's Carry", canonicalName: 'farmers carry', primaryMuscles: ['forearms'], secondaryMuscles: ['core'], defaultEquipment: 'dumbbell', isCompound: true, category: 'strength', exerciseType: ['carry', 'full_body'] },
  { name: 'Suitcase Carry', canonicalName: 'suitcase carry', primaryMuscles: ['core'], secondaryMuscles: ['forearms'], defaultEquipment: 'dumbbell', isCompound: true, category: 'strength', exerciseType: ['carry', 'core'] },

  // ═══ FULL BODY / COMPOUND ════════════════════════════════════════
  { name: 'Clean and Press', canonicalName: 'clean and press', primaryMuscles: ['full_body'], secondaryMuscles: ['shoulders', 'back', 'quads'], defaultEquipment: 'barbell', isCompound: true, category: 'strength', exerciseType: ['compound', 'full_body'] },
  { name: 'Kettlebell Swing', canonicalName: 'kettlebell swing', primaryMuscles: ['full_body'], secondaryMuscles: ['glutes', 'hamstrings', 'core'], defaultEquipment: 'kettlebell', isCompound: true, category: 'strength', exerciseType: ['compound', 'hinge', 'full_body'] },
  { name: 'Thrusters', canonicalName: 'thrusters', primaryMuscles: ['full_body'], secondaryMuscles: ['quads', 'shoulders'], defaultEquipment: 'barbell', isCompound: true, category: 'strength', exerciseType: ['compound', 'full_body'] },
  { name: 'Burpees', canonicalName: 'burpees', primaryMuscles: ['full_body'], secondaryMuscles: ['chest', 'quads', 'core'], defaultEquipment: 'bodyweight', isCompound: true, category: 'plyometric', exerciseType: ['compound', 'full_body', 'cardio'] },

  // ═══ CARDIO ══════════════════════════════════════════════════════
  { name: 'Treadmill Run', canonicalName: 'treadmill run', primaryMuscles: ['quads'], secondaryMuscles: ['hamstrings', 'calves'], defaultEquipment: 'machine', isCompound: true, category: 'cardio', exerciseType: ['cardio'] },
  { name: 'Cycling (Stationary)', canonicalName: 'stationary cycling', primaryMuscles: ['quads'], secondaryMuscles: ['hamstrings', 'calves'], defaultEquipment: 'machine', isCompound: true, category: 'cardio', exerciseType: ['cardio'] },
  { name: 'Rowing Machine', canonicalName: 'rowing machine', primaryMuscles: ['back'], secondaryMuscles: ['biceps', 'quads'], defaultEquipment: 'machine', isCompound: true, category: 'cardio', exerciseType: ['cardio'] },
  { name: 'Elliptical', canonicalName: 'elliptical', primaryMuscles: ['full_body'], secondaryMuscles: [], defaultEquipment: 'machine', isCompound: true, category: 'cardio', exerciseType: ['cardio'] },
  { name: 'Stair Climber', canonicalName: 'stair climber', primaryMuscles: ['quads'], secondaryMuscles: ['glutes', 'calves'], defaultEquipment: 'machine', isCompound: true, category: 'cardio', exerciseType: ['cardio'] },
  { name: 'Jump Rope', canonicalName: 'jump rope', primaryMuscles: ['calves'], secondaryMuscles: ['core'], defaultEquipment: 'other', isCompound: true, category: 'cardio', exerciseType: ['cardio'] },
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
