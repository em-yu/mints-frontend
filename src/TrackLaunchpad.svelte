<script>
    import InputNumericalUI from "./InputNumericalUI.svelte";
import { applicationData } from "./ProgramState.svelte";
    import { trackQueue, Track, trackInterruptQueue } from "./Track.svelte";
    import IconButton from "./ui-components/IconButton.svelte";
    import Parameter from "./ui-components/Parameter.svelte";
    import { variableTypes } from "./Variable.svelte";

    let focusedScript = $state(undefined);

    let customTrack = $state(undefined);

    // let selectedPreset = $state(undefined);

    // let selectedPreset = $derived.by(() => {
    //     if (focusedScript != undefined) {
    //         return focusedScript.defaultPreset;
    //     }
    //     else {
    //         return undefined;
    //     }
    // });

    function customizeTrack(script) {
        focusedScript = script;
        customTrack = new Track(script, script.defaultPreset.copy());
        console.log(customTrack.preset.args);
    }

    function setPreset(preset) {
        customTrack.preset = preset.copy();
    }

    
    function addToQueue(track) {
        // console.log(track.preset.args);
        trackQueue.push(track);

        focusedScript = undefined;
        customTrack = undefined;
    }

    function insertInQueue(track) {
        trackInterruptQueue.push(track);

        focusedScript = undefined;
        customTrack = undefined;
    }

    function quickAppend(script) {
        let newTrack = new Track(script, script.defaultPreset.copy());
        addToQueue(newTrack);
    }

    function quickInsert(script) {
        let newTrack = new Track(script, script.defaultPreset.copy());
        insertInQueue(newTrack);
    }


</script>

<style>
    .pads-container {
        display: flex;
        flex-direction: column;
        gap: 10px;
    }

    .script-pad {
        border: 1px solid white;
        padding: 10px;
        border-radius: 5px;
        display: flex;
        flex-direction: column;
    }

    .pad-header {
        display: flex;
        flex-direction: row;
        justify-content: space-between;
        align-items: center;
    }

    .pad-actions {
        display: flex;
        flex-direction: row;
    }

    .var-input {
        display: flex;
        flex-direction: row;
        justify-content: space-between;
        align-items: center;
        font-size: 0.8em;
    }
</style>

<div class="pads-container">
{#each Object.values(applicationData.scripts) as script}
    <div class="script-pad">
        <div class="pad-header">
            {script.name}
            <div class="pad-actions">
                {#if focusedScript != script}
                    <IconButton onclick={() => {customizeTrack(script)}}>
                        <i class="material-symbols-outlined">arrow_drop_down</i>
                    </IconButton>
                {:else}
                    <IconButton onclick={() => {focusedScript = undefined; customTrack = undefined;}}>
                        <i class="material-symbols-outlined">arrow_drop_up</i>
                    </IconButton>
                {/if}
                <IconButton onclick={() => {
                    if (focusedScript != script) quickInsert(script)
                    else insertInQueue(customTrack)
                    }}>
                    <i class="material-symbols-outlined">bolt</i>
                </IconButton>
                <IconButton onclick={() => {
                    if (focusedScript != script) quickAppend(script)
                    else addToQueue(customTrack)
                    }}>
                    <i class="material-symbols-outlined">low_priority</i>
                </IconButton>
            </div>
        </div>
        {#if focusedScript == script}
            {#if script.presets.length > 0}
                <Parameter label="Base preset">
                    <select onchange={(e) => setPreset(e.target.value)}>
                        {#each script.getPresets() as preset}
                            <option value={preset}>{preset.name}</option>
                        {/each}
                    </select>
                </Parameter>
            {/if}

            <div class="arg-list">
                {#each Object.entries(customTrack.preset.args) as [argName, variable]}
                <div class="var-input">
                    <div>
                        {argName} ({variable.type})
                    </div>
                    <div class="var-actions">
                    <InputNumericalUI bind:value={variable.value} type={variable.type} />
                        <!-- <Button onclick={() => toggleVariableVisibility(variable)}>
                        {#if variable.visible}
                            <i class="material-symbols-outlined">visibility</i>
                        {:else}
                            <i class="material-symbols-outlined">visibility_off</i>
                        {/if}
                        </Button> -->
                        <!-- <IconButton onclick={() => editVariable(argument)}>
                            <i class="material-symbols-outlined">edit</i>
                        </IconButton> -->
                    </div>
                </div>
                {/each}
            </div>
        {/if}
    </div>
{/each}
</div>