<script>
    import { send } from "./websocket.js";
    import { programs, programState, registerStatusChangeCallback, freezeCurrentProgramState } from "./ProgramState.svelte.js";
    import Button from "./ui-components/Button.svelte";
    import VectorInput from "./ui-components/VectorInput.svelte";
    import Viewer from "./Viewer.svelte";
    import ToggleSelect from "./ui-components/ToggleSelect.svelte";

    import PathMakingProgram from "./PathMakingProgram.svelte";
    import PathPlayingProgram from "./PathPlayingProgram.svelte";
    import PathPlayingProgram2 from "./PathPlayingProgram2.svelte";
    import SVGLoader from "./SVGLoader.svelte";

    import { mainQueue, Action } from "./ActionQueue.js";


    const buttonPlugBoard = {
        "load": {
            "Play Main Drawing": "play_main",
            "Record Dipping": "record_dip",
        },
        "record_dip": {
            "Play Main Drawing": "play_main"
        }
    }


    let activeProgramKey = $state("load")
    let activeProgram = $derived(programs[activeProgramKey]);

    function switchProgram(newProgram) {
        activeProgramKey = newProgram;
    }


    function testPause() {
        console.log("CLICK PAUSE");

        let interruptActions = [];
        // Pen up
        interruptActions.push(new Action("GO_TO", {"target": [programState.machine.x, programState.machine.y, 10]}));
        // Other motions
        interruptActions.push(new Action("GO_TO", {"target": [0, 0, -10]}));
        interruptActions.push(new Action("GO_TO", {"target": [1, 1, 20]}));

        // Resume (go back to place of interruption)
        // TODO: if we are in a travel move, then no need to append these
        interruptActions.push(new Action("GO_TO", {"target": [programState.machine.x, programState.machine.y, 10]}));
        interruptActions.push(new Action("GO_TO", {"target": [programState.machine.x, programState.machine.y, programState.machine.z]}));
        mainQueue.insert(interruptActions);

        // mainQueue.reset();
    }


    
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

.control-bar {
    display: flex;
    flex-direction: column;
    gap: 5px;
    color: inherit;
    background-color: inherit;
    padding: 20px;
    min-width: 300px;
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
            program status = {programState.program.status}
        </div>


        <h2>Program commands</h2>
        <!-- <div>
            Key = {activeProgramKey}
        </div> -->
        <activeProgram.component {...activeProgram}/>

        {#if (activeProgramKey in buttonPlugBoard)}
        <h2>Switching programs</h2>
        {#each Object.entries(buttonPlugBoard[activeProgramKey]) as [key, value]}
            <Button onclick={() => { switchProgram(value); }}>
            {key}
            </Button>
        {/each}
        {/if}

    </div> 
    <!-- <div> -->
        <Viewer/>
    <!-- </div> -->
</main>



