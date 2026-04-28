<script>
    import { send } from "./websocket.js";
    import { programState, registerStatusChangeCallback, freezeCurrentProgramState } from "./ProgramState.svelte.js";
    import Button from "./ui-components/Button.svelte";
    import VectorInput from "./ui-components/VectorInput.svelte";
    import Viewer from "./Viewer.svelte";
    import ToggleSelect from "./ui-components/ToggleSelect.svelte";

    import PathMakingProgram from "./PathMakingProgram.svelte";
    import PathPlayingProgram from "./PathPlayingProgram.svelte";
    import SVGLoader from "./SVGLoader.svelte";


    let programs = {
        "load": { 
            name: "Load SVG", 
            component: SVGLoader, 
            display: true, 
            props: {
                loadKey: "MAIN_DRAWING", 
                scale: 0.25, 
                ctrlProgram: undefined
            } 
        },
        "record_dip": { 
            name: "Record Dip Path", 
            component: PathMakingProgram, 
            display: true, 
            props: {
                saveKey: "DIP_PATH", 
                ctrlProgram: "Jog"
            } 
        },
        "play_main": { 
            name: "Play SVG", 
            component: PathPlayingProgram, 
            display: true, 
            props: {
                playKey: "MAIN_DRAWING", 
                ctrlProgram: "Execute",
                autoPlayMode: true, 
                // transitions: [
                //     {
                //         "name": "pause",
                //         "eventKey": "FN_PAUSE"
                //     }
                // ]
            } 
        },
        "play_dip": { 
            name: "Play Dip Path", 
            component: PathPlayingProgram, 
            display: true, 
            props: {
                playKey: "DIP_PATH", 
                ctrlProgram: "Execute",
                autoPlayMode: true, 
            } 
        },
        "pause": { 
            name: "Pausing", 
            component: PathPlayingProgram, 
            display: true, 
            props: {
                playKey: "RETRACT_PATH", 
                relativeMode: true, 
                autoPlayMode: true, 
                ctrlProgram: "Execute"
            } 
        },
    }

    const eventPlugBoard = {
       
        "pause": {
            "FINISHED": "play_dip"
        },
        "play_dip": {
            "FINISHED": "play_main"
        },

    }

    const buttonPlugBoard = {
        "play_main": {
            "Dip Brush": "pause"
        },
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
        freezeCurrentProgramState(activeProgramKey, programState.program.data);
        activeProgramKey = newProgram;
    }

    function triggerEventTransition(eventKey) {
        // TODO: here maybe make sure we save the current program data in store
        if (activeProgramKey in eventPlugBoard && eventKey in eventPlugBoard[activeProgramKey]) {
            // Save state
            switchProgram(eventPlugBoard[activeProgramKey][eventKey]);
        }
    }

    const onStatusChange = (status) => {
        console.log("status changed to:");
        console.log(status);

        if (status == "FINISHED") {
            triggerEventTransition("FINISHED");
        }
    }

    registerStatusChangeCallback(onStatusChange);

    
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

.active {
    color: #c54edd;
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

        <h2>Programs</h2>
        <!-- <div> -->
            <!-- <ToggleSelect options={Object.entries(programs).filter((o) => o[1].display).map((o) => { return {"value": o[0], "label": o[1].name}})} bind:value={activeProgramKey}/> -->
        <!-- </div> -->
         {#each Object.entries(programs) as [key, value]}
         <div class:active={key === activeProgramKey}>{value.name}</div>
         {/each}

        <h2>Program commands</h2>
        <div>
            Key = {activeProgramKey}
        </div>
        <activeProgram.component {...activeProgram.props}/>

        <!-- TODO: also only put this if there are some BTN_ options -->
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



