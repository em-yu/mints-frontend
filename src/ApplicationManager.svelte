<script>
    import Parameter from "./ui-components/Parameter.svelte";
    import Button from "./ui-components/Button.svelte";
    import { send, saveApplicationData } from "./websocket.js";

    let currentAppName = "application";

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

</style>


<div>

    <h2>Application</h2>
    
    <Parameter label="Application name">
        <input bind:value={currentAppName}/>
    </Parameter>

    <Button onclick={loadApplication}>
        Load
    </Button>

    <Button onclick={saveApplication}>
        Save
    </Button>


</div> 