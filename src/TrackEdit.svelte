<script>
    import { applicationData } from "./ProgramState.svelte";
    import { trackQueue, Track, trackInterruptQueue } from "./Track.svelte";
    import TrackVariablesEdit from "./TrackVariablesEdit.svelte";
    import IconButton from "./ui-components/IconButton.svelte";
    import Parameter from "./ui-components/Parameter.svelte";
    import VariableInputUI from "./VariableInputUI.svelte";

    // let focusedScript = $state(undefined);

    let { editTrack } = $props();

    // let selectedPreset = $state(undefined);




</script>

<style>
    .pads-container {
        display: flex;
        flex-direction: column;
        gap: 10px;
        overflow: auto;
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


    <TrackVariablesEdit track={editTrack}/>

    <!-- TODO: in the future add buttons to apply the changes of variables only whenever this gets clicked -->
</div>