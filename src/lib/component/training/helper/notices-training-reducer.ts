import type {
  NoticeRawData,
} from '../types.js'

export function noticesTrainingReducer (
  aggregator: { [key: string]: NoticeRawData[] },
  currentNotice: NoticeRawData
) : { [key: string]: NoticeRawData[] }
{
  if (!currentNotice
    || !currentNotice?.data?.trainings?.iv
    || currentNotice?.data?.trainings?.iv.length === 0
  ) {
    return aggregator
  }
  
  currentNotice.data.trainings.iv.forEach(trainingId => {
    if (!aggregator[trainingId]) {
      aggregator[trainingId] = [];
    }
    aggregator[trainingId].push(currentNotice);
  })
  
  return aggregator;
}