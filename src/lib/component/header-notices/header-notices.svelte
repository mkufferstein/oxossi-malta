<script lang="ts">
  import {
    untrack,
  } from 'svelte'

  import {
    locale,
  } from '$lib/locale/index.js'

  import './header-notices.css'

  const {
    delay = 7500,
    headerNotices,
  } = $props()

  let currentNoticeIndex: number = $state(0),
    timeout: number = $state(0),
    startX: number = 0,
    endX: number = 0

  const navigateNotice = (index: number) => {
    if (!headerNotices || headerNotices.length <= 1) return
    currentNoticeIndex = index
    handleTimeout()  
  }

  // Handle swipe gestures
  const handleTouchStart = (e: TouchEvent) => {
    startX = e.touches[0].clientX;
  }

  const handleTouchMove = (e: TouchEvent) => {
    endX = e.touches[0].clientX;
  }

  const handleTouchEnd = () => {
    if (!headerNotices || headerNotices.length <= 1) return;
    
    const swipeThreshold = 50; // Minimum swipe distance in pixels
    const diff = startX - endX;
    
    if (Math.abs(diff) > swipeThreshold) {
      if (diff > 0) {
        // Swipe left - next notice
        navigateNotice((currentNoticeIndex + 1) % headerNotices.length)
      } else {
        // Swipe right - previous notice
        navigateNotice((currentNoticeIndex - 1 + headerNotices.length) % headerNotices.length)
      }
    }
  }

  // Handle mouse events for desktop swipe simulation
  const handleMouseDown = (e: MouseEvent) => {
    startX = e.clientX;
  }

  const handleMouseMove = (e: MouseEvent) => {
    endX = e.clientX;
  }

  const handleMouseUp = () => {
    if (!headerNotices || headerNotices.length <= 1) return;
    
    const swipeThreshold = 50; // Minimum swipe distance in pixels
    const diff = startX - endX;
    
    if (Math.abs(diff) > swipeThreshold) {
      if (diff > 0) {
        // Swipe left - next notice
        navigateNotice((currentNoticeIndex + 1) % headerNotices.length)
      } else {
        // Swipe right - previous notice
        navigateNotice((currentNoticeIndex - 1 + headerNotices.length) % headerNotices.length)
      }
    }
  }

  const handleTimeout = () => {
    clearTimeout(timeout)
    timeout = window.setTimeout(() => {
      navigateNotice((currentNoticeIndex + 1) % headerNotices.length)
    }, delay)
  }

  // Auto-rotate notices
  $effect(() => {
    if (!headerNotices
      || headerNotices.length <= 1) {
      return
    }
    
    untrack(() => handleTimeout())
    
    return () => clearTimeout(timeout)
  })

$inspect('HN', headerNotices)

</script>

<div 
  class="notice-slider"
  ontouchstart={handleTouchStart}
  ontouchmove={handleTouchMove}
  ontouchend={handleTouchEnd}
  onmousedown={handleMouseDown}
  onmousemove={handleMouseMove}
  onmouseup={handleMouseUp}
  onmouseleave={handleMouseUp}
>
  <div class="notice-content">
    {headerNotices[currentNoticeIndex]?.data?.title?.[locale.get()]}
  </div>
  {#if headerNotices.length > 1}
    <div class="notice-dots">
      {#each headerNotices as _, index}
        <span class="dot {index === currentNoticeIndex ? 'active' : ''}" 
              onclick={() => currentNoticeIndex = index}></span>
      {/each}
    </div>

  {/if}
</div>