import { useEffect, useState, type FormEvent } from 'react'
import { LineChart, Line, XAxis, YAxis, ResponsiveContainer, Tooltip } from 'recharts'
import { Button, Input, Card } from '@/components/ui'
import { db } from '@/db'
import { queueSync } from '@/services/syncEngine'
import { supabase } from '@/lib/supabase'
import type { BodyStat } from '@/types'

export function BodyStatsTab() {
  const [stats, setStats] = useState<BodyStat[]>([])
  const [weight, setWeight] = useState('')
  const [showForm, setShowForm] = useState(false)

  const load = () => db.bodyStats.orderBy('statDate').toArray().then(setStats)
  useEffect(() => { load() }, [])

  const handleDelete = async (id: string) => {
    await db.bodyStats.delete(id)
    await queueSync('body_stats', 'DELETE', id, {})
    load()
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (!weight) return
    const { data: { user } } = await supabase.auth.getUser()
    const now = new Date().toISOString()
    const record: BodyStat = {
      id: crypto.randomUUID(),
      userId: user?.id ?? '',
      statDate: now.slice(0, 10),
      weightKg: Number(weight),
      bodyFatPct: null,
      measurements: {},
      notes: null,
      createdAt: now,
    }
    await db.bodyStats.add(record)
    await queueSync('body_stats', 'INSERT', record.id, record as unknown as Record<string, unknown>)
    setWeight('')
    setShowForm(false)
    load()
  }

  const chartData = stats.filter((s) => s.weightKg).map((s) => ({
    date: s.statDate.slice(5),
    weight: s.weightKg,
  }))

  const first = stats.find((s) => s.weightKg)?.weightKg
  const last = stats.filter((s) => s.weightKg).at(-1)?.weightKg
  const delta = first && last ? (last - first).toFixed(1) : null

  return (
    <div className="space-y-4">
      {chartData.length >= 2 ? (
        <Card>
          <div className="flex items-center justify-between mb-2">
            <p className="text-xs text-text-muted uppercase tracking-wider font-medium">Body Weight</p>
            {delta && <p className="text-sm font-mono text-brand-400">{Number(delta) > 0 ? '+' : ''}{delta} kg</p>}
          </div>
          <ResponsiveContainer width="100%" height={160}>
            <LineChart data={chartData}>
              <XAxis dataKey="date" tick={{ fontSize: 10, fill: '#5A5A7A' }} axisLine={false} tickLine={false} />
              <YAxis domain={['dataMin - 1', 'dataMax + 1']} tick={{ fontSize: 10, fill: '#5A5A7A' }} axisLine={false} tickLine={false} width={35} />
              <Tooltip contentStyle={{ background: '#17171F', border: '1px solid #2A2A38', borderRadius: 8, fontSize: 12 }} />
              <Line type="monotone" dataKey="weight" stroke="#6C63FF" strokeWidth={2} dot={{ r: 3, fill: '#6C63FF' }} />
            </LineChart>
          </ResponsiveContainer>
        </Card>
      ) : (
        <Card variant="flat" className="text-center py-8">
          <p className="text-sm text-text-muted">Log at least 2 entries to see a chart</p>
        </Card>
      )}

      {showForm ? (
        <form onSubmit={handleSubmit} className="flex gap-2">
          <Input type="number" step="0.1" placeholder="Weight (kg)" value={weight} onChange={(e) => setWeight(e.target.value)} required className="flex-1" />
          <Button type="submit" className="!w-auto !px-4 !h-12">Save</Button>
        </form>
      ) : (
        <Button variant="secondary" onClick={() => setShowForm(true)}>+ Log Weight</Button>
      )}

      {/* Recent entries */}
      {stats.length > 0 && (
        <div className="space-y-1">
          {stats.slice(-5).reverse().map((s) => (
            <div key={s.id} className="flex justify-between items-center text-sm px-1 py-1.5">
              <span className="text-text-muted">{s.statDate}</span>
              <div className="flex items-center gap-3">
                <span className="font-mono">{s.weightKg} kg</span>
                <button onClick={() => handleDelete(s.id)} className="text-text-muted text-xs hover:text-red-400">✕</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
