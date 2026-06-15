<script>
    import { programState, read, uiComponents, interpretPoint, interpretProp } from "./ProgramState.svelte.js";
    import Button from "./ui-components/Button.svelte";
    import Viewer from "./Viewer.svelte";
    // import { mainQueue, CallbackAction, Action } from "./ActionQueue.js";
    // import { motionPrograms } from "./MotionPrograms.js";
    // import VariableManager from "./VariableManager.svelte";
    import ApplicationManager from "./ApplicationManager.svelte";
    // import ProgramManager from "./ProgramManager.svelte";
    // import ExecutionUI from "./ExecutionUI.svelte";
    import ScriptManager from "./ScriptManager.svelte";
    import TrackManager from "./TrackManager.svelte";
    import { onMount } from "svelte";
    import { send } from "./websocket.js";

    let mode = $state("EDIT");
    // let mode = $state("PLAY");

    // Debug utility
    onMount(() => {
        let currentAppName = "06-11-test";
        send({
            "event": "GET_APP_DATA",
            "fileName": currentAppName
        })
    })
    
</script>

<style>

    main {
        background-color: rgb(17, 17, 17);
        color: white;
        height: 100%;
        width: 100%;
        overflow: hidden;
        display: flex;
        flex-direction: row;
    }

    .sidebar {
        display: flex;
        flex-direction: column;
    }

    /* .main {
        display: flex;
        flex-direction: column;
        flex-grow: 2;
    } */

    .mode-selector {
        display: flex;
        flex-direction: row;
    }

    .mode-selector > button {
        padding: 10px 20px;
        font-size: 1em;
        border: none;
        margin: 0;
        border-radius: 0;
        background-color: inherit;
        color: inherit;
        cursor: pointer;
        border-radius: 10px 10px 0 0;
    }

    .mode-selector > button:hover {
        background-color: #e1cf08;
        color: black;
    }

    .mode-selector > button.selected {
        background-color: #2495D1;
        color: white;
    }

    .mode-ui {
        display: flex;
        /* min-width: 300px; */
        flex-grow: 2;
        overflow: auto;
        flex-direction: row;
    }

    /* .ui-block-left {
        border-top: 4px solid #2495D1;
        border-right: 4px solid #2495D1;
        border-bottom: 4px solid #2495D1;
        border-radius: 0 10px 10px 0;
    } */

</style>

<main>

    <div class="sidebar">
        <div class="mode-selector">
            <button class:selected={mode == "SETUP"} onclick={() => { mode = "SETUP" }}>
                setup
            </button>
            <button class:selected={mode == "EDIT"} onclick={() => { mode = "EDIT" }}>
                edit
            </button>
            <button class:selected={mode == "PLAY"} onclick={() => { mode = "PLAY" }}>
                play
            </button>
        </div>
        {#if mode == "SETUP"}
            <div class="mode-ui">
                <ApplicationManager/>
            </div>
        {/if}
        {#if mode == "PLAY"}
            <div class="mode-ui">
                <TrackManager/>
            </div>
        {/if}
        {#if mode == "EDIT"}
            <div class="mode-ui">
                <!-- <ApplicationManager/> -->
                <!-- <VariableManager/> -->
                <ScriptManager/>
                <!-- <ProgramManager/> -->
            </div>
        {/if}
    </div>
    <Viewer/>
    <!-- <div class="main">
        <Viewer/>
        {#if mode == "PLAY"}
            <TrackPlayer/>
        {/if}
    </div> -->

</main>



