# Countdown Timer Feature

## Overview

Added real-time countdown timers to election cards and pages, showing time remaining until elections start (for upcoming elections) or end (for active elections).

## Features

### **Dynamic Countdown Display**

- **For Upcoming Elections**: Shows countdown to start time
- **For Active Elections**: Shows countdown to end time
- **For Finished Elections**: No countdown shown

### **Visual Indicators**

The timer changes color based on urgency:

- **Blue** (Default): More than 24 hours remaining
- **Orange** (Urgent): Less than 24 hours remaining
- **Red** (Critical): Less than 1 hour remaining

### **Time Breakdown**

Displays:

- **Days** (if more than 0 days remaining)
- **Hours**
- **Minutes**
- **Seconds**

All values update in real-time every second.

## Implementation

### **Component Created**

`components/shared/CountdownTimer.tsx`

- Client component with real-time updates
- Auto-cleans interval on unmount
- Conditional rendering based on status
- Color-coded urgency levels

### **Pages Updated**

1. **`/elections`** - Elections listing page
   - Countdown on each election card
   - Shows start time for upcoming
   - Shows end time for active

2. **`/dashboard`** - Voter dashboard
   - Countdown on each election card
   - Same behavior as elections page

3. **`/elections/[id]`** - Election detail page
   - Prominent countdown at top
   - Larger display for better visibility

## Usage

### **Props Interface**

```typescript
interface CountdownTimerProps {
  targetDate: Date; // The date to count down to
  type: "start" | "end"; // Whether counting to start or end
  status: "upcoming" | "active" | "finished"; // Election status
}
```

### **Example Usage**

```tsx
{
  /* For upcoming election */
}
<CountdownTimer
  targetDate={election.startDate}
  type="start"
  status={election.status}
/>;

{
  /* For active election */
}
<CountdownTimer
  targetDate={election.endDate}
  type="end"
  status={election.status}
/>;
```

## Visual States

### **Blue State** (> 24 hours)

```
┌─────────────────────────────────┐
│ 🕐 Starts in                    │
│ ┌───┬───┬───┬───┐              │
│ │ 2 │12 │45 │30 │              │
│ │day│hrs│min│sec│              │
│ └───┴───┴───┴───┘              │
└─────────────────────────────────┘
```

### **Orange State** (< 24 hours)

```
┌─────────────────────────────────┐
│ 🕐 Ends in                      │
│ ┌───┬───┬───┐                  │
│ │ 5 │23 │15 │                  │
│ │hrs│min│sec│                  │
│ └───┴───┴───┘                  │
└─────────────────────────────────┘
```

### **Red State** (< 1 hour)

```
┌─────────────────────────────────┐
│ 🕐 Ends in                      │
│ ┌───┬───┬───┐                  │
│ │45 │12 │08 │                  │
│ │min│min│sec│                  │
│ └───┴───┴───┘                  │
└─────────────────────────────────┘
```

## Behavior

### **Auto-Hide**

- Timer automatically hides when countdown reaches zero
- No need for manual intervention

### **Real-Time Updates**

- Updates every second
- No page refresh required
- Smooth counting animation

### **Performance**

- Uses `setInterval` for updates
- Properly cleans up on component unmount
- Minimal re-render impact

### **Responsive Design**

- Grid layout for time units
- Adapts to container width
- Mobile-friendly display

## Color Coding Logic

```typescript
const isUrgent = timeLeft.total < 24 * 60 * 60 * 1000; // < 24 hours
const isCritical = timeLeft.total < 60 * 60 * 1000; // < 1 hour

// Blue: Normal (> 24h)
// Orange: Urgent (< 24h)
// Red: Critical (< 1h)
```

## Files Modified

### **New Files**

- `components/shared/CountdownTimer.tsx` - Countdown component

### **Updated Files**

- `app/elections/page.tsx` - Added countdown to election cards
- `app/dashboard/page.tsx` - Added countdown to dashboard cards
- `app/elections/[id]/page.tsx` - Added countdown to detail page

## Benefits

✅ **Better User Experience**: Users can see exactly when elections start/end  
✅ **Visual Urgency**: Color coding helps users prioritize  
✅ **Real-Time**: No refresh needed, always accurate  
✅ **Consistent**: Same countdown across all pages  
✅ **Responsive**: Works on all screen sizes  
✅ **Accessible**: Clear labels and time units

## Future Enhancements

Possible improvements:

- Sound notification when timer reaches zero
- Browser notification for critical time
- Different countdown formats (compact vs. expanded)
- Timezone support for international elections
- Custom urgency thresholds per election

---

**Implementation Date**: March 7, 2026  
**Status**: ✅ Complete and Active
