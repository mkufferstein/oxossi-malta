<script lang="ts">
  import {
    locale,
  } from '$lib/locale/index.js'

  // import Location from '../location/location.svelte'

  import './price-list.css'

  const {
    priceData,
    settings,
    typeData,
  } = $props()

  const priceById = $derived(priceData.reduce(
      (aggregator, currentPrice) => {
        aggregator[currentPrice?.id] = currentPrice?.data
        return aggregator
      },
      {}
    )),
    typeById = $derived(typeData.reduce(
      (aggregator, currentType) => {
        aggregator[currentType?.id] = currentType?.data
        return aggregator
      },
      {}
    ))

  const typeList = $derived(settings?.prices.reduce(
      (aggregator, currentPriceId) => {
        const typeId = priceById?.[currentPriceId]?.type?.iv?.[0]
        if (aggregator.indexOf(typeId) === -1) {
          aggregator.push(typeId)
        }
        return aggregator
      },
      []
    ))

  const groups = $derived(typeList.map(currentType => {
    return {
      id: currentType,
      title: typeById?.[currentType]?.title?.[locale.get()]
    }
  }))

  let selected = $derived(groups?.[0]?.id ?? 0)

  let activePeriodicalPrices = $derived(settings?.prices.reduce(
    (aggregator, currentPriceId) => {
      const currentPrice = priceById?.[currentPriceId]
      if (currentPrice?.type?.iv?.[0] === selected
        && currentPrice?.period?.[locale.get()]) {
        aggregator.push(currentPrice)
      }
      return aggregator
    },
    [])),
  activeIndividualPrices = $derived(settings?.prices.reduce(
    (aggregator, currentPriceId) => {
      const currentPrice = priceById?.[currentPriceId]
      if (currentPrice?.type?.iv?.[0] === selected
        && !currentPrice?.period?.[locale.get()]) {
        aggregator.push(currentPrice)
      }
      return aggregator
    },
    []))

  const changeType = (e: Event) => {
    const target = e.currentTarget as HTMLButtonElement
    selected = target.dataset?.id
  }
</script>

<div class="{settings?.theme?.theme}">
  <section class="container" id={settings?.id} >
    {#if settings?.title}
      <h1>{settings.title}</h1>
    {/if}
    {@html settings?.description}
    {#if groups.length > 1}
      <div class="price-type">
        {#each groups as g (g.id)}
          <button
            type="button"
            class:on={g.id === selected}
            data-id={g.id}
            aria-pressed={g.id === selected}
            onclick={changeType}
          >
            {g.title}
          </button>
        {/each}
      </div>
    {/if}
    <div class="price-list" class:attached={groups.length > 1}>
      {#each activePeriodicalPrices as activePrice}
        <article class="periodical plan" class:best={activePrice?.best?.iv} >
          <div class="top">
            <span class="name">{activePrice?.description?.[locale.get()]}</span>
            {#if activePrice?.best?.iv}
              <span class="badge">Best value</span>
            {/if}
          </div>
          <p class="price">{activePrice?.price?.[locale.get()]}<small>/{activePrice?.period?.[locale.get()]}</small></p>
        </article>
      {/each}
    </div>
    <div class="price-list">
      {#each activeIndividualPrices as activePrice}
        <article class="plan" class:best={false} >
          <div class="top">
            <span class="name">{activePrice?.description?.[locale.get()]}</span>
            <p>{activePrice?.price?.[locale.get()]}</p>
          </div>
        </article>
      {/each}
    </div>
    {#if settings?.cta}
      <a href="{settings?.cta?.link}" class="secondary">{settings?.cta?.text}</a>
    {/if}
  </section>
</div>