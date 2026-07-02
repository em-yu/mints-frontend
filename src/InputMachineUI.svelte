<script>
    import { untrack } from "svelte";
    import JogUI from "./JogUI.svelte";
    import ToggleSelect from "./ui-components/ToggleSelect.svelte";
    import { programState } from './ProgramState.svelte';
    import Parameter from './ui-components/Parameter.svelte';


    let { type, value = $bindable() } = $props();

    let valueDimension = $state('');

    $effect(() => {
        let pos = programState.machine;

        untrack(() => {
            if (type == "PATH" | type == "POINT")
                value = Object.values(pos);

            if (type == "VALUE")
                value = pos[valueDimension];
        })
    })

</script>



<JogUI/>

<div>
Machine position = 
{#each programState.dimensions as dim}
    {programState.machine[dim]}{' '}
{/each}
</div>

{#if (type == "PATH" | type == "POINT")}
    Point = 
    {#each programState.dimensions as dim}
        {programState.machine[dim]}{' '}
    {/each}
{:else if type == "VALUE"}
    <div>
        <ToggleSelect options={programState.dimensions} bind:value={valueDimension}/>
        Value = {programState.machine[valueDimension]}
    </div>
{:else}
    Variable type {type} unknown.
{/if}