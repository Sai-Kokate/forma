import Dexie, { type Table } from 'dexie'
import type {
  Exercise, Session, ExerciseLog, SetLog, CardioLog, SessionMedia,
  PersonalRecord, BodyStat, LearningItem, LearningMedia,
  Collection, CollectionItem, Template, TemplateExercise,
  Program, ProgramSplit, UserProfile, SyncQueueItem, ExerciseDefault,
  ProgressMedia,
} from '@/types'

export class FormaDB extends Dexie {
  exercises!: Table<Exercise>
  programs!: Table<Program>
  programSplits!: Table<ProgramSplit>
  templates!: Table<Template>
  templateExercises!: Table<TemplateExercise>
  sessions!: Table<Session>
  exercisesLog!: Table<ExerciseLog>
  setsLog!: Table<SetLog>
  cardioLog!: Table<CardioLog>
  sessionMedia!: Table<SessionMedia>
  personalRecords!: Table<PersonalRecord>
  bodyStats!: Table<BodyStat>
  learningItems!: Table<LearningItem>
  learningMedia!: Table<LearningMedia>
  collections!: Table<Collection>
  collectionItems!: Table<CollectionItem>
  exerciseDefaults!: Table<ExerciseDefault>
  progressMedia!: Table<ProgressMedia>
  profile!: Table<UserProfile>
  syncQueue!: Table<SyncQueueItem>

  constructor() {
    super('FormaDB')

    this.version(1).stores({
      exercises: 'id, canonicalName, category, *primaryMuscles, isCustom, source, userId',
      programs: 'id, userId, isActive',
      programSplits: 'id, programId, displayOrder',
      templates: 'id, userId, programSplitId, isPinned',
      templateExercises: 'id, templateId, exerciseId, orderIndex',
      sessions: 'id, userId, sessionDate, status, synced, programId, programSplitId',
      exercisesLog: 'id, sessionId, exerciseId, exerciseName',
      setsLog: 'id, exerciseLogId, loggedAt',
      cardioLog: 'id, sessionId',
      sessionMedia: 'id, sessionId, tag',
      personalRecords: 'id, userId, &[userId+exerciseName], achievedDate',
      bodyStats: 'id, userId, &[userId+statDate], statDate',
      learningItems: 'id, userId, savedAt, sourceType, *bodyPartTags',
      learningMedia: 'id, learningItemId',
      collections: 'id, userId',
      collectionItems: '[collectionId+learningItemId], collectionId, learningItemId',
      profile: 'id',
      syncQueue: '++id, table, operation, recordId, queuedAt, attempts',
    })

    this.version(2).stores({
      exercises: 'id, name, canonicalName, category, *primaryMuscles, *exerciseType, isCustom, source, userId',
    })

    this.version(3).stores({}).upgrade(async (tx) => {
      // Clear all programs/splits/templates to force re-seed with updated data
      await tx.table('programs').clear()
      await tx.table('programSplits').clear()
      await tx.table('templates').clear()
      await tx.table('templateExercises').clear()
    })

    this.version(4).stores({}).upgrade(async (tx) => {
      // Re-clear in case v3 upgrade failed with startsWith
      await tx.table('programs').clear()
      await tx.table('programSplits').clear()
      await tx.table('templates').clear()
      await tx.table('templateExercises').clear()
    })

    this.version(5).stores({
      exerciseDefaults: 'id, userId, exerciseId, programId',
    })

    this.version(6).stores({
      progressMedia: 'id, userId, mediaDate, categoryTag, bodyPartTag, sessionId, exerciseName',
    })

    this.version(7).stores({
      personalRecords: 'id, userId, &[userId+exerciseName], achievedDate, sessionId',
    })
  }
}

export const db = new FormaDB()
