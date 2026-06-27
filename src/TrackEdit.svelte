<script>
    import { onMount } from "svelte";
    import { applicationData } from "./ProgramState.svelte";
    import { trackQueue, Track, trackInterruptQueue } from "./Track.svelte";
    import TrackVariablesEdit from "./TrackVariablesEdit.svelte";
    import Button from "./ui-components/Button.svelte";
    import IconButton from "./ui-components/IconButton.svelte";
    import Parameter from "./ui-components/Parameter.svelte";
    import VariableInputUI from "./VariableInputUI.svelte";

    // let focusedScript = $state(undefined);

    let { editTrack } = $props();

    let updatedVariables = $state({});
    // $derived.by(() => {
    //     let args = {};
    //     Object.entries(editTrack.arguments).forEach(([key, value]) => args[key] = value.copy())
    //     return args;
    // })

    onMount(() => {
        if (editTrack)
            Object.entries(editTrack.arguments).forEach(([key, value]) => updatedVariables[key] = value.copy())
    })

    function applyNow() {
        // console.log($state.snapshot(updatedVariables));
        // Apply copies
        Object.keys(editTrack.arguments).forEach(key => editTrack.arguments[key] = updatedVariables[key].copy())
        editTrack.hidePreview();
    }

    function previewNow() {
        if (editTrack)
            editTrack.displayPreview(updatedVariables, "#e1cf08");
    }

    // let selectedPreset = $state(undefined);




</script>

<style>
    .pads-container {
        display: flex;
        flex-direction: column;
        gap: 10px;
        overflow: auto;
    }

    .track-edit-apply-ctrls {
        display: flex;
        flex-direction: column;
        gap: 5px;
    }

    /* .apply-ctrl {
        display: flex;
        flex-direction: row;
        justify-content: space-between;
    } */

    /* .var-input {
        display: flex;
        flex-direction: row;
        justify-content: space-between;
        align-items: center;
        font-size: 0.8em;
    } */
</style>

<div class="pads-container">


    <TrackVariablesEdit track={editTrack} bind:writeArgs={updatedVariables}/>

    <div class="track-edit-apply-ctrls">
        <Button onclick={previewNow}>Preview</Button>
        <Button onclick={applyNow}>Apply now</Button>

        <!-- <div class="apply-ctrl">
            <input type="number"/>
            <Button>Fade in</Button>
        </div> -->
    </div>

    <!-- TODO: in the future add buttons to apply the changes of variables only whenever this gets clicked -->
</div>