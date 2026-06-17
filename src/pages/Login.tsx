import { useState, type FormEvent } from 'react'
import { Button, Input } from '@/components/ui'

interface LoginPageProps {
  onLogin: (email: string, password: string) => Promise<{ error: { message: string } | null }>
  onSignup: (email: string, password: string) => Promise<{ error: { message: string } | null }>
}

export default function LoginPage({ onLogin, onSignup }: LoginPageProps) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [isSignup, setIsSignup] = useState(false)
  const [confirmationSent, setConfirmationSent] = useState(false)

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    if (isSignup) {
      const { error } = await onSignup(email, password)
      if (error) setError(error.message)
      else setConfirmationSent(true)
    } else {
      const { error } = await onLogin(email, password)
      if (error) setError(error.message)
    }
    setLoading(false)
  }

  if (confirmationSent) {
    return (
      <div className="min-h-screen bg-surface-900 flex items-center justify-center px-6">
        <div className="w-full max-w-sm text-center space-y-4">
          <h1 className="text-3xl font-bold text-brand-500">Forma</h1>
          <div className="bg-surface-800 border border-surface-600 rounded-2xl p-6 space-y-3">
            <p className="text-lg font-semibold text-text-primary">Check your email ✉️</p>
            <p className="text-sm text-text-secondary">We've sent a confirmation link to <span className="text-text-primary font-medium">{email}</span></p>
            <p className="text-xs text-text-muted">Click the link in the email to activate your account, then come back here to sign in.</p>
          </div>
          <button onClick={() => { setConfirmationSent(false); setIsSignup(false) }} className="text-sm text-brand-400">Back to Sign in</button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-surface-900 flex items-center justify-center px-6">
      <form onSubmit={handleSubmit} className="w-full max-w-sm space-y-6">
        <div className="text-center">
          <h1 className="text-3xl font-bold text-brand-500">Forma</h1>
          <p className="text-text-secondary mt-2 text-sm">Your personal fitness companion</p>
        </div>

        <div className="space-y-4">
          <Input type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} required autoComplete="email" />
          <Input type="password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} required autoComplete={isSignup ? 'new-password' : 'current-password'} />
        </div>

        {error && <p className="text-red-400 text-sm text-center">{error}</p>}

        <Button type="submit" disabled={loading}>
          {loading ? (isSignup ? 'Creating account...' : 'Signing in...') : (isSignup ? 'Create Account' : 'Sign in')}
        </Button>

        <button type="button" onClick={() => { setIsSignup(!isSignup); setError('') }} className="w-full text-center text-sm text-text-muted">
          {isSignup ? 'Already have an account? Sign in' : "Don't have an account? Sign up"}
        </button>
      </form>
    </div>
  )
}
