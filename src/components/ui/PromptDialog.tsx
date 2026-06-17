import { useState } from 'react'
import { Button, Input } from './'

interface PromptDialogProps {
  open: boolean
  title: string
  placeholder?: string
  submitLabel?: string
  onSubmit: (value: string) => void
  onCancel: () => void
}

export function PromptDialog({ open, title, placeholder, submitLabel = 'Submit', onSubmit, onCancel }: PromptDialogProps) {
  const [value, setValue] = useState('')

  if (!open) return null
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" onClick={onCancel}>
      <div className="absolute inset-0 bg-black/60" />
      <div className="relative bg-surface-800 rounded-2xl p-5 w-full max-w-sm space-y-4 border border-surface-600" onClick={(e) => e.stopPropagation()}>
        <h3 className="text-base font-semibold">{title}</h3>
        <Input
          autoFocus
          placeholder={placeholder}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={(e) => { if (e.key === 'Enter' && value.trim()) { onSubmit(value.trim()); setValue('') } }}
        />
        <div className="flex gap-3">
          <Button variant="secondary" className="flex-1 !h-11" onClick={() => { onCancel(); setValue('') }}>Cancel</Button>
          <Button variant="primary" className="flex-1 !h-11" onClick={() => { if (value.trim()) { onSubmit(value.trim()); setValue('') } }}>{submitLabel}</Button>
        </div>
      </div>
    </div>
  )
}
