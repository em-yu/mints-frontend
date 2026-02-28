<script>
    import { send } from "./websocket.js";
    import { programState } from "./ProgramState.svelte.js";
    import Button from "./ui-components/Button.svelte";
    import VectorInput from "./ui-components/VectorInput.svelte";
    import Viewer from "./Viewer.svelte";

    function sendToSocket(event) {
        send({
            "event": event
        })
    }

    function addNewPathPoint(x, y, z) {
        console.log(`${x}, ${y}, ${z}`);
        send({
            "event": "SEND",
            "input_data": { "path_pt": [x, y, z] }
        })
    }

    function formatArray(arr) {
        let s = "["
        for (let i = 0; i < arr.length; i++) {
            if (Array.isArray(arr[i])) {
                s += formatArray(arr[i]);
                s += i < arr.length - 1 ? ",<br/> " : "]";
            }
            else {
                s += arr[i].toFixed(3);
                s += i < arr.length - 1 ? ", " : "]";
            }
        }
        return s;
    }

    let inputValues = {'x': 0, 'y': 0, 'z': 0};
    
</script>

<style>

main {
    background-color: rgb(17, 17, 17);
    height: 100%;
    width: 100%;
    overflow: hidden;
    display: flex;
    flex-direction: row;
}

.control-bar {
    display: flex;
    flex-direction: column;
    gap: 5px;
    color: white;
    padding: 20px;
    min-width: 300px;
}

.program-controls {
    display: flex;
    flex-direction: row;
    gap: 10px;
}

</style>

<main>
    <div class="control-bar">
        <!-- <h1>Motion Programming UI</h1> -->

        <h2>State</h2>
        <div>
            position = [ {programState.machine.x.toFixed(3)}, {programState.machine.y.toFixed(3)}, {programState.machine.z.toFixed(3)} ]
        </div>

        <div>
            program status = {programState.program.status} <br/>
            program data = <br/>
            {#each Object.entries(programState.program.data) as [key, value]}
                {key}: <br/>
                {@html Array.isArray(value) ? formatArray(value) : value}
            {/each}
        </div>

        <h2>Program commands</h2>
        <div class="program-controls">
            <!-- Add pt to path: TODO: X, Y, Z inputs + button -->
            <VectorInput values={inputValues} update={() => console.log(inputValues)}/>
            <Button onclick={() => addNewPathPoint(inputValues['x'], inputValues['y'], inputValues['z'])}>
                add point
            </Button>
        </div>

        <!-- <h2>Program</h2> -->
        <div class="program-controls">
            <Button onclick={() => sendToSocket("START_PROGRAM")}>
                start
            </Button>
            <Button onclick={() => sendToSocket("PAUSE_PROGRAM")}>
                pause
            </Button>
            <Button onclick={() => sendToSocket("RESUME_PROGRAM")}>
                resume
            </Button>
        </div>
    </div> 
    <!-- <div> -->
        <Viewer/>
    <!-- </div> -->
</main>