# Centralized Time Provider Migration Guide

## Overview
This migration introduces a centralized time provider utility that fetches time from a time server in Indian timezone instead of relying on system time. This ensures consistent time across all users regardless of their system's time zone or clock accuracy.

## Changes Made

### 1. New TimeProvider Utility (`src/App/utils/timeProvider.js`)
- **Purpose**: Centralized time management with server synchronization
- **Features**:
  - Fetches time from multiple time servers for reliability
  - Maintains sync with Indian timezone (Asia/Kolkata)
  - Automatic periodic sync every 5 minutes
  - Offline fallback with calculated offset
  - Network status awareness

### 2. Core API Methods

#### Basic Time Operations
```javascript
import timeProvider, { now, today, format } from './utils/timeProvider';

// Current time in Indian timezone
const currentTime = now();
const currentDate = today();
const formattedTime = format('YYYY-MM-DD HH:mm:ss');

// Legacy method compatibility
const currentTime2 = timeProvider.now();
```

#### Date Manipulation
```javascript
import { subtract, add, isSame } from './utils/timeProvider';

// Date calculations
const yesterday = subtract(1, 'day');
const nextWeek = add(7, 'days');
const isToday = isSame(someDate, 'day');
```

#### Replacement Patterns

| **Before (System Time)** | **After (TimeProvider)** |
|-------------------------|---------------------------|
| `new Date()` | `now().toDate()` |
| `Date.now()` | `timestamp()` |
| `dayjs()` | `now()` |
| `dayjs().format()` | `format()` |
| `dayjs().subtract()` | `subtract()` |
| `dayjs().isSame()` | `isSame()` |
| `moment()` | `now()` |

### 3. Files Updated

#### Core Utilities
- ✅ `src/App/utils/timeProvider.js` - **NEW** Central time provider
- ✅ `src/App/utils/calculateAge.js` - Updated to use timeProvider
- ✅ `src/App/utils/generateVitalsPdf.js` - Updated date formatting
- ✅ `src/App/utils/generateWritingPadPdf.js` - Updated date formatting
- ✅ `src/App/utils/constants.js` - Updated unique ID generation

#### Context Files
- ✅ `src/context/auth-context.js` - Updated token expiry checks

#### Components (Partially Updated)
- ✅ `src/App/page/PauseEqueue/index.js` - Updated key date operations

### 4. Benefits

1. **Consistent Time**: All users see the same time regardless of system settings
2. **Indian Timezone**: Automatically handles IST without manual conversions
3. **Server Sync**: Periodic synchronization with reliable time servers
4. **Offline Resilience**: Works offline with calculated offset
5. **Network Awareness**: Adapts to connectivity changes
6. **Backward Compatible**: Existing dayjs/moment patterns still work

### 5. Remaining Migration Tasks

The following files still need to be updated to use the centralized time provider:

#### High Priority
- `src/App/page/Billing/index.js` - Multiple date operations
- `src/App/page/OPDRegister/index.js` - Date range filtering
- `src/App/page/Equeue/index.js` - Queue date operations
- `src/App/component/VitalModal/index.js` - Vital date tracking

#### Medium Priority
- `src/App/component/AppointmentModal/` - Appointment scheduling
- `src/App/component/Layout/DashboardLayout/EqueueModal/` - E-queue management
- `src/App/component/PaymentTabComponents/` - Payment date tracking
- `src/App/page/CampaignManagement/` - Campaign scheduling

#### Low Priority
- Various other components with date display/formatting

### 6. Migration Steps for Remaining Files

1. **Add Import**:
```javascript
import timeProvider, { now, today, format, subtract, add } from '../../utils/timeProvider';
```

2. **Replace Patterns**:
```javascript
// Replace dayjs() with now()
const currentTime = now();

// Replace dayjs().format() with format()
const dateString = format('YYYY-MM-DD');

// Replace dayjs().subtract() with subtract()
const lastWeek = subtract(7, 'days');

// Replace dayjs().isSame() with timeProvider methods
const isToday = timeProvider.isSame(someDate, 'day');
```

3. **Test Changes**:
- Verify date operations work correctly
- Check timezone handling
- Ensure sync status is working

### 7. Monitoring and Debugging

#### Check Sync Status
```javascript
import timeProvider from './utils/timeProvider';

const status = timeProvider.getSyncStatus();
console.log('Sync Status:', status);
// Output: { isOnline: true, lastSyncTime: dayjs, serverOffset: 100, timezone: 'Asia/Kolkata' }
```

#### Force Sync
```javascript
await timeProvider.forceSync();
```

### 8. Testing Checklist

- [ ] Dates display correctly in Indian timezone
- [ ] Time operations (add/subtract) work as expected
- [ ] Offline functionality works with calculated offset
- [ ] Automatic sync occurs every 5 minutes when online
- [ ] Network status changes trigger appropriate sync behavior
- [ ] Token expiry calculations use server time
- [ ] PDF generation uses correct server time
- [ ] All existing date functionality remains working

### 9. Rollback Plan

If issues arise, the changes can be rolled back by:
1. Reverting imports to use `dayjs()` directly
2. Replacing timeProvider method calls with original dayjs calls
3. Removing the timeProvider utility

### 10. Performance Considerations

- Time server requests are made every 5 minutes maximum
- Sync only occurs when online
- Minimal memory footprint with singleton pattern
- Cached offset calculations for performance

This migration ensures all time-related operations in the application use synchronized server time in Indian timezone, providing consistency across all users and environments.
