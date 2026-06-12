import { useState, useRef } from 'react'
import { Camera, ImagePlus } from 'lucide-react'
import { BottomSheet } from '@/components/ui/BottomSheet'
import { Button, Badge } from '@/components/ui'
import { uploadPhoto } from '@/services/mediaService'
import type { MediaTag } from '@/types'

const TAGS: MediaTag[] = ['progress', 'form_check', 'equipment', 'general']

interface PhotoAttachSheetProps {
  open: boolean
  onClose: () => void
  sessionId: string
  onUploaded: () => void
}

export function PhotoAttachSheet({ open, onClose, sessionId, onUploaded }: PhotoAttachSheetProps) {
  const [tag, setTag] = useState<MediaTag>('general')
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState('')
  const fileRef = useRef<HTMLInputElement>(null)
  const cameraRef = useRef<HTMLInputElement>(null)

  const handleFile = async (file: File | undefined) => {
    if (!file) return
    setUploading(true)
    setError('')
    try {
      await uploadPhoto(file, sessionId, tag)
      onUploaded()
      onClose()
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Upload failed')
    }
    setUploading(false)
  }

  return (
    <BottomSheet open={open} onClose={onClose}>
      <div className="p-5 space-y-4">
        <h2 className="text-lg font-semibold">Attach Photo</h2>

        {/* Tag selector */}
        <div className="flex gap-2 flex-wrap">
          {TAGS.map((t) => (
            <button key={t} onClick={() => setTag(t)}>
              <Badge variant={tag === t ? 'tag' : 'neutral'}>{t.replace('_', ' ')}</Badge>
            </button>
          ))}
        </div>

        {/* Upload buttons */}
        <div className="flex gap-3">
          <Button variant="secondary" className="flex-1 flex items-center justify-center gap-2" onClick={() => cameraRef.current?.click()} disabled={uploading}>
            <Camera size={16} /> Camera
          </Button>
          <Button variant="secondary" className="flex-1 flex items-center justify-center gap-2" onClick={() => fileRef.current?.click()} disabled={uploading}>
            <ImagePlus size={16} /> Gallery
          </Button>
        </div>

        {uploading && <p className="text-sm text-brand-400 text-center">Uploading...</p>}
        {error && <p className="text-sm text-red-400 text-center">{error}</p>}

        <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={(e) => handleFile(e.target.files?.[0])} />
        <input ref={cameraRef} type="file" accept="image/*" capture="environment" className="hidden" onChange={(e) => handleFile(e.target.files?.[0])} />
      </div>
    </BottomSheet>
  )
}
