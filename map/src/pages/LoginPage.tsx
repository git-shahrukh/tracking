import { Eye, EyeOff, LockKeyhole, Mail, MapPinned, ShieldCheck } from 'lucide-react'
import { FormEvent, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { getDemoCredentials, login } from '../services/authService'

export function LoginPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const [identifier, setIdentifier] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [touched, setTouched] = useState(false)
  const demo = getDemoCredentials()

  const submit = async (event: FormEvent) => {
    event.preventDefault()
    setTouched(true)
    if (!identifier.trim() || !password) {
      setError('Enter your email and password to continue.')
      return
    }
    setLoading(true)
    setError(null)
    try {
      await login({ identifier, password })
      const destination = (location.state as { from?: string } | null)?.from || '/dashboard'
      navigate(destination, { replace: true })
    } catch (loginError) {
      setError(loginError instanceof Error ? loginError.message : 'Unable to sign in.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="login-page">
      <section className="login-brand-panel">
        <div className="login-brand"><span className="login-brand-mark"><MapPinned size={22} /></span><div><strong>Tracking App</strong><small>Location operations platform</small></div></div>
        <div className="login-intro"><span className="login-kicker">Admin workspace</span><h1>Keep every movement<br /><em>in view.</em></h1><p>Review field activity, trace historical routes, and make location data easier to act on.</p></div>
        <div className="login-panel-footer"><span className="security-note"><ShieldCheck size={15} /> Secure admin access</span><span>v0.1 prototype</span></div>
      </section>
      <section className="login-form-panel">
        <div className="login-form-wrap">
          <div className="login-heading"><span className="login-kicker">Welcome back</span><h2>Admin Login</h2><p>Sign in to access your operations dashboard.</p></div>
          <form className="login-form" onSubmit={submit} noValidate>
            <div className="login-field"><label htmlFor="identifier">Email or username</label><div className={`login-input ${touched && !identifier.trim() ? 'invalid' : ''}`}><Mail size={17} /><input id="identifier" type="email" autoComplete="username" value={identifier} onChange={(event) => { setIdentifier(event.target.value); setError(null) }} placeholder="admin@example.com" /></div></div>
            <div className="login-field"><label htmlFor="password">Password</label><div className={`login-input ${touched && !password ? 'invalid' : ''}`}><LockKeyhole size={17} /><input id="password" type={showPassword ? 'text' : 'password'} autoComplete="current-password" value={password} onChange={(event) => { setPassword(event.target.value); setError(null) }} placeholder="Enter your password" /><button type="button" className="password-toggle" onClick={() => setShowPassword((value) => !value)} aria-label={showPassword ? 'Hide password' : 'Show password'}>{showPassword ? <EyeOff size={17} /> : <Eye size={17} />}</button></div></div>
            {error && <div className="login-error" role="alert"><span>!</span>{error}</div>}
            <button type="submit" className="login-submit" disabled={loading}>{loading ? 'Signing in…' : 'Sign in to dashboard'}<span>→</span></button>
          </form>
          <div className="demo-credentials"><div><span className="demo-label">Development access</span><p>Use the temporary demo credentials below.</p></div><div className="demo-row"><span>Email</span><code>{demo.identifier}</code></div><div className="demo-row"><span>Password</span><code>{demo.password}</code></div></div>
          <p className="login-disclaimer">Mock authentication is for development only and is not production security.</p>
        </div>
      </section>
    </main>
  )
}
