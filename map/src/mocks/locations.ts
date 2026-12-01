import type { LocationRecord } from '../types/tracking'

const colors = [
  { lat: 15.4989, lng: 73.8278 },
  { lat: 15.4909, lng: 73.8273 },
  { lat: 15.5072, lng: 73.81 },
]

function dateKey(daysAgo: number) {
  const date = new Date()
  date.setHours(0, 0, 0, 0)
  date.setDate(date.getDate() - daysAgo)
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
}

function record(
  userId: string,
  daysAgo: number,
  hour: number,
  minute: number,
  offsetLat: number,
  offsetLng: number,
  index: number,
  speed = 24,
  accuracy = 8,
  sessionSuffix = 'AM',
): LocationRecord {
  return {
    id: `${userId}-${daysAgo}-${index}`,
    userId,
    latitude: Number((15.4989 + offsetLat).toFixed(6)),
    longitude: Number((73.8278 + offsetLng).toFixed(6)),
    timestamp: `${dateKey(daysAgo)}T${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}:00+05:30`,
    sessionId: `${userId}-${dateKey(daysAgo)}-${sessionSuffix}`,
    speed,
    accuracy,
  }
}

function makeRoute(userId: string, daysAgo: number, start: { lat: number; lng: number }, shift = 0) {
  const points = [
    [start.lat, start.lng],
    [start.lat + 0.0046 + shift, start.lng + 0.0018],
    [start.lat + 0.009, start.lng - 0.0007],
    [start.lat + 0.0124, start.lng + 0.0047 + shift],
    [start.lat + 0.008, start.lng + 0.009],
    [start.lat + 0.003, start.lng + 0.007],
  ]

  return points.map(([lat, lng], index) => record(
    userId,
    daysAgo,
    8 + Math.floor(index / 3) * 2,
    10 + (index % 3) * 18,
    lat - 15.4989,
    lng - 73.8278,
    index,
    18 + index * 3,
  ))
}

const generated = [
  ...[0, 1, 3, 6, 12].flatMap((daysAgo, dayIndex) => makeRoute('USR-1042', daysAgo, colors[0], dayIndex % 2 ? 0.001 : 0)),
  ...[0, 2, 4, 8].flatMap((daysAgo, dayIndex) => makeRoute('USR-1188', daysAgo, colors[1], dayIndex % 2 ? -0.001 : 0)),
  ...[1, 5, 10].flatMap((daysAgo, dayIndex) => makeRoute('USR-1224', daysAgo, colors[2], dayIndex % 2 ? 0.0015 : 0)),
  ...makeRoute('USR-1379', 0, { lat: 15.477, lng: 73.824 }, -0.001),
  ...makeRoute('USR-1450', 1, { lat: 15.503, lng: 73.84 }, 0.002),
]

// A second afternoon session makes the gap segmentation visible in the demo.
generated.push(
  record('USR-1042', 0, 17, 5, 0.029, 0.018, 20, 31, 11, 'PM'),
  record('USR-1042', 0, 17, 24, 0.034, 0.022, 21, 28, 10, 'PM'),
  record('USR-1042', 0, 17, 43, 0.038, 0.026, 22, 22, 9, 'PM'),
  { ...record('USR-1188', 0, 12, 5, 0.018, 0.013, 30, 24, 8, 'PM'), latitude: 95.2 },
)

export const locationRecords: LocationRecord[] = generated
