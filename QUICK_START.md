# Quick Start Guide - Dynamic Features

## What's New

Your Oxygen Watch Pro is now fully dynamic with:
- ✅ **Real-time data monitoring** - Live oxygen level tracking
- ✅ **Automatic alerts** - Triggered based on thresholds
- ✅ **Data persistence** - All readings saved to Firestore
- ✅ **Role-based dashboards** - Personalized data views
- ✅ **Interactive forms** - Record and manage cylinder readings

## Setup Steps

### 1. Configure Firebase Credentials

Create `.env.local` in your project root (same level as `package.json`):

```bash
VITE_FIREBASE_API_KEY=your_key_here
VITE_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your-project-id
VITE_FIREBASE_STORAGE_BUCKET=your-project.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=123456789
VITE_FIREBASE_APP_ID=1:123456789:web:abcdef123456
VITE_FIREBASE_DATABASE_URL=https://your-project.firebaseio.com
```

Get these values from [Firebase Console](https://console.firebase.google.com) → Project Settings → General → Your apps

### 2. Set Up Firestore Collections

In Firebase Console, create these collections:

1. **readings** - Oxygen level measurements
2. **cylinders** - Cylinder inventory
3. **alerts** - System alerts

Keep collections empty initially - data will be created when you use the app.

### 3. Set Up Firestore Security Rules

Replace rules in Firebase Console (Firestore → Rules):

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Allow authenticated users to read/write their facility data
    match /readings/{document=**} {
      allow read: if request.auth != null;
      allow create: if request.auth != null;
    }
    
    match /cylinders/{document=**} {
      allow read: if request.auth != null;
      allow write: if request.auth != null;
    }
    
    match /alerts/{document=**} {
      allow read: if request.auth != null;
      allow create: if request.auth != null;
      allow update: if request.auth != null;
    }
  }
}
```

### 4. Install Dependencies (if needed)

```bash
npm install
# or
bun install
```

All required packages are already in `package.json`:
- `firebase` - Already configured
- `zod` - Form validation
- `@tanstack/react-query` - Data fetching
- `recharts` - Charts
- `sonner` - Notifications

### 5. Start the Dev Server

```bash
npm run dev
```

Visit `http://localhost:5173`

## Key Files Created

```
src/
├── services/
│   ├── firebase.ts              # Firebase initialization
│   ├── oxygenService.ts         # Database operations
│   └── monitoringService.ts     # Alert monitoring
├── hooks/
│   ├── useOxygenData.ts         # React Query hooks
│   └── useMonitoring.ts         # Monitoring hook
├── components/
│   ├── AlertSystem.tsx          # Alert display
│   └── OxygenReadingForm.tsx    # Data entry form
├── lib/
│   └── oxygenUtils.ts           # Helper functions
└── pages/
    └── Dashboard.tsx            # Updated with live data

DYNAMIC_IMPLEMENTATION_GUIDE.md  # Detailed documentation
QUICK_START.md                   # This file
```

## Using the Dashboard

### Adding a Reading

1. Click **"Add Reading"** button
2. Select cylinder
3. Enter oxygen level (0-100%)
4. Enter pressure (PSI)
5. Add optional notes
6. Submit

**Note:** If level is below thresholds, an alert is automatically created!

### Monitoring

The dashboard automatically:
- Updates every 5-15 seconds with real-time data
- Creates alerts for critical/warning levels
- Shows unread alerts with toast notifications
- Displays cylinder status and statistics

### Filtering

1. Click **"Filters"** button
2. Select a ward (ICU, Emergency, Surgery, Pediatrics)
3. Click **"Apply"**

## Common Tasks

### View All Alerts
```typescript
import { useAlerts } from "@/hooks/useOxygenData"

const Dashboard = () => {
  const { data: alerts } = useAlerts(facilityId)
  return <div>{alerts.map(alert => ...)}</div>
}
```

### Add Oxygen Reading Programmatically
```typescript
import { useAddReading } from "@/hooks/useOxygenData"

const { mutate: addReading } = useAddReading()

addReading({
  cylinderId: "cyl-123",
  oxygenLevelPercentage: 85,
  pressurePsi: 2100,
  status: "normal",
  facilityId: hospital.id
})
```

### Export Readings to CSV
```typescript
import { exportReadingsToCSV } from "@/lib/oxygenUtils"

const readings = [...]
exportReadingsToCSV(readings, "oxygen-readings.csv")
```

## Customizing Alert Thresholds

In `Dashboard.tsx`:
```typescript
useOxygenMonitoring(facilityId, {
  criticalLevel: 20,    // Alert when below 20%
  warningLevel: 50,     // Alert when below 50%
})
```

## Troubleshooting

### Dashboard shows "No data available"
- ✓ Check `.env.local` credentials
- ✓ Ensure hospital.id is set
- ✓ Verify Firestore collections exist
- ✓ Check browser console for errors

### Forms not working
- ✓ Verify cylinders exist in database
- ✓ Check Firestore write permissions
- ✓ Ensure Firebase auth is working

### Alerts not appearing
- ✓ Add a reading with level < 50%
- ✓ Check monitoring hook is initialized
- ✓ Verify alerts collection exists in Firestore

### Real-time updates not working
- ✓ Check network connection
- ✓ Verify Firestore security rules
- ✓ Look for Firestore listener errors in console

## Next Steps

1. **Configure more wards** as needed
2. **Set up email alerts** for critical readings
3. **Add user management** for different roles
4. **Create reports** from historical data
5. **Integrate SMS alerts** for critical events
6. **Set up data backups**

## Support Files

- `DYNAMIC_IMPLEMENTATION_GUIDE.md` - Detailed technical documentation
- `src/services/oxygenService.ts` - See all available functions
- `src/hooks/useOxygenData.ts` - React Query hooks
- `src/lib/oxygenUtils.ts` - Utility functions

## Test with Mock Data

```typescript
import { generateMockReadings } from "@/lib/oxygenUtils"

const mockReadings = generateMockReadings("cyl-123", "facility-1", 50)
```

## Performance Tips

- Use `limit()` when fetching large datasets
- Filter by facility first, then by other criteria
- Unsubscribe from listeners when components unmount (hooks handle this automatically)
- Use React Query's caching (automatic)

## Security Notes

- Always run production Firestore rules
- Use environment variables for credentials
- Implement role-based access control
- Audit alert creation and modifications
- Regular backup of Firestore data

---

**Happy monitoring! 🚀**

For detailed API documentation, see `DYNAMIC_IMPLEMENTATION_GUIDE.md`
