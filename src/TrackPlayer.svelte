<script>
    import { onDestroy, onMount } from 'svelte';
    import {trackQueue, Track, playBarIdx, trackHistory} from "./Track.svelte";
    import {CallbackAction, mainQueue, Action} from "./ActionQueue.js";
    import IconButton from "./ui-components/IconButton.svelte";
    import { programState } from "./ProgramState.svelte";
    import TrackInfo from "./TrackInfo.svelte";


    let { editingTrack = $bindable()} = $props();

    let playing = $state(false);

    let currentlyPlayingIndex = -1;

    let previewActive = $state(false);

    let isMounted = false;

    onMount(() => {
        // console.log("initializing player at idx: " + $playBarIdx);
        // Initialize at whatever play index we were last time the player was used
        currentlyPlayingIndex = $playBarIdx;
        isMounted = true;
    })

    onDestroy(() => {
        pause();
    })

    playBarIdx.subscribe((value) => {
        // Prevent triggering anything before the component is properly mounted
        if (!isMounted)
            return;
        // console.log(value);
        if (value != currentlyPlayingIndex && value != $playBarIdx) {
            // console.log("trigger play through playbarIdx value")
            // console.log($playBarIdx);
            playing = true;
            play(value);
        }
        else {
            console.log("avoided play re-trigger at idx " + value);
        }
    })

    // In the end I had to use a writable store in Track.svelte because the bindable prop solution had really weird updating behavior
    // $effect(() => {
    //     // This slightly cursed bit ensures that we always call "play" whenever the playBarIdx progresses
    //     // currently two things trigger playBarIdx increment:
    //     // - a track finishes (callback that triggers an increment)
    //     // - the TrackManager increments playBarIdx to trigger a "next"
    //     console.log(trackQueue.length);
    //     console.log(playBarIdx);
    //     if (playing && playBarIdx > -1 && playBarIdx < trackQueue.length) {
    //         console.log("effect trigger");
    //         untrack(() => play());
    //     }
    //     else {
    //         playing = false;
    //     }
    // })


    function play(idx) {
        // console.log("called play at " + idx);
        // Set playing flag to true if it's not already done (can happen if play is triggered from outside)
        // playing = true;
        currentlyPlayingIndex = idx;
        
        // console.log("triggering play at:")
        // console.log(idx);

        // console.log(trackQueue.length);

        if (idx < 0 || idx > trackQueue.length - 1) {
            console.log("pausing, done with queue")
            playing = false;
            return;
        }

        let nextTrack = trackQueue[idx];
        // console.log(nextTrack);

        // nextTrack.interruptCallback = () => { playBarIdx++; play();};

        // console.log(nextTrack.t);
        if (nextTrack.t == -1)
            nextTrack.compile();
        let queue = nextTrack.getPlayActions();

        console.log("playing " + nextTrack.name + " from t = " + nextTrack.t);

        queue.unshift(new CallbackAction(() => {
            // trackQueue.shift();
            nextTrack.display();
        }));

        queue.push(new CallbackAction(() => {
            // Go to the next item in playlist
            // playBarIdx = playBarIdx +1;
            // Changing the play bar index triggers the next play(...) call automatically
            playBarIdx.set(idx + 1);
            // console.log("in callback: " + idx);
            if ($playBarIdx >= trackQueue.length) {
                playing = false;
            }

            nextTrack.hidePreview();
        }));

        mainQueue.concatenate(queue);
    }

    function pause() {
        playing = false;

        // Cancel current execution
        mainQueue.reset();
    }

    function skipNext() {
        mainQueue.reset();
        playBarIdx.set($playBarIdx + 1);
    }

    function resume() {
        // console.log("resume clicked");
        // avoid bug if we're already playing
        if (playing)
            return;

        // cancel any active action
        mainQueue.cancelCurrentAction();


        // console.log($playBarIdx);
        // console.log(trackQueue.length)

        if ($playBarIdx == -1) {
            console.log("resumed at 0");
            playBarIdx.set(0);
            playing = true;
            return;
        }

        if ($playBarIdx < 0 || $playBarIdx > trackQueue.length - 1) {
            playing = false;
            return;
        }

        playing = true;
        play($playBarIdx);
        // play();
    }

    function togglePreview() {
        previewActive = !previewActive;

        if (previewActive) {
            previewQueue();
        }
        else {
            hideQueue();
        }
    }

    function previewQueue() {

        trackQueue.forEach((track, index) => {
            track.display(index < $playBarIdx ? "#BFBFBF" : "#D43939");
        })
    }

    function hideQueue() {
        for (let track of trackQueue) {
            track.hide();
        }
    }

    function deleteTrack(idx) {
        trackQueue.splice(idx, 1);
    }



</script>

<style>

    .track-list {
        /* border: 1px solid white; */
        /* border-radius: 5px; */
        overflow: auto;
        margin: 10px 0;
        /* padding: 5px; */
    }


    .player-ctrls {
        display: flex;
        flex-direction: row;
    }


</style>

<div class="player-ctrls">
    <IconButton onclick={() => {resume()}} disabled={playing || trackQueue.length == 0}>
        <i class="material-symbols-outlined">play_arrow</i>
    </IconButton>

    <IconButton onclick={() => {pause()}} disabled={!playing}>
        <i class="material-symbols-outlined">pause</i>
    </IconButton>

    <IconButton onclick={() => {skipNext()}} disabled={$playBarIdx == -1 || $playBarIdx == trackQueue.length - 1}>
        <i class="material-symbols-outlined">skip_next</i>
    </IconButton>
    
    <!-- <IconButton onclick={() => {stopAndCancel()}}>
        <i class="material-symbols-outlined">stop</i>
    </IconButton> -->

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
    {#if trackQueue.length == 0}
        <div class="track">No tracks in queue.</div>
    {/if}

    {#each trackQueue as track, idx}
         <TrackInfo 
            track={track} 
            editable = {idx >= $playBarIdx} 
            isPlaying = {playing && idx == $playBarIdx}
            isHistory = {idx < $playBarIdx}
            isEditing={track == editingTrack} 
            onEdit={() => editingTrack = track} 
            onDelete={() => deleteTrack(idx)}/>
    {/each}

</div>