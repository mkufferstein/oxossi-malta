import type {
  LocationRawData,
} from '../types.js'

export function locationsReducer (aggregator: {[key: string] : LocationRawData}, currentLocation: LocationRawData) {
  const id = currentLocation?.id
  aggregator[id] = currentLocation
  return aggregator
}