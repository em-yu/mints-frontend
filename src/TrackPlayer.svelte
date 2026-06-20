<script>
    import {InterruptedTrack, trackQueue, trackHistory, trackInterruptQueue, Track} from "./Track.svelte";
    import {CallbackAction, mainQueue, Action} from "./ActionQueue.js";
    import IconButton from "./ui-components/IconButton.svelte";
    import { programState } from "./ProgramState.svelte";

    // let tracks = $state([]);

    let {  editingTrack = $bindable() } = $props();

    // let editingTrack = $bindable(undefined)

    let playingTrack = $state(undefined);
    let focusedTrack = $state(undefined);
    // let editingTrack = $state(undefined);

    let playing = $state(false);

    let previewActive = $state(false);

    // let selectedQueue = trackQueue;

    $effect(() => {
        if (playing && trackQueue.length > 0 && playingTrack == undefined) {
            console.log("playing next track");
            playNextTrack();
        }

        if (trackQueue.length == 0 && playingTrack == undefined) {
            playing = false;
        }

        if (trackInterruptQueue.length > 0) {
            console.log("inserting interrupt queue");
            insertInterruptTracks();
        }
    })

    function playNextTrack() {
        let nextTrack = trackQueue[0];
        // let path = nextTrack.execute();
        let queue = nextTrack.play();
        // path.forEach(pt => {
        //     queue.push(new Action("GO_TO", {"target": pt}));
        // });

        console.log("playing " + nextTrack.getName());

        queue.unshift(new CallbackAction(() => {
            trackQueue.shift();
            playingTrack = nextTrack;
            nextTrack.display();
        }));

        queue.push(new CallbackAction(() => {
            // Move track from queue to history
            trackHistory.push(playingTrack);
            playingTrack = undefined;
            nextTrack.hide();
        }));

        mainQueue.concatenate(queue);
    }

    function pause() {
        playing = false;

        let delayedActions = [];
        delayedActions.push(mainQueue.currentAction);
        for (let action of mainQueue.queue) {
            delayedActions.push(action);
        }

        // Pop the last action (dirty, but for now this corresponds to the callback)
        delayedActions.pop();

        // interruptedTrack.name += " (interr.)";
        trackHistory.push(playingTrack);

        let interruptedTrack = new InterruptedTrack(playingTrack, delayedActions);

        // Cancel current execution
        mainQueue.reset();
        playingTrack = undefined;

        // Insert all interrupt tracks in queue
        trackQueue.unshift(interruptedTrack);
    }

    function resume() {
        // cancel any active action
        mainQueue.cancelCurrentAction();
        playing = true;
    }

    function togglePreview() {
        previewActive = !previewActive;

        if (previewActive) {
            previewHistory();
            previewQueue();
        }
        else {
            hideQueue();
            hideHistory();
        }
    }

    function previewQueue() {

        if (playingTrack) {
            playingTrack.display(undefined, "#D43939");
        }

        trackQueue.forEach((track, index) => {
            let startPt;
            if (index == 0) {
                startPt = [programState.machine.x, programState.machine.y, programState.machine.z];
            }
            else {
                startPt = trackQueue[index - 1].path[0];
            }
            track.display(startPt);
        })
    }

    function previewHistory() {
        trackHistory.forEach((track, index) => {
            let startPt;
            // TODO: fix this
            // if (index == 0) {
            //     // startPt = [programState.machine.x, programState.machine.y, programState.machine.z];
            //     startPt = undefined;
            // }
            // else {
            //     startPt = trackQueue[index - 1].getFirstPoint();
            // }
            track.display(startPt, "#BFBFBF");
        })
    }

    function hideQueue() {
        if (playingTrack) {
            playingTrack.hide();
        }
        for (let track of trackQueue) {
            track.hide();
        }
    }

    function hideHistory() {
        for (let track of trackHistory) {
            track.hide();
        }
    }

    function stopAndCancel() {
        // Hide all
        hideQueue();

        trackQueue.length = 0;

        mainQueue.reset();
        playingTrack = undefined;
    }

    function insertInterruptTracks() {
        if (playingTrack == undefined) {
            // If there is no current active track, then just transfer the interrupt queue to normal queue
            trackQueue.push(...trackInterruptQueue);
            trackInterruptQueue.splice(0);
        }

        else {
            let delayedActions = [];
            delayedActions.push(mainQueue.currentAction);
            for (let action of mainQueue.queue) {
                delayedActions.push(action);
            }

            // Pop the last action (dirty, but for now this corresponds to the callback)
            delayedActions.pop();

            // interruptedTrack.name += " (interr.)";
            trackHistory.push(playingTrack);

            let interruptedTrack = new InterruptedTrack(playingTrack, delayedActions);

            // Cancel current execution
            mainQueue.reset();
            playingTrack = undefined;

            // Insert all interrupt tracks in queue
            trackQueue.unshift(...trackInterruptQueue, interruptedTrack);

            // Empty interrupt queue (it was handled)
            trackInterruptQueue.splice(0);
        }
        

    }

</script>

