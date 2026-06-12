export type UUID = string

// ── User / Profile ──────────────────────────
export interface UserProfile {
  id: UUID
  email: string
  name: string
  startDate: string
  goal: UserGoal
  heightCm: number | null
  createdAt: string
}

export type UserGoal = 'general_fitness' | 'strength' | 'fat_loss' | 'muscle_gain' | 'endurance'

// ── Exercises Catalogue ──────────────────────
export interface Exercise {
  id: UUID
  userId: UUID | null
  name: string
  canonicalName: string
  category: ExerciseCategory
  primaryMuscles: MuscleGroup[]
  secondaryMuscles: MuscleGroup[]
  defaultEquipment: EquipmentType
  isCompound: boolean
  isCustom: boolean
  source: ExerciseSource
  createdAt: string
}

export type ExerciseCategory = 'strength' | 'cardio' | 'mobility' | 'plyometric' | 'other'
export type ExerciseSource = 'seeded' | 'user_added' | 'api'

export type MuscleGroup =
  | 'chest' | 'back' | 'shoulders' | 'biceps' | 'triceps'
  | 'forearms' | 'core' | 'glutes' | 'quads' | 'hamstrings'
  | 'calves' | 'full_body'

export type EquipmentType =
  | 'barbell' | 'dumbbell' | 'cable' | 'machine' | 'bodyweight'
  | 'smith_machine' | 'resistance_band' | 'kettlebell' | 'other'

// ── Programs ─────────────────────────────────
export interface Program {
  id: UUID
  userId: UUID
  name: string
  description: string | null
  isActive: boolean
  startedAt: string
  pausedAt: string | null
  createdAt: string
  updatedAt: string
}

export interface ProgramSplit {
  id: UUID
  programId: UUID
  label: string
  notes: string | null
  displayOrder: number
  defaultTemplateId: UUID | null
}

// ── Templates ────────────────────────────────
export interface Template {
  id: UUID
  userId: UUID
  programSplitId: UUID | null
  name: string
  isPinned: boolean
  createdAt: string
  updatedAt: string
}

export interface TemplateExercise {
  id: UUID
  templateId: UUID
  exerciseId: UUID
  orderIndex: number
  defaultSets: number
  defaultWeightKg: number | null
  defaultReps: number | null
  notes: string | null
}

// ── Sessions ─────────────────────────────────
export interface Session {
  id: UUID
  userId: UUID
  programId: UUID | null
  programSplitId: UUID | null
  templateUsedId: UUID | null
  sessionDate: string
  splitLabel: string
  sessionType: SessionType
  startSource: SessionStartSource
  durationMinutes: number | null
  energyLevel: EnergyLevel | null
  rating: number | null
  notes: string | null
  gymLocation: string | null
  startedAt: string
  completedAt: string | null
  status: SessionStatus
  synced: boolean
}

export type SessionType = 'strength' | 'cardio' | 'mixed' | 'mobility'
export type SessionStatus = 'in_progress' | 'completed' | 'abandoned'
export type EnergyLevel = 1 | 2 | 3 | 4 | 5
export type SessionStartSource = 'program_suggestion' | 'template' | 'scratch' | 'quick_start'

// ── Exercise Logs ────────────────────────────
export interface ExerciseLog {
  id: UUID
  sessionId: UUID
  exerciseId: UUID | null
  exerciseName: string
  equipmentType: EquipmentType
  orderIndex: number
  notes: string | null
}

// ── Set Logs ─────────────────────────────────
export interface SetLog {
  id: UUID
  exerciseLogId: UUID
  setNumber: number
  isWarmup: boolean
  weightKg: number
  reps: number
  rpe: number | null
  rir: number | null
  completed: boolean
  notes: string | null
  loggedAt: string
}

// ── Cardio ───────────────────────────────────
export interface CardioLog {
  id: UUID
  sessionId: UUID
  cardioType: CardioType
  durationMinutes: number
  distanceKm: number | null
  intensity: CardioIntensity
  levelSetting: number | null
  notes: string | null
}

