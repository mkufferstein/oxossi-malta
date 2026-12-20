<script lang="ts">
  import {
    locale,
  } from '$lib/locale/index.js'

  import {
    locationsReducer,
  } from '$lib/component/location/index.js'

  import type {
    LocationRawData,
  } from '$lib/component/location/index.js'

  import DayCard from './day-card.svelte'

  import {
    daysReducer,
    noticesDayReducer,
    noticesTrainingReducer,
    prepareTrainingsReducer,
    typesReducer,
  } from './helper/index.js'

  import type {
    DayRawData,
    NoticeRawData,
    Training,
    TypeRawData,
  } from './types.js'
  
  import './training.css'

  const {
    daysData,
    locationData,
    noticeData,
    trainingData,
    typeData,
  } = $props()

  const days: string[] = $derived(daysData.map((day: DayRawData) => day?.data?.name?.[locale.get()] ?? ''))

  let daysMapped: { [key: string]: DayRawData } = $derived(daysData.reduce(daysReducer,{})),
    locationsMapped: { [key: string]: LocationRawData } = $derived(locationData.reduce(locationsReducer,{})),
    trainingNotices: { [key: string]: NoticeRawData[] } = $derived(noticeData.reduce(noticesTrainingReducer, {})),
    typesMapped: { [key: string]: TypeRawData } = $derived(typeData.reduce(typesReducer, {}))

  const trainingReducer = $derived(prepareTrainingsReducer(
    days,
    daysMapped,
    locationsMapped,
    trainingNotices,
    typesMapped
  ))

  let byDay: { [key: string]: Training[] } = $derived(trainingData.reduce(trainingReducer, {})),
    noticesByDay = $derived(noticeData.reduce(noticesDayReducer, {}))

  // $inspect('BD', byDay)
  // $inspect('TN', trainingNotices)
  // $inspect('NM', noticesMapped)
</script>
<div class="trainingContainer">
  {#each days as day, index}
    {#if byDay[day]}
      <DayCard {day} trainings={byDay[day]} notices={noticesByDay?.[index]} />
    {/if}
  {/each}
</div>