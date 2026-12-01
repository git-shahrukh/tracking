import { Check, ChevronDown, Search, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import type { User } from '../../types/tracking'

interface UserSelectProps {
  users: User[]
  selectedIds: string[]
  onChange: (ids: string[]) => void
}

export function UserSelect({ users, selectedIds, onChange }: UserSelectProps) {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const wrapperRef = useRef<HTMLDivElement>(null)
  const selectedUsers = users.filter((user) => selectedIds.includes(user.id))
  const filteredUsers = users.filter((user) => `${user.name} ${user.id}`.toLowerCase().includes(query.toLowerCase()))

  useEffect(() => {
    const handler = (event: MouseEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  const toggle = (id: string) => onChange(selectedIds.includes(id) ? selectedIds.filter((value) => value !== id) : [...selectedIds, id])

  return (
    <div className="field user-select" ref={wrapperRef}>
      <label htmlFor="user-trigger">Users</label>
      <button id="user-trigger" type="button" className="select-trigger" onClick={() => setOpen((value) => !value)} aria-expanded={open}>
        <span>{selectedIds.length ? `${selectedIds.length} user${selectedIds.length > 1 ? 's' : ''} selected` : 'Select users'}</span>
        <ChevronDown size={16} />
      </button>
      {selectedUsers.length > 0 && (
        <div className="selected-chips">
          {selectedUsers.map((user) => (
            <span className="chip" key={user.id}>
              {user.name}
              <button type="button" onClick={() => toggle(user.id)} aria-label={`Remove ${user.name}`}><X size={13} /></button>
            </span>
          ))}
        </div>
      )}
      {open && (
        <div className="select-menu">
          <div className="search-box"><Search size={15} /><input autoFocus value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search by name or ID" /></div>
          <div className="menu-actions">
            <button type="button" onClick={() => onChange(users.map((user) => user.id))}>Select all</button>
            <button type="button" onClick={() => onChange([])}>Clear all</button>
          </div>
          <div className="user-options">
            {filteredUsers.map((user) => (
              <button type="button" className="user-option" key={user.id} onClick={() => toggle(user.id)}>
                <span className={`checkbox ${selectedIds.includes(user.id) ? 'checked' : ''}`}>{selectedIds.includes(user.id) && <Check size={13} />}</span>
                <span className="option-copy"><strong>{user.name}</strong><small>{user.id}</small></span>
              </button>
            ))}
            {!filteredUsers.length && <p className="empty-option">No users match this search.</p>}
          </div>
        </div>
      )}
    </div>
  )
}
