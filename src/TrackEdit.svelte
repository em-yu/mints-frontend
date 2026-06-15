<script>
    import { applicationData, programState } from "./ProgramState.svelte";
    import { CallbackAction, mainQueue, Action } from "./ActionQueue.js";
    import Button from "./ui-components/Button.svelte";
    import Parameter from "./ui-components/Parameter.svelte";
    import { onDestroy } from "svelte";



</script>

<style>
    .container {
        padding: 10px;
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


<div class="container">
    <h2>Scripts</h2>


</div>