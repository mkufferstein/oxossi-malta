<script lang="ts">
  import {
    COMPONENT_ASSET_FOLDER,
    COMPONENT_FAQ_LIST,
    COMPONENT_HERO,
    COMPONENT_HIGHLIGHTS,
    COMPONENT_LOCATIONS,
    COMPONENT_PARAGRAPH,
    COMPONENT_PRICE_LIST,
    COMPONENT_TRAINING,
    AssetFolder,
    FaqList,
    HeroBanner,
    Highlights,
    LocationList,
    Paragraph,
    PriceList,
    TrainingComponent
  } from '../component/index.js'

  const {
    layout,
    ...passthrough
  } = $props()
</script>

{#each layout as component}
  {#if component?.schemaName === COMPONENT_ASSET_FOLDER}
    <AssetFolder imageBrowser={component} />
  {/if}
  {#if component?.schemaName === COMPONENT_FAQ_LIST}
    <FaqList settings={component} faqData={passthrough?.faqData}/>
  {/if}
  {#if component?.schemaName === COMPONENT_HERO}
    <HeroBanner heroBanner={component} />
  {/if}
  {#if component?.schemaName === COMPONENT_HIGHLIGHTS}
    <Highlights highlights={component?.list} />
  {/if}
  {#if component?.schemaName === COMPONENT_LOCATIONS}
    <LocationList settings={component}
      locationData={passthrough?.locationData} />
  {/if}
  {#if component?.schemaName === COMPONENT_PARAGRAPH}
    <Paragraph paragraph={component} />
  {/if}
  {#if component?.schemaName === COMPONENT_PRICE_LIST}
    <PriceList settings={component} priceData={passthrough?.priceData} typeData={passthrough?.typeData} />
  {/if}
  {#if component?.schemaName === COMPONENT_TRAINING}
    <TrainingComponent settings={component}
      daysData={passthrough?.daysData}
      locationData={passthrough?.locationData} 
      noticeData={passthrough?.noticeData} 
      trainingData={passthrough?.trainingData} 
      typeData={passthrough?.typeData} />
  {/if} 
{/each}