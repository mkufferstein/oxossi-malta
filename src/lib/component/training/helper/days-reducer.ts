import type {
  DayRawData,
} from '../types.js'

export function daysReducer (aggregator: {[key: string] : DayRawData}, currentDay: DayRawData) {
  const id = currentDay?.id
  aggregator[id] = currentDay
  return aggregator
}