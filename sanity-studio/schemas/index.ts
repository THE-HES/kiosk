import kioskSettings from './kioskSettings'
import programGroup from './programGroup'
import serviceGroup from './serviceGroup'
import event from './event'
import calendarEntry from './calendarEntry'
import kioskAnalytics from './kioskAnalytics'

// Shared inner object types — referenced from program/service group schemas
import programItem from './programItem'

export const schemaTypes = [
  // Settings (singleton)
  kioskSettings,
  // Content
  programGroup,
  serviceGroup,
  event,
  calendarEntry,
  // Object types
  programItem,
  // Analytics
  kioskAnalytics,
]
