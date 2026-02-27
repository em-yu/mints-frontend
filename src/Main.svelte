<script>
    import { send } from "./websocket.js";
    import { machineState } from "./MachineState.svelte.js";
    import Button from "./ui-components/Button.svelte";

    function sendToSocket(event) {
        send({
            "event": event
        })
    }
    
</script>

<style>

main {
    background-color: rgb(17, 17, 17);
    height: 100%;
    width: 100%;
    overflow: hidden;
    display: flex;
    flex-direction: column;
    gap: 5px;
    color: white;
    padding: 20px;
}

.program-controls {
    display: flex;
    flex-direction: row;
}

</style>

<main>
    <h1>Motion Programming UI</h1>

    <div>
        position = {machineState.x}, {machineState.y}, {machineState.z}
    </div>

    <div class="program-controls">
        <Button onclick={() => sendToSocket("START_PROGRAM")}>
            start
        </Button>
    </div>
</main>