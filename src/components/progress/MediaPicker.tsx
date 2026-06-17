import { useRef, useState } from 'react'
import { Camera, Image, Link } from 'lucide-react'
import { BottomSheet } from '@/components/ui/BottomSheet'
import { PromptDialog } from '@/components/ui/PromptDialog'

interface MediaPickerProps {
  open: boolean
  onClose: () => void
  onPhotos: (files: File[]) => void
  onVideoLink: (url: string) => void
}

export function MediaPicker({ open, onClose, onPhotos, onVideoLink }: MediaPickerProps) {
  const cameraRef = useRef<HTMLInputElement>(null)
  const galleryRef = useRef<HTMLInputElement>(null)
  const [showLinkPrompt, setShowLinkPrompt] = useState(false)

  const handleCamera = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? [])
    if (files.length) { onPhotos(files); onClose() }
    e.target.value = ''
  }

  const handleGallery = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? [])
    if (files.length) { onPhotos(files); onClose() }
    e.target.value = ''
  }

  const handleLinkSubmit = (url: string) => {
    setShowLinkPrompt(false)
    onVideoLink(url)
    onClose()
  }

  return (
    <>
      <BottomSheet open={open} onClose={onClose}>
        <div className="p-5 space-y-4">
          <h2 className="text-lg font-semibold">Add Media</h2>
          <div className="grid grid-cols-2 gap-3">
            <button onClick={() => cameraRef.current?.click()} className="flex flex-col items-center gap-2 bg-surface-700 rounded-2xl py-6 active:bg-surface-600">
              <Camera size={28} className="text-brand-400" />
              <span className="text-sm">Camera</span>
            </button>
            <button onClick={() => galleryRef.current?.click()} className="flex flex-col items-center gap-2 bg-surface-700 rounded-2xl py-6 active:bg-surface-600">
              <Image size={28} className="text-brand-400" />
              <span className="text-sm">Gallery</span>
            </button>
          </div>
          <button onClick={() => setShowLinkPrompt(true)} className="w-full flex items-center gap-3 bg-surface-700 rounded-2xl px-4 py-4 active:bg-surface-600">
            <Link size={20} className="text-brand-400" />
            <div className="text-left">
              <p className="text-sm">Paste video link</p>
              <p className="text-[10px] text-text-muted">YouTube / Google Drive / Instagram</p>
            </div>
          </button>

          <input ref={cameraRef} type="file" accept="image/*" capture="environment" className="hidden" onChange={handleCamera} />
          <input ref={galleryRef} type="file" accept="image/*" multiple className="hidden" onChange={handleGallery} />
        </div>
      </BottomSheet>

      <PromptDialog
        open={showLinkPrompt}
        title="Paste video link"
        placeholder="YouTube / Drive / Instagram URL"
        submitLabel="Add"
        onSubmit={handleLinkSubmit}
        onCancel={() => setShowLinkPrompt(false)}
      />
    </>
  )
}
