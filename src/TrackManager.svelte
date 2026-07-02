<script>
    import { applicationData, programState } from "./ProgramState.svelte";
    import { CallbackAction, mainQueue, Action } from "./ActionQueue.js";
    import Button from "./ui-components/Button.svelte";
    import Parameter from "./ui-components/Parameter.svelte";
    import { onDestroy } from "svelte";
    import TrackPlayer from "./TrackPlayer.svelte";
    import IconButton from "./ui-components/IconButton.svelte";
    import { trackQueue, playBarIdx } from "./Track.svelte";
    import JogUI from "./JogUI.svelte";
    import TrackLaunchpad from "./TrackLaunchpad.svelte";
    import TrackEdit from "./TrackEdit.svelte";
    import SmallModal from "./ui-components/SmallModal.svelte";


    // let sidePanelMode = $state(undefined);
    // let openAddTrackModal = $state(false);
    let editingTrack = $state(undefined);
    let dlAnchorElem = $state(undefined);

    let clearQueueOpen = $state(false);

    onDestroy(() => {
        for (let track of trackQueue) {
            track.hide();
        }
    })

    // let playBarIdx = $state(-1);

    // function removeLastTrack() {
    //     trackQueue.pop();
    // }

    // function clearQueue() {
    //     // Hide all
    //     for (let track of trackQueue) {
    //         track.hide();
    //     }

    //     trackQueue.length = 0;

    //     mainQueue.reset();
    // }

    function clearQueue() {
        // Hide all
        for (let track of trackQueue) {
            track.hide();
        }
        trackQueue.length = 0;
        playBarIdx.set(-1);
    }

    function instantPlay(track, resumeCurrent) {
        // console.log(resumeCurrent);
        mainQueue.reset();

        // If the current track was previewing, hide it
        if (trackQueue[$playBarIdx] != undefined)
            trackQueue[$playBarIdx].hidePreview();

        // insert new track + continued current track
        trackQueue.splice($playBarIdx + 1, 0, track);
        if (resumeCurrent && trackQueue.length > 1) {
            trackQueue.splice($playBarIdx + 2, 0, trackQueue[$playBarIdx]);
        }
        // else {
        //     console.log("not resuming current")
        // }
        playBarIdx.set($playBarIdx + 1);
        // console.log($playBarIdx);
        // TODO: add current track back to the queue after inserted track
    }

    

    function exportSession() {
        let tracksData = [];
        for (let track of trackQueue) {
            tracksData.push(track.export())
        }

        let scriptsData = Object.values(applicationData.scripts).map(script => script.toJSON());
        let outData = {
            "tracks": tracksData,
            "scripts": scriptsData
        }

        let filename = `${new Date().toISOString()}_${applicationData.name}_tracks.json`;
        let dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(outData));
        dlAnchorElem.setAttribute("href",     dataStr     );
        dlAnchorElem.setAttribute("download", filename);
        dlAnchorElem.click();
    }

</script>

<style>
    .container {
        padding: 10px;
        min-width: 300px;
        overflow: hidden;
        display: flex;
        flex-direction: column;
    }

    .ui-block-left {
        border-top: 4px solid #2495D1;
        border-right: 4px solid #2495D1;
        border-bottom: 4px solid #2495D1;
        border-radius: 0 10px 10px 0;
        margin-right: 5px;
        flex-grow: 2;
    }

    .ui-block {
        border: 4px solid #2495D1;
        border-radius: 10px;
    }

    /* .header {
        display: flex;
        flex-direction: row;
        justify-content: space-between;
        align-items: center;
        font-weight: bold;
        font-size: 1.5em;
    } */

    .track-ctrls {
        display: flex;
        flex-direction: column;
    }

    .track-ctrls > div {
        display: flex; 
        flex-direction: row; 
        gap: 10px;
        align-items: center;
        /* justify-content: center; */
    }

    .header {
        display: flex;
        flex-direction: row;
        justify-content: space-between;
        align-items: center;
        font-weight: bold;
        font-size: 1.5em;
    }

    /* .main-controls {
        display: flex;
        flex-direction: row;
        gap: 10px;
    } */
/* 
    .program-triggers {
        margin-left: 10px;
        border-left: 1px solid white;
        padding: 0 10px;
    } */
</style>

<!-- <svelte:window onkeydown={handleKeyDown} />  -->

<a id="downloadAnchorElem" style="display:none" title="download" bind:this={dlAnchorElem}></a>

<div class="container ui-block-left">
    <h2>Jog machine</h2>
    <JogUI switchActivated={true}/>

    <!-- <h2>Track launchpad</h2>

    <TrackLaunchpad/> -->

    <h2>Playlist</h2>

    <TrackPlayer bind:editingTrack={editingTrack}/>

    <!-- <Button onclick={() => {sidePanelMode = "add"}}>
        Add track
    </Button> -->
    <div class="track-ctrls">
        <!-- <div>
            <IconButton onclick={() => {openAddTrackModal = true}}>
                <i class="material-symbols-outlined">playlist_add</i>
            </IconButton>
            <span>add track</span>
        </div>
        <div>
            <IconButton onclick={() => {removeLastTrack()}}>
                <i class="material-symbols-outlined">playlist_remove</i>
            </IconButton>
            <span>remove last</span>
        </div> -->
        <div>
            <IconButton onclick={() => {clearQueueOpen = true;}}>
                <i class="material-symbols-outlined">clear_all</i>
            </IconButton>
            <span>clear all</span>
        </div>
        {#if clearQueueOpen}
            <SmallModal 
                label="Delete queue?" 
                close={() => {clearQueueOpen = false;}}
                actions={{"delete": () => {clearQueue(); clearQueueOpen = false}}}
            />
        {/if}
        <!-- <div>
            <IconButton onclick={() => {clearHistoryOpen = true;}}>
                <i class="material-symbols-outlined">delete_history</i>
            </IconButton>
            <span>clear history</span>
        </div>
        {#if clearHistoryOpen}
            <SmallModal 
                label="Delete history?" 
                close={() => {clearHistoryOpen = false;}}
                actions={{"delete": clearHistory()}}
            />
        {/if} -->
        <div>
            <IconButton onclick={() => {exportSession()}}>
                <i class="material-symbols-outlined">file_save</i>
            </IconButton>
            <span>export history</span>
        </div>
    </div>

</div>


<div class="container ui-block">
    <!-- <div class="header">
        <div>Editing {editingTrack.name}</div>
        <IconButton onclick={() => {editingTrack = undefined;}}>
            <i class="material-symbols-outlined">close</i>
        </IconButton>
    </div> -->

    {#if editingTrack == undefined}
    <h2>Track launchpad</h2>

    <TrackLaunchpad instantPlay={instantPlay}/>

    {:else}
    <div class="header">
    <div>Editing: {editingTrack.name}</div>
        <IconButton onclick={() => editingTrack = undefined}>
            <i class="material-symbols-outlined">close</i>
        </IconButton>
    </div>

        <TrackEdit editTrack={editingTrack}/>
    {/if}
</div>