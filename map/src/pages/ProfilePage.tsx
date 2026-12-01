import { Check, Edit3, KeyRound, Mail, Phone, ShieldCheck, UserRound } from 'lucide-react'
import { useEffect, useState } from 'react'
import { getAdminProfile, updateAdminProfile } from '../services/profileService'
import type { AdminProfile } from '../types/admin'

const emptyProfile: AdminProfile = { name: '', email: '', phone: '', role: '', joinedAt: '', timezone: '' }

export function ProfilePage() {
  const [profile, setProfile] = useState<AdminProfile>(emptyProfile)
  const [draft, setDraft] = useState<AdminProfile>(emptyProfile)
  const [editing, setEditing] = useState(false)
  const [saved, setSaved] = useState(false)
  const [loading, setLoading] = useState(true)
  useEffect(() => { getAdminProfile().then((next) => { setProfile(next); setDraft(next) }).finally(() => setLoading(false)) }, [])
  const save = async () => { const next = await updateAdminProfile(draft); setProfile(next); setDraft(next); setEditing(false); setSaved(true); setTimeout(() => setSaved(false), 2200) }

  return (
    <div className="module-page profile-page"><div className="page-toolbar"><div><span className="dashboard-kicker">Account</span><h2>Profile</h2><p>Manage the local admin profile used in this prototype.</p></div>{saved && <span className="saved-badge"><Check size={14} /> Changes saved</span>}</div><div className="profile-layout"><section className="profile-card"><div className="profile-card-top"><span className="profile-large-avatar">A</span><div><h3>{loading ? 'Loading…' : profile.name}</h3><p>{profile.role}</p><span className="profile-status"><i /> Account active</span></div><button type="button" className="edit-profile-button" onClick={() => setEditing((value) => !value)}><Edit3 size={15} /> {editing ? 'Cancel' : 'Edit profile'}</button></div><div className="profile-details"><div className="profile-detail"><span><Mail size={15} /></span><div><small>Email address</small>{editing ? <input value={draft.email} onChange={(event) => setDraft({ ...draft, email: event.target.value })} /> : <strong>{profile.email}</strong>}</div></div><div className="profile-detail"><span><UserRound size={15} /></span><div><small>Full name</small>{editing ? <input value={draft.name} onChange={(event) => setDraft({ ...draft, name: event.target.value })} /> : <strong>{profile.name}</strong>}</div></div><div className="profile-detail"><span><Phone size={15} /></span><div><small>Phone number</small>{editing ? <input value={draft.phone} onChange={(event) => setDraft({ ...draft, phone: event.target.value })} /> : <strong>{profile.phone}</strong>}</div></div><div className="profile-detail"><span><ShieldCheck size={15} /></span><div><small>Role</small><strong>{profile.role}</strong></div></div></div>{editing && <div className="profile-edit-actions"><button type="button" className="button button-secondary" onClick={() => { setDraft(profile); setEditing(false) }}>Cancel</button><button type="button" className="button button-primary" onClick={save}>Save changes</button></div>}</section><aside className="account-card"><div className="account-card-heading"><KeyRound size={17} /><h3>Account information</h3></div><dl><dt>Member since</dt><dd>{profile.joinedAt ? new Intl.DateTimeFormat('en-IN', { dateStyle: 'medium' }).format(new Date(profile.joinedAt)) : '—'}</dd><dt>Timezone</dt><dd>{profile.timezone}</dd><dt>Authentication</dt><dd>Mock session</dd></dl><div className="account-note">Password changes and account modifications require a connected backend and are unavailable in demo mode.</div><button type="button" className="disabled-action" disabled>Change password</button></aside></div><div className="module-footnote">Profile edits are stored in local mock state for this session only.</div></div>
  )
}
