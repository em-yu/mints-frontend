<script>
    import { applicationData } from "./ProgramState.svelte";
    import { trackQueue, Track, trackInterruptQueue } from "./Track.svelte";
    import IconButton from "./ui-components/IconButton.svelte";
    import Parameter from "./ui-components/Parameter.svelte";
    import VariableInputUI from "./VariableInputUI.svelte";

    let { track } = $props();

    // let focusedScript = $state(undefined);

    // let customTrack = $state(undefined);

    let selectedPreset = $state(undefined);

    // function customizeTrack(script) {
    //     focusedScript = script;
    //     customTrack = new Track(script, script.defaultPreset.copy());
    //     console.log(customTrack.preset.args);
    // }

    function setPreset() {
        console.log(selectedPreset.name);
        // console.log(preset.args);
        // customTrack.preset = selectedPreset.copy();
        track.preset = selectedPreset.copy();
        // customTrack = new Track(focusedScript, selectedPreset.copy());
        console.log(track.preset.args);
    }

</script>

<style>

    .arg-list {
        overflow: scroll;
    }

    .variable-container {
        padding-bottom: 10px;
        font-size: 0.9em;
        border-bottom: 1px solid 
    }

    .var-header {
        /* padding: 5px; */
        /* margin-bottom: 5px; */
        /* border-bottom: 1px solid white; */
        display: flex;
        flex-direction: row;
        justify-content: space-between;
        align-items: center;
        gap: 5px;
    }

    .var-actions {
        display: flex;
        flex-direction: row;
        gap: 2px;
    }

    .default-value {
        color: rgb(103, 103, 103);
    }
</style>


{#if track.script.presets.length > 0}
    <Parameter label="Base preset">
        <select bind:value={selectedPreset} onchange={setPreset}>
            {#each track.script.getPresets() as preset}
                <option value={preset}>{preset.name}</option>
            {/each}
        </select>
    </Parameter>
{/if}

<div class="arg-list">
    {#each Object.values(track.script.arguments) as argument}
    {@const argName = argument.name}
    <div class="variable-container">
        <div class="var-header">
            <div>
                {argName} ({argument.type})
            </div>
            <div class="var-actions">
                    <!-- We are in a preset: give the option to create an override or clear an existing override -->
                    {#if track.preset.args[argName] == undefined}
                        <IconButton onclick={() => { 
                            if (selectedPreset.args[argName] != undefined)
                                track.preset.args[argName] = selectedPreset.args[argName].copy();
                            else
                                track.preset.args[argName] = track.script.defaultPreset.args[argName].copy();
                            }}>
                            <i class="material-symbols-outlined">add</i>
                        </IconButton>
                    {:else}
                        <IconButton onclick={() => { delete track.preset.args[argName]; }}>
                            <i class="material-symbols-outlined">close</i>
                        </IconButton>
                    {/if}
            </div>
        </div>
        {#if track.preset.args[argName] != undefined}
            <div class="var-edit">
                <VariableInputUI type={track.preset.args[argName].type} variable={track.preset.args[argName]}/>
            </div>
        {:else}
            <div class="default-value">
                default = 
                {#if (selectedPreset.args[argName] != undefined)}
                    {selectedPreset.args[argName].print()}
                {:else}
                    {track.script.defaultPreset.args[argName].value}
                {/if}
            </div>
        {/if}
    </div>
    {/each}
</div>