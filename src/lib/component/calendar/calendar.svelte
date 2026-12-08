<script lang="ts">
  import type { CalendarEvent, CalendarProps } from './types.js'
  import './calendar.css'

  let {
    events = [],
    initialMonth = new Date(),
    locale: propLocale = 'en',
  } = $props<CalendarProps>()

  let currentMonth = $state(initialMonth)
  let selectedDate = $state<Date | null>(null)
  let viewMode = $state<'month' | 'agenda'>('month')

  const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
  const dayNames = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']

  const daysInMonth = $derived(() => {
    const year = currentMonth.getFullYear()
    const month = currentMonth.getMonth()
    const firstDay = new Date(year, month, 1)
    const lastDay = new Date(year, month + 1, 0)
    const startDate = new Date(firstDay)
    startDate.setDate(startDate.getDate() - firstDay.getDay())
    const endDate = new Date(lastDay)
    endDate.setDate(endDate.getDate() + (6 - lastDay.getDay()))
    return { startDate, endDate, year, month }
  })

  const calendarDays = $derived(() => {
    const { startDate, endDate } = daysInMonth()
    const days = []
    const current = new Date(startDate)
    while (current <= endDate) {
      days.push(new Date(current))
      current.setDate(current.getDate() + 1)
    }
    return days
  })

  const eventsByDate = $derived(() => {
    const map = new Map<string, CalendarEvent[]>()
    for (const event of events) {
      const key = event.date.toDateString()
      if (!map.has(key)) map.set(key, [])
      map.get(key)!.push(event)
    }
    return map
  })

  const sortedEvents = $derived(() => {
    return [...events].sort((a, b) => a.date.getTime() - b.date.getTime())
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

  function formatTime(timeStr: string): string {
    try {
      const [hours, minutes] = timeStr.split(':')
      const date = new Date()
      date.setHours(parseInt(hours), parseInt(minutes))
      return date.toLocaleTimeString(propLocale, { hour: '2-digit', minute: '2-digit' })
    } catch {
      return timeStr
    }
  }

  function formatDate(date: Date): string {
    return new Intl.DateTimeFormat(propLocale, {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    }).format(date)
  }

  const t = input => input
</script>

<div class="calendar">
  <!-- View Toggle -->
  <div class="viewToggle">
    <button class:active={viewMode === 'month'} on:click={() => viewMode = 'month'}>
      {viewMode === 'month' ? t('calendar.month') : t('calendar.month')}
    </button>
    <button class:active={viewMode === 'agenda'} on:click={() => viewMode = 'agenda'}>
      {viewMode === 'agenda' ? t('calendar.agenda') : t('calendar.agenda')}
    </button>
  </div>

  <!-- Month View -->
  {#if viewMode === 'month'}
    <div class="monthNav">
      <button on:click={prevMonth} aria-label={t('calendar.previous')}>
        &#9664;
      </button>
      <h2>
        {monthNames[currentMonth.getMonth()]} {currentMonth.getFullYear()}
      </h2>
      <button on:click={nextMonth} aria-label={t('calendar.next')}>
        &#9654;
      </button>
    </div>

    <div class="monthGrid">
      {#each dayNames.slice(0, 7) as day}
        <div class="dayHeader">{day}</div>
      {/each}

      {#each calendarDays() as day}
        <div
          class="dayCell {isToday(day) ? 'today' : ''} {isSameDay(day, selectedDate) ? 'selected' : ''} {day.getMonth() !== currentMonth.getMonth() ? 'otherMonth' : ''}"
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
  {/if}

  <!-- Agenda View -->
  {#if viewMode === 'agenda'}
    <div class="monthNav">
      <button on:click={prevMonth} aria-label={t('calendar.previous')}>
        &#9664;
      </button>
      <h2>
        {monthNames[currentMonth.getMonth()]} {currentMonth.getFullYear()}
      </h2>
      <button on:click={nextMonth} aria-label={t('calendar.next')}>
        &#9654;
      </button>
    </div>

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
  {/if}
</div>

<style>
  :global(:root) {
    --calendar-bg: var(--light-bg, #f9f9f9);
    --calendar-text: var(--dark-text, #333);
    --calendar-accent: var(--accent-color, #e8d5b7);
  }
</style>