export type CardioType =
  | 'treadmill' | 'cycling' | 'elliptical' | 'stair_climber'
  | 'rowing' | 'jump_rope' | 'hiit' | 'walk' | 'run' | 'other'

export type CardioIntensity = 'low' | 'moderate' | 'high' | 'max'

// ── Media ────────────────────────────────────
export interface SessionMedia {
  id: UUID
  sessionId: UUID
  mediaType: MediaType
  storageType: StorageType
  url: string
  r2Key: string | null
  tag: MediaTag
  caption: string | null
  capturedAt: string
}

export type MediaType = 'image' | 'video_link'
export type StorageType = 'r2' | 'external_link'
export type MediaTag = 'progress' | 'form_check' | 'equipment' | 'general'

// ── Personal Records ─────────────────────────
export interface PersonalRecord {
  id: UUID
  userId: UUID
  sessionId: UUID | null
  exerciseName: string
  weightKg: number
  reps: number
  estimated1RM: number
  achievedDate: string
  createdAt: string
}

// ── Body Stats ───────────────────────────────
export interface BodyStat {
  id: UUID
  userId: UUID
  statDate: string
  weightKg: number | null
  bodyFatPct: number | null
  measurements: BodyMeasurements
  notes: string | null
  createdAt: string
}

export interface BodyMeasurements {
  chest?: number
  waist?: number
  hips?: number
  leftArm?: number
  rightArm?: number
  leftThigh?: number
  rightThigh?: number
  shoulders?: number
  neck?: number
}

// ── Learning Items ───────────────────────────
export interface LearningItem {
  id: UUID
  userId: UUID
  title: string
  contentType: LearningContentType
  sourceType: LearningSourceType
  url: string | null
  thumbnailUrl: string | null
  personalNote: string | null
  bodyPartTags: BodyPartTag[]
  contentTypeTags: ContentTypeTag[]
  textContent: string | null
  viewCount: number
  savedAt: string
  updatedAt: string
}

export type LearningSourceType =
  | 'youtube' | 'instagram' | 'google_drive' | 'article'
  | 'image_upload' | 'in_app_photo' | 'note'

export type LearningContentType =
  | 'form_tip' | 'exercise_demo' | 'machine_guide'
  | 'nutrition' | 'recovery' | 'motivation' | 'program' | 'other'

export type BodyPartTag =
  | 'chest' | 'back' | 'shoulders' | 'biceps' | 'triceps'
  | 'forearms' | 'core_abs' | 'glutes' | 'quads' | 'hamstrings'
  | 'calves' | 'full_body' | 'cardio' | 'general'

export type ContentTypeTag =
  | 'form_tip' | 'exercise_demo' | 'machine_guide'
  | 'nutrition' | 'recovery' | 'motivation'

// ── Learning Media ───────────────────────────
export interface LearningMedia {
  id: UUID
  learningItemId: UUID
  storageType: StorageType
  r2Key: string | null
  url: string
}

// ── Collections ──────────────────────────────
export interface Collection {
  id: UUID
  userId: UUID
  name: string
  description: string | null
  itemCount: number
  createdAt: string
}

export interface CollectionItem {
  collectionId: UUID
  learningItemId: UUID
  orderIndex: number
}

// ── Sync Queue ───────────────────────────────
export interface SyncQueueItem {
  id?: number
  table: string
  operation: 'INSERT' | 'UPDATE' | 'DELETE'
  recordId: UUID
  payload: Record<string, unknown>
  queuedAt: string
  attempts: number
  lastError: string | null
}

// ── URL Metadata ─────────────────────────────
export interface URLMetadata {
  type: LearningSourceType
  title: string
  thumbnailUrl: string | null
  authorName: string | null
  description: string | null
  rawUrl: string
  embedUrl: string | null
}
