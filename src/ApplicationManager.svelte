<script>
    import Parameter from "./ui-components/Parameter.svelte";
    import Button from "./ui-components/Button.svelte";
    import { send, saveApplicationData } from "./websocket.js";
    import { onMount } from "svelte";

    let currentAppName = "06-11-test";
    // let currentAppName = "row_by_row_params";
    // let currentAppName = "noisy_lines_dip_7x10";

    // debug utility
    // onMount(() => {
    //     loadApplication();
    // })

    function loadApplication() {
        send({
            "event": "GET_APP_DATA",
            "fileName": currentAppName
        })
    }

    function saveApplication() {
        saveApplicationData(currentAppName);
    }

</script>


<style>
    .container {
        /* border-bottom: 1px white solid; */
        padding: 10px;
        border-right: 1px white solid;
    }

    .main-controls {
        display: flex;
        flex-direction: row;
        gap: 10px;
    }
</style>


<div class="container">

    <h2>Application</h2>
    
    <Parameter label="Application name">
        <input bind:value={currentAppName}/>
    </Parameter>

    <div class="main-controls">
        <Button onclick={loadApplication}>
            Load
        </Button>

        <Button onclick={saveApplication}>
            Save
        </Button>
    </div>


</div> 