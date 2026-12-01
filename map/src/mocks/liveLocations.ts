import { users } from './users'
import type { LiveLocation } from '../types/tracking'

const base = [
  [15.4989, 73.8278], [15.4909, 73.8273], [15.5072, 73.81], [15.477, 73.824],
  [15.503, 73.84], [15.482, 73.845], [15.515, 73.818], [15.493, 73.858],
]

export const liveLocations: LiveLocation[] = users.map((user, index) => ({
  userId: user.id,
  latitude: base[index][0],
  longitude: base[index][1],
  status: index < 5 ? 'Online' : 'Offline',
  lastUpdatedAt: new Date(Date.now() - (index < 5 ? index * 3 : 46 + index * 11) * 60000).toISOString(),
  speed: index < 5 ? 18 + index * 4 : undefined,
  sessionId: `${user.id}-${new Date().toISOString().slice(0, 10)}-LIVE`,
}))
