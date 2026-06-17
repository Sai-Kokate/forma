import { useEffect, useState } from 'react'
import { Sparkles, ChevronRight } from 'lucide-react'
import { BottomSheet } from '@/components/ui/BottomSheet'
import { Card } from '@/components/ui'
import { getPrograms, getProgramSplits } from '@/services/programs'
import { getTemplates } from '@/services/templates'
import { getSuggestion, type SuggestionData } from '@/services/streakEngine'
import type { Program, ProgramSplit, Template, SessionStartSource } from '@/types'

interface SplitPickerSheetProps {
  open: boolean
  onClose: () => void
  onSelectTemplate: (templateId: string, opts?: { programId?: string; splitId?: string; splitLabel?: string; startSource?: SessionStartSource }) => void
  onStartEmpty: () => void
  sessionDate?: string
}

export function SplitPickerSheet({ open, onClose, onSelectTemplate, onStartEmpty, sessionDate }: SplitPickerSheetProps) {
  const [suggestion, setSuggestion] = useState<SuggestionData | null>(null)
  const [activeSplits, setActiveSplits] = useState<ProgramSplit[]>([])
  const [otherPrograms, setOtherPrograms] = useState<Program[]>([])
  const [expandedProgram, setExpandedProgram] = useState<string | null>(null)
  const [expandedSplits, setExpandedSplits] = useState<ProgramSplit[]>([])
  const [standaloneTemplates, setStandaloneTemplates] = useState<Template[]>([])

  useEffect(() => {
    if (!open) return
    loadData()
  }, [open])

  const loadData = async () => {
    const sug = await getSuggestion()
    setSuggestion(sug)

    const programs = await getPrograms()

    if (sug.activeProgramId) {
      const splits = await getProgramSplits(sug.activeProgramId)
      setActiveSplits(splits)
    } else {
      setActiveSplits([])
    }

    setOtherPrograms(programs.filter(p => p.id !== sug.activeProgramId))

    const templates = await getTemplates()
    setStandaloneTemplates(templates.filter(t => !t.programSplitId))

    setExpandedProgram(null)
    setExpandedSplits([])
  }

  const handleExpandProgram = async (programId: string) => {
    if (expandedProgram === programId) { setExpandedProgram(null); return }
    const splits = await getProgramSplits(programId)
    setExpandedSplits(splits)
    setExpandedProgram(programId)
  }

  const handleSelect = (split: ProgramSplit, programId: string, startSource: SessionStartSource) => {
    if (!split.defaultTemplateId) { onStartEmpty(); onClose(); return }
    onSelectTemplate(split.defaultTemplateId, { programId, splitId: split.id, splitLabel: split.label, startSource })
    onClose()
  }

  const dateLabel = sessionDate
    ? `on ${new Date(sessionDate + 'T00:00:00').toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })}`
    : 'today'

  return (
    <BottomSheet open={open} onClose={onClose}>
      <div className="p-5 space-y-4 max-h-[75vh] overflow-y-auto">
        <h2 className="text-lg font-semibold">What are you training {dateLabel}?</h2>

        {/* Suggested */}
        {suggestion?.suggestedSplitId && suggestion.suggestedTemplateId && (
          <div className="space-y-1.5">
            <p className="text-[10px] text-brand-400 uppercase tracking-wider font-semibold">✦ Suggested</p>
            <button
              onClick={() => {
                const split = activeSplits.find(s => s.id === suggestion.suggestedSplitId)
                if (split) handleSelect(split, suggestion.activeProgramId!, 'program_suggestion')
              }}
              className="w-full text-left"
            >
              <div className="bg-brand-500/10 border border-brand-500/30 rounded-2xl px-4 py-3 flex items-center justify-between">
                <div>
                  <p className="text-sm font-semibold text-text-primary">{suggestion.suggestedSplitLabel}</p>
                  <p className="text-[11px] text-text-muted">
                    {suggestion.activeProgramName}
                    {suggestion.lastSplitLabel && ` · Last ${suggestion.lastSplitLabel}`}
                    {suggestion.lastSessionDate && ` on ${suggestion.lastSessionDate.slice(5)}`}
                  </p>
                </div>
                <ChevronRight size={16} className="text-brand-400" />
              </div>
            </button>
          </div>
        )}

        {/* Other days in active program */}
        {suggestion?.activeProgramId && activeSplits.length > 0 && (
          <div className="space-y-2">
            <p className="text-[10px] text-text-muted uppercase tracking-wider font-medium">
              Other days in {suggestion.activeProgramName}
            </p>
            <div className="flex flex-wrap gap-2">
              {activeSplits
                .filter(s => s.id !== suggestion.suggestedSplitId)
                .map(split => (
                  <button
                    key={split.id}
                    onClick={() => handleSelect(split, suggestion.activeProgramId!, 'manual_split')}
                    className="px-3 py-2 bg-surface-700 border border-surface-500 rounded-xl text-sm text-text-primary active:bg-surface-600"
                  >
                    {split.label}
                  </button>
                ))}
            </div>
          </div>
        )}

        {/* Other programs */}
        {otherPrograms.length > 0 && (
          <div className="space-y-2">
            <p className="text-[10px] text-text-muted uppercase tracking-wider font-medium">Other Programs</p>
            <div className="space-y-2">
              {otherPrograms.map(program => (
                <div key={program.id}>
                  <button
                    onClick={() => handleExpandProgram(program.id)}
                    className="w-full text-left"
                  >
                    <Card variant="flat" className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium">{program.name}</p>
                        {program.description && <p className="text-[10px] text-text-muted">{program.description.slice(0, 50)}</p>}
                      </div>
                      <ChevronRight size={14} className={`text-text-muted transition-transform ${expandedProgram === program.id ? 'rotate-90' : ''}`} />
                    </Card>
                  </button>
                  {expandedProgram === program.id && (
                    <div className="flex flex-wrap gap-2 mt-2 ml-2">
                      {expandedSplits.map(split => (
                        <button
                          key={split.id}
                          onClick={() => handleSelect(split, program.id, 'different_program')}
                          className="px-3 py-2 bg-surface-700 border border-surface-500 rounded-xl text-sm text-text-primary active:bg-surface-600"
                        >
                          {split.label}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Standalone templates */}
        {standaloneTemplates.length > 0 && (
          <div className="space-y-2">
            <p className="text-[10px] text-text-muted uppercase tracking-wider font-medium">My Templates</p>
            {standaloneTemplates.map(t => (
              <button key={t.id} onClick={() => { onSelectTemplate(t.id, { startSource: 'template' }); onClose() }} className="w-full text-left">
                <Card variant="flat" className="flex items-center gap-3">
                  <Sparkles size={14} className="text-brand-400" />
                  <p className="text-sm">{t.name}</p>
                </Card>
              </button>
            ))}
          </div>
        )}

        {/* Start empty */}
        <button onClick={() => { onStartEmpty(); onClose() }} className="w-full text-center text-sm text-text-muted py-3 border border-surface-600 rounded-xl active:bg-surface-700">
          Start empty session
        </button>
      </div>
    </BottomSheet>
  )
}
