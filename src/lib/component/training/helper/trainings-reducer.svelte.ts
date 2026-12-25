import {
  locale,
} from '$lib/locale/index.js'

import type {
  LocationMapped,
} from '$lib/component/location/index.js'

import type {
  DaysMapped,
  NoticesMapped,
  Training,
  TrainingRawData,
  TypesMapped,
} from '../types.js'

import {
  isNoticeValidForDate,
} from './is-notice-valid-for-date.js'

export function prepareTrainingsReducer (
  days: string[],
  daysMapped: DaysMapped,
  locationsMapped: LocationMapped,
  trainingNotices: NoticesMapped,
  typesMapped: TypesMapped,
) {
  return (aggregator: {[key: string] : Training[]}, currentTraining: TrainingRawData) =>  {
    const currentDate = new Date()

    // Handle potential undefined values
    const dateValue = currentTraining?.data?.date?.iv,
      repeatsOnValue = currentTraining?.data?.repeatsOn?.iv?.[0],
      locationValue : string = currentTraining?.data?.location?.iv?.[0] ?? '',
      typeValue : string | undefined = currentTraining?.data?.type?.iv?.[0],
      startTimeValue = currentTraining?.data?.startTime?.[locale.get()],
      endTimeValue = currentTraining?.data?.endTime?.[locale.get()],
      titleValue = currentTraining?.data?.title?.[locale.get()]
    
    // Ensure dateValue is valid before creating Date object
    let day: string | undefined = ''
    let trainingDate: Date | undefined = undefined
    
    if (repeatsOnValue) {
      day = daysMapped[repeatsOnValue]?.data?.name?.[locale.get()]
    } else if (dateValue) {
      const date = new Date(dateValue);
      if (!isNaN(date.getTime())) {
        day = days[(date.getDay() + 6) % 7];
        trainingDate = date;
      } else {
        day = 'Incorrect'
      }
    } else {
      day = 'Incorrect'
    }
    
    const typeName = typeValue ? typesMapped[typeValue]?.data?.title?.[locale.get()] : undefined,
      typeDescription = typeValue ? typesMapped[typeValue]?.data?.description?.[locale.get()] : undefined
    
    const currentTrainingData: Training = {
      date: trainingDate,
      id: currentTraining?.id,
      location: locationsMapped[locationValue],
      startOrder: 1500,
      time: `${startTimeValue} - ${endTimeValue}`,
      title: !repeatsOnValue && titleValue || undefined,
      type: typeName || '',
      typeDescription: typeDescription
    }
    // Process notices for this training
    const noticesForTraining = trainingNotices?.[currentTrainingData.id] || [];
    
    // Apply notices that are valid for this training date
    const validNotices = noticesForTraining.filter(notice => {
      if (trainingDate) {
        return isNoticeValidForDate(notice, trainingDate)
      }

      if (!day
        || days.indexOf(day) === -1) {
        return false
      }

      const currentDay = currentDate.getDay(),
        targetDay = days.indexOf(day),
        targetDate = new Date()
      
      targetDate.setDate(currentDate.getDate() + (targetDay - currentDay + 8) % 7)
      return isNoticeValidForDate(notice, targetDate)
    })
    
    if (validNotices.length > 0) {
      // Apply changes from notices to training data
      validNotices.forEach(notice => {
        // Check if the notice has changes (newStartLocation, newStartTime, newEndTime)
        if (notice.data.newLocation?.iv || 
            notice.data.newStartTime?.iv || 
            notice.data.newEndTime?.iv ||
            notice.data.isCancelled?.iv) {
          
          if (notice.data.newLocation?.iv) {
            currentTrainingData.location = locationsMapped[Number(notice.data.newLocation?.iv)]
          }
          if (notice.data.newStartTime?.iv) {
            currentTrainingData.time = `${notice.data.newStartTime.iv} - ${currentTrainingData.time.split(' - ')[1]}`
          }
          if (notice.data.newEndTime?.iv) {
            currentTrainingData.time = `${currentTrainingData.time.split(' - ')[0]} - ${notice.data.newEndTime.iv}`
          }
          if (notice.data.isCancelled?.iv) {
            currentTrainingData.isCancelled = true;
          }
          currentTrainingData.isChanged = true;
        }
      });
    }

    // Handle time parsing safely
    const timeParts = startTimeValue?.split(/[.\s:]/i);
    if (timeParts && timeParts.length >= 2) {
      const [h, m, ap] = timeParts;
      if (ap 
        && ['am', 'pm'].indexOf(ap.toLowerCase()) > -1) {
        let hour: number = +h % 12;
        hour += (ap.toLowerCase() === 'pm')
          ? 12
          : 0;
        (currentTrainingData as any).startOrder = hour * 60 + +m;
      } else {
        (currentTrainingData as any).startOrder = +h * 60 + +m;
      }
    }

    if (!day) {
      return aggregator
    }

    if (!aggregator[day]) {
      aggregator[day] = []
    }
    aggregator[day].push(currentTrainingData)

    aggregator[day].sort((a, b) => (a as any).startOrder - (b as any).startOrder)

    return aggregator
  }
}