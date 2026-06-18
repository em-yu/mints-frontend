<script>
    import { dimensions, programState } from "./ProgramState.svelte";
    import IconButton from "./ui-components/IconButton.svelte";
    import ToggleSelect from "./ui-components/ToggleSelect.svelte";
    import VectorInput from "./ui-components/VectorInput.svelte";


    let {type, variable, onupdate = () => {}} = $props();

    let value = $derived.by(() => {
        console.log(variable);
        return $state.snapshot(variable.value);
    });

    function updateVariable() {
        variable.set(value);
    }

    //  let valueDimension = $state('');

    function setVariableFromMachine(dimension) {
        let currentPos = programState.machine;
        if (type == "POINT")
            value = Object.values(currentPos);

        if (type == "VALUE")
            value = currentPos[dimension];

        variable.set(value);
    }

</script>

<style>
    .row {
        display: flex;
        flex-direction: row;
        align-items: end;
    }

    .rec-buttons {
        display: flex;
        flex-direction: row;
    }

    input {
        width: 100%;
        min-width: 70px;
    }
</style>

<div class="row">
    <div>
        <!-- Multi dimensional input -->
        {#if type == "POINT" }
            <!-- <Parameter label="Point"> -->
            <VectorInput step={1} min={-200} max={200} bind:values={value} labels={dimensions} update={updateVariable}/>
            <!-- </Parameter> -->
        {:else if (type == "VALUE")}
            <input bind:value={value} type="number" onchange={updateVariable}/>
        {:else}
            Variable type {type} unknown.
        {/if}
    </div>
    <div class="rec-buttons">
        {#if type == "VALUE"}
            <!-- <div>
                <ToggleSelect options={dimensions} bind:value={valueDimension}/>
            </div> -->
            {#each dimensions as dim}
                <IconButton onclick={() => setVariableFromMachine(dim)}>
                    <i class="material-symbols-outlined">my_location</i> {dim}
                </IconButton>
            {/each}
        {:else}
            <IconButton onclick={setVariableFromMachine}>
                <i class="material-symbols-outlined">my_location</i>
            </IconButton>
        {/if}
    </div>
</div>