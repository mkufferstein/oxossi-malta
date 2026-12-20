import type {
  TypeRawData,
} from '../types'

export function typesReducer (aggregator: {[key: string] : TypeRawData}, currentType: TypeRawData) {
  const id = currentType?.id
  aggregator[id] = currentType
  return aggregator
}