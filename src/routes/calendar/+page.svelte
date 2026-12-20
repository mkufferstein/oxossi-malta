<script lang="ts">
  import type { PageProps } from './$types'

  import { env } from '$env/dynamic/public'

  import {
    Layout,
  } from '$lib/layout/index'

  import {
    locale,
  } from '$lib/locale/index.js'


  import {
    Calendar,
  } from '$lib/component/calendar/index.js'

  import {
    COMPONENT_HERO,
    COMPONENT_HIGHLIGHTS,
   } from '$lib/component/index.js'

  // import './page.css'

  let { data }: PageProps = $props();

  const layout = data?.layout?.[0]?.data?.content?.[locale.get()],
    daysData = data?.daysData,
    trainingData = data?.trainingData

</script>

<svelte:head>
  <title>Axe da Ilha in Malta</title>
  <meta property="og:title" content="Axe da Ilha Events in Malta and Europe" />
  <meta property="og:description" content="Capoeira Workshop coming soon 1 March 2026 - Mestre Ratinho from Salvador de Bahia, Brazil 10am-1pm" />
  <meta property="og:url" content="https://www.capoeiramalta.com/calendar" />

  <meta name="description" content="Capoeira Workshop coming soon 1 March 2026 - Mestre Ratinho from Salvador de Bahia, Brazil 10am-1pm" />
  <meta name="keywords" content="capoeira, workshop, malta" />
</svelte:head>

<Calendar {daysData} {trainingData} />
<Layout {layout} />
