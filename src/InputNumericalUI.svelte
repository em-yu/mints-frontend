<script>
    import Parameter from './ui-components/Parameter.svelte';
    import VectorInput from './ui-components/VectorInput.svelte';
    import { dimensions } from './ProgramState.svelte';


    let { type, value = $bindable() } = $props();

</script>

<!-- Multi dimensional input -->
 {#if (type == "PATH" || type == "POINT" )}
    <!-- <Parameter label="Point"> -->
    <VectorInput step={1} min={-200} max={200} bind:values={value} labels={dimensions}/>
    <!-- </Parameter> -->
 {:else if (type == "VALUE")}
        <input bind:value={value} type="number"/>
{:else}
    Variable type {type} unknown.
{/if}