# Dynamic Oxygen Watch Pro Implementation Guide

## Overview

Your Oxygen Watch Pro application is now fully dynamic with real-time monitoring, automatic alerts, and data persistence. Here's how everything works together:

## Architecture

### 1. **Firebase Services** (`src/services/firebase.ts`)
- Initializes Firebase with your project configuration
- Exports instances: `auth`, `db` (Firestore), `rtdb` (Realtime DB), `storage`

**Setup:**
```bash
# Add your Firebase credentials to .env.local
VITE_FIREBASE_API_KEY=your_api_key
VITE_FIREBASE_AUTH_DOMAIN=your_auth_domain
VITE_FIREBASE_PROJECT_ID=your_project_id
VITE_FIREBASE_STORAGE_BUCKET=your_bucket
VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
VITE_FIREBASE_APP_ID=your_app_id
VITE_FIREBASE_DATABASE_URL=your_database_url
```

### 2. **Oxygen Service** (`src/services/oxygenService.ts`)
Core data operations with real-time subscriptions.

**Key Functions:**
- `addOxygenReading(reading)` - Record new oxygen level
- `getOxygenReadings(facilityId)` - Fetch readings (stored)
- `subscribeToReadings(facilityId, callback)` - Real-time readings (live updates)
- `getCylinders(facilityId)` - Fetch all cylinders
- `subscribeToCylinders(facilityId, callback)` - Real-time cylinder status
- `createAlert(alert)` - Create new alert
- `getUnreadAlerts(facilityId)` - Fetch unread alerts
- `subscribeToAlerts(facilityId, callback)` - Real-time alerts

**Data Models:**
```typescript
// Oxygen Reading
{
  cylinderId: string
  oxygenLevelPercentage: number (0-100)
  pressurePsi: number
  timestamp: Timestamp
  notes?: string
  status: "normal" | "warning" | "critical"
  facilityId: string
}

// Cylinder
{
  serialNumber: string
  capacityLitres: number
  currentStatus: "active" | "maintenance" | "inactive"
  lastFillDate: Timestamp
  nextMaintenanceDate: Timestamp
  location: string
  currentPressurePsi: number
  facilityId: string
  wardName?: string
}

// Alert
{
  cylinderId: string
  type: "critical" | "warning" | "info"
  message: string
  timestamp: Timestamp
  read: boolean
  facilityId: string
  actionRequired?: boolean
}
```

### 3. **React Query Hooks** (`src/hooks/useOxygenData.ts`)
Manages data fetching and caching with automatic real-time updates.

**Hooks:**
```typescript
// Fetch and subscribe to readings
const { data: readings } = useOxygenReadings(facilityId, cylinderId?)

// Fetch and subscribe to cylinders
const { data: cylinders } = useCylinders(facilityId)

// Fetch and subscribe to alerts
const { data: alerts } = useAlerts(facilityId)

// Get statistics
const { data: stats } = useOxygenStats(facilityId)

// Mutations for creating data
const { mutate: addReading } = useAddReading()
const { mutate: updateCylinder } = useUpdateCylinder()
const { mutate: createAlert } = useCreateAlert()
const { mutate: markAlertAsRead } = useMarkAlertAsRead()
```

### 4. **Monitoring Service** (`src/services/monitoringService.ts`)
Automatically creates alerts based on oxygen thresholds.

**Features:**
- Real-time monitoring of oxygen levels
- Configurable alert thresholds
- Cooldown periods to prevent alert spam (5 min default)
- Automatic alert creation

**Usage:**
```typescript
import { useOxygenMonitoring } from "@/hooks/useMonitoring"

// In your component
useOxygenMonitoring(facilityId, {
  criticalLevel: 20,      // Alert when below 20%
  warningLevel: 50,       // Alert when below 50%
  checkIntervalMs: 5000   // Check every 5 seconds
})
```

### 5. **Components**

#### AlertSystem Component
Displays real-time alerts with toast notifications for critical issues.
```typescript
<AlertSystem facilityId={facilityId} />
```

#### OxygenReadingForm Component
Form to record new oxygen readings with automatic alert creation.
```typescript
<OxygenReadingForm 
  facilityId={facilityId}
  cylinders={cylinders}
  onSuccess={() => setShowForm(false)}
/>
```

