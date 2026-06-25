<script>
    import { applicationData } from "./ProgramState.svelte";
    import { trackQueue, Track, trackInterruptQueue } from "./Track.svelte";
    import IconButton from "./ui-components/IconButton.svelte";
    import Parameter from "./ui-components/Parameter.svelte";
    import VariableInputUI from "./VariableInputUI.svelte";

    let { track, writeArgs = $bindable() } = $props();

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
        // track.preset = selectedPreset.copy();
        // track.loadPreset(selectedPreset);
        for (let argName of Object.keys(selectedPreset.args)) {
            writeArgs[argName] = selectedPreset.args[argName];
        }
        // writeArgs = selectedPreset.copy().args;
        // writeArgs = track.arguments; // refresh
        // writeArgs = track.preset.args;
        // customTrack = new Track(focusedScript, selectedPreset.copy());
        console.log($state.snapshot(writeArgs));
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
        margin-top: 5px;
    }

    /* .var-actions {
        display: flex;
        flex-direction: row;
        gap: 2px;
    } */

    /* .default-value {
        color: rgb(103, 103, 103);
    } */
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
    <!-- {#each Object.values(track.script.arguments) as argument} -->
    {#each Object.entries(writeArgs) as [argName, argument]}
    <div class="variable-container">
        <div class="var-header">
            <div>
                {argName} ({argument.type})
            </div>
            <!-- <div class="var-actions">
                <IconButton onclick={}>
                    <i class="material-symbols-outlined">settings_backup_restore</i>
                </IconButton>
            </div> -->
        </div>
        <!-- {#if track.preset.args[argName] != undefined} -->
            <div class="var-edit">
                <!-- <VariableInputUI type={argument.type} variable={writeArgs[argName]}/> -->
                <VariableInputUI type={argument.type} variable={argument}/>
            </div>
        <!-- {:else}
            <div class="default-value">
                default = 
                {#if (selectedPreset.args[argName] != undefined)}
                    {selectedPreset.args[argName].print()}
                {:else}
                    {track.script.defaultPreset.args[argName].value}
                {/if}
            </div>
        {/if} -->
    </div>
    {/each}
</div>