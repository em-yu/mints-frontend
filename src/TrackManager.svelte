<script>
    import { applicationData, programState } from "./ProgramState.svelte";
    import { CallbackAction, mainQueue, Action } from "./ActionQueue.js";
    import Button from "./ui-components/Button.svelte";
    import Parameter from "./ui-components/Parameter.svelte";
    import { onDestroy } from "svelte";
    import TrackPlayer from "./TrackPlayer.svelte";
    import TrackCreate from "./TrackCreate.svelte";
    import TrackEdit from "./TrackEdit.svelte";


    let sidePanelMode = $state(undefined);

</script>

<style>
    .container {
        padding: 10px;
        min-width: 200px;
        overflow: auto;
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


<div class="container ui-block-left">
    <h2>Tracks</h2>

    <TrackPlayer/>

    <Button onclick={() => {sidePanelMode = "add"}}>
        Add track
    </Button>

</div>
{#if sidePanelMode == "add"}
    <div class="container ui-block">
        <h2>Add</h2>

        <TrackCreate/>
        <Button onclick={() => {sidePanelMode = undefined}}>close</Button>

    </div>
{:else if sidePanelMode == "edit"}
    <div class="container ui-block">
        <h2>Edit</h2>

        <TrackEdit/>
        <Button onclick={() => {sidePanelMode = undefined}}>close</Button>
    </div>
{/if}