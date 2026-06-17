import { useState } from 'react'
import { Button, Badge, Input } from '@/components/ui'
import { BottomSheet } from '@/components/ui/BottomSheet'
import type { MediaCategoryTag, BodyPartTagMedia, AngleTag } from '@/types'

const CATEGORIES: { value: MediaCategoryTag; label: string }[] = [
  { value: 'body_progress', label: 'Body Progress' },
  { value: 'form_check', label: 'Form Check' },
  { value: 'pump_shot', label: 'Pump Shot' },
  { value: 'session_moment', label: 'Session Moment' },
  { value: 'measurement', label: 'Measurement' },
]

const BODY_PARTS: BodyPartTagMedia[] = ['full_body', 'chest', 'back', 'shoulders', 'arms', 'abs', 'legs', 'glutes']
const ANGLES: AngleTag[] = ['front', 'back', 'side_left', 'side_right']

interface MediaTaggingSheetProps {
  open: boolean
  onClose: () => void
  onSave: (tags: TagData) => void
  previewUrl: string | null
  defaultCategory?: MediaCategoryTag
  batchInfo?: { current: number; total: number }
  children?: React.ReactNode
}

export interface TagData {
  categoryTag: MediaCategoryTag
  bodyPartTag: BodyPartTagMedia | null
  angleTag: AngleTag | null
  exerciseName: string | null
  caption: string | null
  storeLocally: boolean
}

export function MediaTaggingSheet({ open, onClose, onSave, previewUrl, defaultCategory, batchInfo, children }: MediaTaggingSheetProps) {
  const [category, setCategory] = useState<MediaCategoryTag>(defaultCategory ?? 'body_progress')
  const [bodyPart, setBodyPart] = useState<BodyPartTagMedia | null>(null)
  const [angle, setAngle] = useState<AngleTag | null>(null)
  const [exercise, setExercise] = useState('')
  const [caption, setCaption] = useState('')
  const [storeLocally, setStoreLocally] = useState(false)

  const handleSave = () => {
    onSave({
      categoryTag: category,
      bodyPartTag: bodyPart,
      angleTag: angle,
      exerciseName: category === 'form_check' && exercise ? exercise : null,
      caption: caption || null,
      storeLocally,
    })
    setBodyPart(null); setAngle(null); setExercise(''); setCaption(''); setStoreLocally(false)
  }

  return (
    <BottomSheet open={open} onClose={onClose}>
      <div className="p-5 space-y-4 max-h-[80vh] overflow-y-auto">
        {batchInfo && <p className="text-xs text-text-muted">{batchInfo.current} of {batchInfo.total}</p>}

        {/* Preview */}
        {previewUrl && (
          <img src={previewUrl} alt="Preview" className="w-full h-48 object-cover rounded-xl" />
        )}

        {/* Category */}
        <div>
          <p className="text-xs text-text-muted mb-2 uppercase tracking-wider font-medium">What is this?</p>
          <div className="flex flex-wrap gap-2">
            {CATEGORIES.map(c => (
              <button key={c.value} type="button" onClick={() => setCategory(c.value)}>
                <Badge variant={category === c.value ? 'tag' : 'neutral'}>{c.label}</Badge>
              </button>
            ))}
          </div>
        </div>

        {/* Body part (for body_progress, pump_shot) */}
        {(category === 'body_progress' || category === 'pump_shot') && (
          <div>
            <p className="text-xs text-text-muted mb-2 uppercase tracking-wider font-medium">Body Part</p>
            <div className="flex flex-wrap gap-2">
              {BODY_PARTS.map(bp => (
                <button key={bp} type="button" onClick={() => setBodyPart(bodyPart === bp ? null : bp)}>
                  <Badge variant={bodyPart === bp ? 'info' : 'neutral'}>{bp.replace('_', ' ')}</Badge>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Angle (for body_progress) */}
        {category === 'body_progress' && (
          <div>
            <p className="text-xs text-text-muted mb-2 uppercase tracking-wider font-medium">Angle</p>
            <div className="flex flex-wrap gap-2">
              {ANGLES.map(a => (
                <button key={a} type="button" onClick={() => setAngle(angle === a ? null : a)}>
                  <Badge variant={angle === a ? 'warning' : 'neutral'}>{a.replace('_', ' ')}</Badge>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Exercise (for form_check) */}
        {category === 'form_check' && (
          <div>
            <p className="text-xs text-text-muted mb-2 uppercase tracking-wider font-medium">Exercise</p>
            <Input placeholder="e.g. Squat, Bench Press..." value={exercise} onChange={(e) => setExercise(e.target.value)} />
          </div>
        )}

        {/* Caption */}
        <div>
          <p className="text-xs text-text-muted mb-2 uppercase tracking-wider font-medium">Caption (optional)</p>
          <Input placeholder="Add a note..." value={caption} onChange={(e) => setCaption(e.target.value)} />
        </div>

        {/* Additional content (e.g. session linker) */}
        {children}

        {/* Storage preference */}
        <div className="flex items-center justify-between bg-surface-700 rounded-xl px-4 py-3">
          <div>
            <p className="text-sm">Store on this device only</p>
            <p className="text-[10px] text-text-muted">{storeLocally ? '📱 Won\'t sync to cloud — may be lost if browser data is cleared' : '☁️ Uploaded to cloud — available on all devices'}</p>
          </div>
          <button type="button" onClick={() => setStoreLocally(!storeLocally)}
            className={`w-10 h-6 rounded-full transition-colors ${storeLocally ? 'bg-brand-500' : 'bg-surface-500'}`}>
            <div className={`w-4 h-4 bg-white rounded-full transition-transform mx-1 ${storeLocally ? 'translate-x-4' : ''}`} />
          </button>
        </div>

        <Button onClick={handleSave}>Save</Button>
      </div>
    </BottomSheet>
  )
}
