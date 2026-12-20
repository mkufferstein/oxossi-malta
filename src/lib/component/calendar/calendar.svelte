<script lang="ts">
  import { locale } from '$lib/locale/index.js'

  import type { CalendarEvent, CalendarProps } from './types.js'

  import {
    getCalendarDays,
    getDaysInMonth,
  } from './helper/index.js'

  import './calendar.css'

  let {
    daysData,
    settings = {},
  } = $props<CalendarProps>()

  console.log(daysData)

  let currentMonth = $state(new Date())
  let selectedDate = $state<Date | null>(null)

  const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
  const dayNames = daysData?.map(day => day?.data?.short?.[locale.get()])

  const daysInMonth = $derived(getDaysInMonth(currentMonth))

  const calendarDays = $derived(getCalendarDays(daysInMonth))

  const eventsByDate = $derived(() => {
    const map = new Map<string, CalendarEvent[]>()
    // for (const event of events) {
    //   const key = event.date.toDateString()
    //   if (!map.has(key)) map.set(key, [])
    //   map.get(key)!.push(event)
    // }
    return map
  })

  const sortedEvents = $derived(() => {
    // return [...events].sort((a, b) => a.date.getTime() - b.date.getTime())
  })

  const groupedEvents = $derived(() => {
    const groups: Record<string, CalendarEvent[]> = {}
    for (const event of sortedEvents) {
      const key = event.date.toDateString()
      if (!groups[key]) groups[key] = []
      groups[key].push(event)
    }
    return groups
  })

  const selectedDayEvents = $derived(() => {
    if (!selectedDate) return []
    return eventsByDate().get(selectedDate.toDateString()) || []
  })

  function prevMonth() {
    currentMonth = new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1, 1)
  }

  function nextMonth() {
    currentMonth = new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 1)
  }

  function goToToday() {
    currentMonth = new Date()
    selectedDate = new Date()
  }

  function selectDay(day: Date) {
    selectedDate = new Date(day.getFullYear(), day.getMonth(), day.getDate())
  }

  function isToday(date: Date): boolean {
    const today = new Date()
    return date.toDateString() === today.toDateString()
  }

  function isSameDay(a: Date, b: Date): boolean {
    return a && a.toDateString
      && b && b.toDateString
      && a.toDateString() === b.toDateString()
  }

  function isSameWeek(a: Date, b: Date): boolean {
    const dateA = new Date(a)
    const dateB = new Date(b)
    // Normalize to Monday (getDay(): 0=Sun, 1=Mon, …, 6=Sat → (d+6)%7: 0=Mon, …, 6=Sun)
    dateA.setDate(dateA.getDate() - (dateA.getDay() + 6) % 7)
    dateB.setDate(dateB.getDate() - (dateB.getDay() + 6) % 7)
    return dateA.toDateString() === dateB.toDateString()
  }

  function formatTime(timeStr: string): string {
    try {
      const [hours, minutes] = timeStr.split(':')
      const date = new Date()
      date.setHours(parseInt(hours), parseInt(minutes))
      return date.toLocaleTimeString(locale.get(), { hour: '2-digit', minute: '2-digit' })
    } catch {
      return timeStr
    }
  }

  function formatDate(date: Date): string {
    return new Intl.DateTimeFormat(locale.get(), {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    }).format(date)
  }

  const t = input => input
</script>

<div class="calendar">
  <!-- Month View -->
  <div class="monthNav">
    <h2>
      {monthNames[currentMonth.getMonth()]} {currentMonth.getFullYear()}
    </h2>
    <button on:click={prevMonth} aria-label={t('calendar.previous')}>
      &#9664;
    </button>
    <button on:click={nextMonth} aria-label={t('calendar.next')}>
      &#9654;
    </button>
  </div>

  <div class="monthGrid">
    {#each dayNames.slice(0, 7) as day}
      <div class="dayHeader">{day}</div>
    {/each}

    {#each calendarDays as day}
      <div
        class="dayCell"
        class:otherMonth={day.getMonth() !== currentMonth.getMonth()}
        class:today={isToday(day)}
        class:thisWeek={isSameWeek(day, new Date())}
        class:selected={isSameDay(day, selectedDate)}
        on:click={() => selectDay(day)}
      >
        <span class="dayNumber">{day.getDate()}</span>
        {#if eventsByDate().has(day.toDateString())}
          <div class="dayEvents">
            {#each eventsByDate().get(day.toDateString())!.slice(0, 3) as event}
              <span class="dayEventLabel">{event.title}</span>
            {/each}
            {#if eventsByDate().get(day.toDateString())!.length > 3}
              <span class="dayEventLabel">+{eventsByDate().get(day.toDateString())!.length - 3}</span>
            {/if}
          </div>
        {/if}
      </div>
    {/each}
  </div>

  {#if selectedDayEvents.length > 0}
    <div class="selectedDayDetail">
      <h3>{formatDate(selectedDate!)}</h3>
      {#each selectedDayEvents as event}
        <div class="agendaEvent">
          <span class="agendaEventTime">{formatTime(event.startTime)} - {formatTime(event.endTime)}</span>
          <div class="agendaEventInfo">
            <p class="agendaEventTitle">{event.title}</p>
            {#if event.description}
              <p class="agendaEventDesc">{event.description}</p>
            {/if}
            {#if event.location}
              <p class="agendaEventLocation">{event.location}</p>
            {/if}
          </div>
        </div>
      {/each}
    </div>
  {/if}

  <!-- Agenda View -->
  <div class="agendaView">
    {#each Object.entries(groupedEvents) as [dateStr, dayEvents]}
      {#if new Date(dateStr).getMonth() === currentMonth.getMonth()}
        <div class="agendaDay">
          <h3 class="agendaDayHeader">
            {formatDate(new Date(dateStr))}
          </h3>
          {#each dayEvents.sort((a, b) => a.startTime.localeCompare(b.startTime)) as event}
            <div class="agendaEvent">
              <span class="agendaEventTime">{formatTime(event.startTime)} - {formatTime(event.endTime)}</span>
              <div class="agendaEventInfo">
                <p class="agendaEventTitle">{event.title}</p>
                {#if event.description}
                  <p class="agendaEventDesc">{event.description}</p>
                {/if}
                {#if event.location}
                  <p class="agendaEventLocation">{event.location}</p>
                {/if}
              </div>
            </div>
          {/each}
        </div>
      {/if}
    {/each}

    {#if Object.keys(groupedEvents).length === 0}
      <p style="text-align: center; color: var(--secondary-color-dark, #666); padding: 2rem 0;">
        {t('calendar.noEvents')}
      </p>
    {/if}
  </div>
</div>
