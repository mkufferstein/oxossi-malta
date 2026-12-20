import type {
  NoticeRawData,
} from '../types.js'

export function noticesDayReducer (
  aggregator: { [key: string]: NoticeRawData[] },
  currentNotice: NoticeRawData
) : { [key: string]: NoticeRawData[] }
{
  if (!currentNotice
    || ( currentNotice?.data?.trainings?.iv
      && currentNotice?.data?.trainings?.iv.length > 0)
    || !currentNotice?.data?.validFrom?.iv 
    || !currentNotice?.data?.validUntil?.iv 
  ) {
    return aggregator
  }
  
  const validFrom = new Date(currentNotice?.data?.validFrom?.iv)
  const validUntil = new Date(currentNotice?.data?.validUntil?.iv)
  const currentDate = new Date(validFrom)
  
  while (currentDate <= validUntil) {
    const dayIndex = (currentDate.getDay() + 6) % 7
    
    if (!aggregator[dayIndex]) {
      aggregator[dayIndex] = [];
    }
    
    aggregator[dayIndex].push(currentNotice)
    currentDate.setDate(currentDate.getDate() + 1)
  }
  
  return aggregator;
}