## Dashboard Features

### Real-Time Stats
- Total cylinders count
- Active/maintenance/inactive statistics
- Unread alerts display
- Automatic updates every 5-15 seconds

### Live Charts
- **Oxygen Usage Trend**: 7-day average oxygen levels
- **Cylinder Status**: Distribution pie chart (active/maintenance/inactive)
- **Weekly Usage**: Bar chart of cylinder readings per day

### Cylinder Management
- Real-time cylinder status monitoring
- Filterable by ward
- Status indicators (normal/maintenance/inactive)
- Pressure readings

### Alert System
- Real-time alert notifications
- Color-coded by severity (critical/warning/info)
- Toast notifications for critical alerts
- Mark as read functionality

## Integration Examples

### Example 1: Add Oxygen Reading
```typescript
const { mutate: addReading } = useAddReading()

addReading({
  cylinderId: "cyl-123",
  oxygenLevelPercentage: 85,
  pressurePsi: 2100,
  status: "normal",
  facilityId: hospital.id,
  notes: "Regular check"
}, {
  onSuccess: () => {
    toast.success("Reading recorded")
    // Alerts will be auto-created if needed
  }
})
```

### Example 2: Subscribe to Real-Time Alerts
```typescript
import { subscribeToAlerts } from "@/services/oxygenService"

useEffect(() => {
  const unsubscribe = subscribeToAlerts(facilityId, (alerts) => {
    console.log("New alerts:", alerts)
    // Update UI
  })
  return () => unsubscribe()
}, [facilityId])
```

### Example 3: Monitor Equipment
```typescript
import { useCylinders } from "@/hooks/useOxygenData"

const { data: cylinders } = useCylinders(facilityId)

const problematicCylinders = cylinders.filter(c => 
  c.currentStatus !== "active"
)
```

## Database Schema

### Firestore Collections

**readings**
```
facilityId: string
cylinderId: string
oxygenLevelPercentage: number
pressurePsi: number
status: string
timestamp: Timestamp
notes: string
```

**cylinders**
```
facilityId: string
serialNumber: string
capacityLitres: number
currentStatus: string
lastFillDate: Timestamp
nextMaintenanceDate: Timestamp
location: string
currentPressurePsi: number
wardName: string
```

**alerts**
```
facilityId: string
cylinderId: string
type: string
message: string
timestamp: Timestamp
read: boolean
actionRequired: boolean
```

## Performance Optimization

### Query Staleness
- Readings: 5 second stale time, 10 second refetch
- Cylinders: 5 second stale time, 15 second refetch
- Alerts: 1 second stale time, 5 second refetch
- Stats: 30 second stale time, 60 second refetch

### Caching Strategy
- React Query handles automatic caching
- Real-time subscriptions keep data fresh
- Automatic invalidation on mutations

## Environment Variables

Create `.env.local`:
```bash
# Firebase
VITE_FIREBASE_API_KEY=
VITE_FIREBASE_AUTH_DOMAIN=
VITE_FIREBASE_PROJECT_ID=
VITE_FIREBASE_STORAGE_BUCKET=
VITE_FIREBASE_MESSAGING_SENDER_ID=
VITE_FIREBASE_APP_ID=
VITE_FIREBASE_DATABASE_URL=
```

## Troubleshooting

### Issue: No data showing on dashboard
1. Check Firebase credentials in `.env.local`
2. Ensure Firestore collections exist
3. Check browser console for errors
4. Verify `hospital.id` is set in AuthContext

### Issue: Alerts not being created
1. Verify monitoring service is running: `useOxygenMonitoring(facilityId)`
2. Check alert thresholds in hook call
3. Check Firestore permissions allow write to `alerts` collection

### Issue: Real-time updates not working
1. Verify Firestore security rules allow read/write
2. Check network connection
3. Look for Firestore listener errors in console

## Next Steps

1. **Configure Firebase Security Rules** for production
2. **Set up Firestore indexes** for queries with multiple filters
3. **Add user role-based access control**
4. **Implement data export/reporting features**
5. **Add notification services** (email, SMS alerts)
6. **Set up analytics** to track usage patterns

## Support

For issues or questions:
1. Check the browser console for errors
2. Review Firestore security rules
3. Verify Firebase project is active
4. Check network tab for failed queries
