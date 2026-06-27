<script>
    import { onDestroy } from "svelte";
    import { mainQueue } from "./ActionQueue";
    import { applicationData } from "./ProgramState.svelte";
    import { trackQueue, Track, trackInterruptQueue, QueueMode } from "./Track.svelte";
    import TrackVariablesEdit from "./TrackVariablesEdit.svelte";
    import IconButton from "./ui-components/IconButton.svelte";
    import Parameter from "./ui-components/Parameter.svelte";
    import VariableInputUI from "./VariableInputUI.svelte";

    // let focusedScript = $state(undefined);

    let { instantPlay } = $props();

    let customTrack = $state(undefined);

    let previewingTrack = $state(undefined);

    // let selectedPreset = $state(undefined);

    onDestroy(() => {
        hidePreview();
    })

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
        track.setQueueMode(QueueMode.QUEUE);
        trackQueue.push(track);

        hidePreview();

        close();
    }

    function insertInQueue(track) {
        track.setQueueMode(QueueMode.INSERT);
        instantPlay(track, true); // resume current after

        hidePreview();

        close();

        // reinit custom track by copying this track
        // let newTrack = new Track(script);
        // newTrack.arguments = {};
        // newTrack.
    }

    function endCurrentAndInsertInQueue(track) {
        track.setQueueMode(QueueMode.REPLACE);
        instantPlay(track, false); // do not resume current

        hidePreview();

        close();
    }

    function preview(track) {
        // can only preview one track at a time
        if (previewingTrack != undefined)
            previewingTrack.hidePreview();

        previewingTrack = track;
        track.displayPreview(undefined, "#e1cf08");
    }

    function hidePreview() {
        if (previewingTrack != undefined)
            previewingTrack.hidePreview();
        previewingTrack = undefined;
    }

    function quickPreview(script) {
        let newTrack = new Track(script);
        preview(newTrack);
    }

    function quickReplace(script) {
        let newTrack = new Track(script);
        endCurrentAndInsertInQueue(newTrack);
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
        align-items: center;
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
            <div class="pad-actions">
            {script.name}
                {#if (customTrack == undefined || customTrack.script != script)}
                    <IconButton onclick={() => {customizeTrack(script)}}>
                        <i class="material-symbols-outlined">arrow_drop_down</i>
                    </IconButton>
                {:else}
                    <IconButton onclick={() => {close()}}>
                        <i class="material-symbols-outlined">arrow_drop_up</i>
                    </IconButton>
                {/if}
            </div>
            <div class="pad-actions">
                {#if previewingTrack == undefined || previewingTrack.script != script}
                <IconButton onclick={() => {
                    if (customTrack == undefined || customTrack.script != script) quickPreview(script)
                    else preview(customTrack)
                    }}>
                    <i class="material-symbols-outlined">preview</i>
                </IconButton>
                {:else}
                <IconButton onclick={() => {
                    hidePreview()
                    }}>
                    <i class="material-symbols-outlined">preview_off</i>
                </IconButton>
                {/if}
                <IconButton onclick={() => {
                    if (customTrack == undefined || customTrack.script != script) quickReplace(script)
                    else endCurrentAndInsertInQueue(customTrack)
                    }}>
                    <i class="material-symbols-outlined">fast_forward</i>
                </IconButton>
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