<style>
    /* .container{
        width: 100%;
        height: 400px;
        border-top: 4px solid #2495D1;
    } */

    .track-list {
        /* border: 1px solid white; */
        /* border-radius: 5px; */
        overflow: auto;
        margin: 10px 0;
        /* padding: 5px; */
    }

    .track {
        background-color: rgb(42, 42, 42);
        padding: 10px;
        border: solid 1px black;
        cursor: default;
    }

    .track-header {
        display: flex;
        flex-direction: row;
        justify-content: space-between;
        align-items: center;
    }
/* 
    .track.odd {
        background-color: rgb(54, 54, 54);
    } */

    .track.playing {
        background-color: #2495D1;
    }

    .track.editing {
        background-color: #e1cf08;
        color: black;
    }

    .track.history {
        color: rgb(120, 120, 120);
        background-color: rgb(54, 54, 54);
    }

    .player-ctrls {
        display: flex;
        flex-direction: row;
    }

    .track-actions {
        display: flex;
        flex-direction: row;
        gap: 2px;
    }

    .track-info {
        color: rgb(103, 103, 103);
        font-size: 0.8em;
    }

</style>

<div class="player-ctrls">
    <IconButton onclick={() => {resume()}} disabled={playing || trackQueue.length == 0}>
        <i class="material-symbols-outlined">play_arrow</i>
    </IconButton>

    <IconButton onclick={() => {pause()}} disabled={!playing}>
        <i class="material-symbols-outlined">pause</i>
    </IconButton>
    
    <IconButton onclick={() => {stopAndCancel()}}>
        <i class="material-symbols-outlined">stop</i>
    </IconButton>

    <IconButton onclick={() => {togglePreview()}}>
        <i class="material-symbols-outlined">
            {#if !previewActive}
            preview
            {:else}
            preview_off
            {/if}
        </i>
    </IconButton>
</div>

<div class="track-list">
    {#if trackQueue.length == 0 && trackHistory.length == 0 && playingTrack == undefined}
        <div class="track">No tracks in queue.</div>
    {/if}

    {#each trackHistory as track, idx}
        <div class="track history">
            <div class="track-header">
                {track.getName()}

                {#if track instanceof Track}
                <div class="track-actions">
                    {#if focusedTrack != track}
                        <IconButton onclick={() => {focusedTrack = track;}}>
                            <i class="material-symbols-outlined">arrow_drop_down</i>
                        </IconButton>
                    {:else}
                        <IconButton onclick={() => {focusedTrack = undefined}}>
                            <i class="material-symbols-outlined">arrow_drop_up</i>
                        </IconButton>
                    {/if}
                </div>
                {/if}
            </div>
            {#if focusedTrack == track}
            <div class="track-info">
                preset = {track.preset.name}<br/>
                {#each Object.entries(track.getCurrentArgs()) as [argName, variable]}
                    {argName} = {variable.print()} <br/>
                {/each}
            </div>
            {/if}
        </div>
    {/each}
    {#if playingTrack != undefined}
        <div class="track playing">
            <div class="track-header">
                {playingTrack.getName()}

                {#if playingTrack instanceof Track}
                <div class="track-actions">
                    <IconButton onclick={() => {editingTrack = playingTrack;}}>
                        <i class="material-symbols-outlined">edit</i>
                    </IconButton>
                    {#if focusedTrack != playingTrack}
                        <IconButton onclick={() => {focusedTrack = playingTrack;}}>
                            <i class="material-symbols-outlined">arrow_drop_down</i>
                        </IconButton>
                    {:else}
                        <IconButton onclick={() => {focusedTrack = undefined}}>
                            <i class="material-symbols-outlined">arrow_drop_up</i>
                        </IconButton>
                    {/if}
                </div>
                {/if}
            </div>
        </div>
    {/if}
    {#each trackQueue as track, idx}
        <!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
        <div class="track" 
        // class:odd={(trackHistory.length + idx + (playingTrack == undefined ? 0 : 1)) % 2 != 0} 
        class:playing={track == playingTrack}
        class:editing={track == editingTrack}
        // onclick={() => {
        //     if (track instanceof Track) {
        //         editingTrack = track; 
        //         openTrackEditPanel(track)}
        //     }
        // }
        >
            <div class="track-header">
                {track.getName()}

                {#if track instanceof Track}
                <div class="track-actions">
                    <IconButton onclick={() => {editingTrack = track;}}>
                        <i class="material-symbols-outlined">edit</i>
                    </IconButton>
                    {#if focusedTrack != track}
                        <IconButton onclick={() => {focusedTrack = track;}}>
                            <i class="material-symbols-outlined">arrow_drop_down</i>
                        </IconButton>
                    {:else}
                        <IconButton onclick={() => {focusedTrack = undefined}}>
                            <i class="material-symbols-outlined">arrow_drop_up</i>
                        </IconButton>
                    {/if}
                </div>
                {/if}
            </div>
            {#if focusedTrack == track}
            <div class="track-info">
                preset = {track.preset.name}<br/>
                {#each Object.entries(track.getCurrentArgs()) as [argName, variable]}
                    {argName} = {variable.print()} <br/>
                {/each}
            </div>
            {/if}
        </div>

    {/each}

</div>