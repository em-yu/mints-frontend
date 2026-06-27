<script>
    import { Track } from "./Track.svelte";
    import IconButton from "./ui-components/IconButton.svelte";


    let { track, isPlaying = false, isEditing = false, isHistory = false, editable = false, onEdit = () => {}, onDelete = () => {} } = $props();

    let showParams = $state(false);

</script>

<style>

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

    .track-actions {
        display: flex;
        flex-direction: row;
        gap: 2px;
        align-items: center;
    }

    .track-info {
        color: rgb(103, 103, 103);
        font-size: 0.8em;
    }
</style>


<div class="track" 
    class:playing={isPlaying}
    class:editing={isEditing}
    class:history={isHistory}
    >
        <div class="track-header">
            <div class="track-actions">
            {track.name}
            {#if !showParams}
                <IconButton onclick={() => {showParams = true;}}>
                    <i class="material-symbols-outlined">arrow_drop_down</i>
                </IconButton>
            {:else}
                <IconButton onclick={() => {showParams = false;}}>
                    <i class="material-symbols-outlined">arrow_drop_up</i>
                </IconButton>
            {/if}
            </div>

            {#if editable}
            <div class="track-actions">
                {#if !track.previewing}
                <IconButton onclick={() => {track.displayPreview(undefined, "#2495D1")}}>
                    <i class="material-symbols-outlined">preview</i>
                </IconButton>
                {:else}
                <IconButton onclick={() => {track.hidePreview()}}>
                    <i class="material-symbols-outlined">preview_off</i>
                </IconButton>
                {/if}

                <IconButton onclick={onEdit}>
                    <i class="material-symbols-outlined">edit</i>
                </IconButton>

                {#if !isPlaying}
                <IconButton onclick={onDelete}>
                    <i class="material-symbols-outlined">delete_forever</i>
                </IconButton>
                {/if}
            </div>
            {/if}
        </div>
        {#if showParams}
        <!-- WARNING: this always shows the current active params for a track, so it won't be accurate for interrupted+resumed tracks in history..IconButton. -->
        <div class="track-info">
            {#each Object.entries(track.arguments) as [argName, variable]}
                {argName} = {variable.print()} <br/>
            {/each}
        </div>
        {/if}
    </div>