<script>
    import { applicationData } from "./ProgramState.svelte";
    import { trackQueue, Track, trackInterruptQueue } from "./Track.svelte";
    import TrackVariablesEdit from "./TrackVariablesEdit.svelte";
    import IconButton from "./ui-components/IconButton.svelte";
    import Parameter from "./ui-components/Parameter.svelte";
    import VariableInputUI from "./VariableInputUI.svelte";

    // let focusedScript = $state(undefined);

    let customTrack = $state(undefined);

    // let selectedPreset = $state(undefined);

    function close() {
        // focusedScript = undefined; 
        customTrack = undefined; 
        // selectedPreset = undefined;
    }

    function customizeTrack(script) {
        // focusedScript = script;
        // customTrack = new Track(script, script.defaultPreset.copy());
        customTrack = new Track(script);
        // console.log(customTrack.preset.args);
    }

    // function setPreset() {
    //     console.log(selectedPreset.name);
    //     // console.log(preset.args);
    //     // customTrack.preset = selectedPreset.copy();
    //     customTrack = new Track(focusedScript, selectedPreset.copy());
    //     console.log(customTrack.preset.args);
    // }

    
    function addToQueue(track) {
        // console.log(track.preset.args);
        trackQueue.push(track);

        close();
    }

    function insertInQueue(track) {
        trackInterruptQueue.push(track);

        close();
    }

    function quickAppend(script) {
        let newTrack = new Track(script);
        addToQueue(newTrack);
    }

    function quickInsert(script) {
        let newTrack = new Track(script);
        insertInQueue(newTrack);
    }


</script>

<style>
    .pads-container {
        display: flex;
        flex-direction: column;
        gap: 10px;
        overflow: auto;
    }

    .script-pad {
        border: 1px solid white;
        padding: 10px;
        border-radius: 5px;
        display: flex;
        flex-direction: column;
        overflow: auto;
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



    /* .var-input {
        display: flex;
        flex-direction: row;
        justify-content: space-between;
        align-items: center;
        font-size: 0.8em;
    } */
</style>

<div class="pads-container">
{#each Object.values(applicationData.scripts) as script}
    <div class="script-pad">
        <div class="pad-header">
            {script.name}
            <div class="pad-actions">
                {#if (customTrack == undefined || customTrack.script != script)}
                    <IconButton onclick={() => {customizeTrack(script)}}>
                        <i class="material-symbols-outlined">arrow_drop_down</i>
                    </IconButton>
                {:else}
                    <IconButton onclick={() => {close()}}>
                        <i class="material-symbols-outlined">arrow_drop_up</i>
                    </IconButton>
                {/if}
                <IconButton onclick={() => {
                    if (customTrack == undefined || customTrack.script != script) quickInsert(script)
                    else insertInQueue(customTrack)
                    }}>
                    <i class="material-symbols-outlined">bolt</i>
                </IconButton>
                <IconButton onclick={() => {
                    if (customTrack == undefined || customTrack.script != script) quickAppend(script)
                    else addToQueue(customTrack)
                    }}>
                    <i class="material-symbols-outlined">low_priority</i>
                </IconButton>
            </div>
        </div>
        {#if (customTrack != undefined && customTrack.script == script)}
            <TrackVariablesEdit track={customTrack} writeArgs={customTrack.arguments}/>
        {/if}
    </div>
{/each}
</div>