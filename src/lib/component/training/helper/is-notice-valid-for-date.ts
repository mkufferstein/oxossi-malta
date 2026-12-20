import type {
  NoticeRawData,
} from '../types.js'

export function isNoticeValidForDate (notice: NoticeRawData, date: Date): boolean {
  if (!notice?.data?.validFrom?.iv || !notice?.data?.validUntil?.iv) {
    return false;
  }
  
  const validFrom = new Date(notice.data.validFrom.iv);
  const validUntil = new Date(notice.data.validUntil.iv);
  
  return date >= validFrom && date <= validUntil;
}