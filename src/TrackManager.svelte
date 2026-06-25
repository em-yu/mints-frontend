<script>
    import { applicationData, programState } from "./ProgramState.svelte";
    import { CallbackAction, mainQueue, Action } from "./ActionQueue.js";
    import Button from "./ui-components/Button.svelte";
    import Parameter from "./ui-components/Parameter.svelte";
    import { onDestroy } from "svelte";
    import TrackPlayer from "./TrackPlayer.svelte";
    import TrackCreate from "./TrackCreate.svelte";
    import IconButton from "./ui-components/IconButton.svelte";
    import { trackHistory, trackQueue } from "./Track.svelte";
    import SmallModal from "./ui-components/SmallModal.svelte";
    import JogUI from "./JogUI.svelte";
    import TrackLaunchpad from "./TrackLaunchpad.svelte";
    import TrackEdit from "./TrackEdit.svelte";


    // let sidePanelMode = $state(undefined);
    let openAddTrackModal = $state(false);
    let editingTrack = $state(undefined);
    let dlAnchorElem = $state(undefined);

    function removeLastTrack() {
        trackQueue.pop();
    }

    // function clearQueue() {
    //     // Hide all
    //     for (let track of trackQueue) {
    //         track.hide();
    //     }

    //     trackQueue.length = 0;

    //     mainQueue.reset();
    // }

    function clearHistory() {
        // Hide all
        for (let track of trackHistory) {
            track.hide();
        }
        trackHistory.length = 0;
    }

    

    function exportSession() {
        let tracksData = [];
        for (let track of trackHistory) {
            tracksData.push(track.export())
        }

        let filename = `${new Date().toISOString()}_${applicationData.name}_tracks.json`;
        let dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(tracksData));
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
        <!-- <div>
            <IconButton onclick={() => {clearQueue()}}>
                <i class="material-symbols-outlined">clear_all</i>
            </IconButton>
            <span>clear all</span>
        </div> -->
        <div>
            <IconButton onclick={() => {clearHistory()}}>
                <i class="material-symbols-outlined">delete_history</i>
            </IconButton>
            <span>clear history</span>
        </div>
        <div>
            <IconButton onclick={() => {exportSession()}}>
                <i class="material-symbols-outlined">file_save</i>
            </IconButton>
            <span>export history</span>
        </div>
    </div>

    {#if openAddTrackModal}
        <TrackCreate onDone={() => {openAddTrackModal = false;}}/>
    {/if}

</div>
<!-- {#if sidePanelMode == "add"}
    <div class="container ui-block">
    <div class="header">
        <div>Add track</div>
        <IconButton onclick={() => {sidePanelMode = undefined;}}>
            <i class="material-symbols-outlined">close</i>
        </IconButton>
    </div>

        <TrackCreate/>

    </div>
{:else if sidePanelMode == "edit"} -->
<!-- {#if editingTrack != undefined}
    <div class="container ui-block">
        <div class="header">
            <div>Editing {editingTrack.getName()}</div>
            
            <IconButton onclick={() => {editingTrack = undefined;}}>
                <i class="material-symbols-outlined">close</i>
            </IconButton>
        </div>

        <TrackEdit track={editingTrack}/>
    </div>
{/if} -->

<div class="container ui-block">
    <!-- <div class="header">
        <div>Editing {editingTrack.name}</div>
        <IconButton onclick={() => {editingTrack = undefined;}}>
            <i class="material-symbols-outlined">close</i>
        </IconButton>
    </div> -->

    {#if editingTrack == undefined}
    <h2>Track launchpad</h2>

    <TrackLaunchpad/>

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