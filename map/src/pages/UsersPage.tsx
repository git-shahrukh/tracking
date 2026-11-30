import { ArrowRight, ChevronLeft, ChevronRight, Eye, Filter, Mail, MapPinned, Search, UserRound, X } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { getUsers } from '../services/userService'
import type { User } from '../types/tracking'
import { formatDateTime } from '../utils/dateUtils'

type UserStatus = 'Active' | 'Away' | 'Offline'

function statusFor(index: number): UserStatus { return index < 5 ? 'Active' : index < 7 ? 'Away' : 'Offline' }
function lastActive(index: number) { return new Date(Date.now() - (index * 18 + 4) * 60000).toISOString() }

export function UsersPage() {
  const navigate = useNavigate()
  const [users, setUsers] = useState<User[]>([])
  const [query, setQuery] = useState('')
  const [status, setStatus] = useState('all')
  const [page, setPage] = useState(1)
  const [selected, setSelected] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)
  const perPage = 5

  useEffect(() => { getUsers().then(setUsers).finally(() => setLoading(false)) }, [])
  const rows = useMemo(() => users.map((user, index) => ({ user, status: statusFor(index), lastActive: lastActive(index), index })).filter(({ user, status: userStatus }) => `${user.name} ${user.email} ${user.id}`.toLowerCase().includes(query.toLowerCase()) && (status === 'all' || userStatus === status)), [users, query, status])
  const pageCount = Math.max(1, Math.ceil(rows.length / perPage))
  const visibleRows = rows.slice((page - 1) * perPage, page * perPage)
  const setFilter = (value: string) => { setStatus(value); setPage(1) }

  return (
    <div className="module-page users-page"><div className="page-toolbar"><div><span className="dashboard-kicker">Directory</span><h2>Users</h2><p>Review field team accounts and their latest activity.</p></div><span className="module-count">{users.length} users</span></div>
      <section className="table-panel"><div className="table-toolbar"><div className="table-search"><Search size={16} /><input aria-label="Search users" placeholder="Search by name, email or ID" value={query} onChange={(event) => { setQuery(event.target.value); setPage(1) }} /></div><div className="table-filter"><Filter size={15} /><select aria-label="Filter users by status" value={status} onChange={(event) => setFilter(event.target.value)}><option value="all">All statuses</option><option value="Active">Active</option><option value="Away">Away</option><option value="Offline">Offline</option></select></div></div><div className="table-scroll"><table className="data-table"><thead><tr><th>User</th><th>User ID</th><th>Status</th><th>Last active</th><th>Actions</th></tr></thead><tbody>{loading && <tr><td colSpan={5} className="table-empty">Loading users…</td></tr>}{!loading && visibleRows.map(({ user, status: userStatus, lastActive: activeAt }) => <tr key={user.id}><td><div className="table-user"><span className="table-avatar">{user.name.charAt(0)}</span><span><strong>{user.name}</strong><small>{user.email}</small></span></div></td><td><code>{user.id}</code></td><td><span className={`status-pill ${userStatus.toLowerCase()}`}><i />{userStatus}</span></td><td>{formatDateTime(activeAt)}</td><td><div className="row-actions"><button type="button" title="View user details" onClick={() => setSelected(user)}><Eye size={15} /></button><button type="button" title="View tracking history" onClick={() => navigate('/history')}><MapPinned size={15} /></button></div></td></tr>)}{!loading && !visibleRows.length && <tr><td colSpan={5} className="table-empty"><UserRound size={20} /> No users match your filters.</td></tr>}</tbody></table></div><div className="table-footer"><span>Showing {rows.length ? (page - 1) * perPage + 1 : 0}–{Math.min(page * perPage, rows.length)} of {rows.length}</span><div className="pagination"><button type="button" disabled={page === 1} onClick={() => setPage((value) => value - 1)} aria-label="Previous page"><ChevronLeft size={15} /></button><span>Page {page} of {pageCount}</span><button type="button" disabled={page >= pageCount} onClick={() => setPage((value) => value + 1)} aria-label="Next page"><ChevronRight size={15} /></button></div></div></section>
      <div className="module-footnote">User creation, deletion, and modification are intentionally unavailable until the backend service is connected.</div>
      {selected && <div className="detail-drawer-backdrop" onClick={() => setSelected(null)}><aside className="detail-drawer" onClick={(event) => event.stopPropagation()}><div className="drawer-heading"><div><span className="table-avatar large">{selected.name.charAt(0)}</span><div><h3>{selected.name}</h3><span>{selected.id}</span></div></div><button type="button" onClick={() => setSelected(null)} aria-label="Close user details"><X size={18} /></button></div><div className="drawer-info"><div><small>Email</small><strong><Mail size={14} /> {selected.email}</strong></div><div><small>Status</small><strong><span className="status-pill active"><i /> Active</span></strong></div><div><small>Workspace role</small><strong>Field team member</strong></div></div><button type="button" className="drawer-primary" onClick={() => { setSelected(null); navigate('/history') }}>View tracking history <ArrowRight size={15} /></button></aside></div>}
    </div>
  )
}
