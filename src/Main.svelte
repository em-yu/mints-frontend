<script>
    import { send } from "./websocket.js";
    import { programState, registerStatusChangeCallback, freezeCurrentProgramState } from "./ProgramState.svelte.js";
    import Button from "./ui-components/Button.svelte";
    import VectorInput from "./ui-components/VectorInput.svelte";
    import Viewer from "./Viewer.svelte";
    import ToggleSelect from "./ui-components/ToggleSelect.svelte";

    import PathMakingProgram from "./PathMakingProgram.svelte";
    import PathPlayingProgram from "./PathPlayingProgram.svelte";
    import PathPlayingProgram2 from "./PathPlayingProgram2.svelte";
    import SVGLoader from "./SVGLoader.svelte";

    import { ActionQueue, mainQueue, Action } from "./ActionQueue.js";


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
                saveKey: "DIP_PATH_1", 
                ctrlProgram: "Jog"
            } 
        },
        "play_main": { 
            name: "Play SVG", 
            component: PathPlayingProgram2, 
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
        "play_dip_ink": { 
            name: "Dip in ink", 
            component: PathPlayingProgram, 
            display: true, 
            props: {
                playKey: "DIP_PATH_1", 
                ctrlProgram: "Execute",
                autoPlayMode: true, 
            } 
        },
        "play_dip_water": { 
            name: "Dip in water", 
            component: PathPlayingProgram, 
            display: true, 
            props: {
                playKey: "DIP_PATH_2", 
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

    // const eventPlugBoard = {
       
    //     "pause": {
    //         "FINISHED": "play_dip"
    //     },
    //     "play_dip": {
    //         "FINISHED": "play_main"
    //     },

    // }

    const buttonPlugBoard = {
        "load": {
            "Play Main Drawing": "play_main",
            "Record Dipping": "record_dip",
        },
        "record_dip": {
            "Play Main Drawing": "play_main"
        }
    }

    // Maybe define these interrupt actions independently so that they can be assigned to different programs
    // (eg if we were to have different kinds of paths we can play)
    const interruptActions = {
        "play_main": {
            "Dip Brush in ink": ["pause", "play_dip_ink"],// "resume"],
            "Dip Brush in water": ["pause", "play_dip_water"],// "resume"],
            "Dip Brush in both": ["pause", "play_dip_water", "play_dip_ink"],// "resume"],
        },
    };

    let activeProgramKey = $state("load")
    let activeProgram = $derived(programs[activeProgramKey]);

    let initProps = $state({});

    function switchProgram(newProgram, loadProps = {}) {
        // freezeCurrentProgramState(activeProgramKey, programState.program.data);
        activeProgramKey = newProgram;
        initProps = loadProps;
    }

    let programResolveCallbacks = {};

    async function queuePrograms(mainProgram, interruptProgramsList) {
        programResolveCallbacks = {};
        let fnList = interruptProgramsList.map((program) => {
            let programFn = (resolve, reject) => {
                // Switch program
                console.log(`switching from ${activeProgramKey} to ${program}`);
                switchProgram(program);
                // Once the program is done, resolve the promise
                programResolveCallbacks[program] = resolve;
            };
            return programFn;
        });

        // Save main program state
        let interruptedProgramState = programState.program.data;

        // Chain promises
        fnList.reduce(
            (chain, fn) => {
                return chain.then(val => {
                    return new Promise((resolve, reject) => {
                        fn(resolve, reject);
                    });
                })
            }, 
            Promise.resolve() // initial value
        ).then(res => {
            console.log("done with queue!");
            // Go back to initial program
            console.log(interruptedProgramState);
            switchProgram(mainProgram, interruptedProgramState);
        });

    }

    function testPause() {
        console.log("CLICK PAUSE");
        let interruptQueue1 = new ActionQueue();
        // TODO: change the 3D view to display the other toolpath
        // Pen up
        interruptQueue1.addToQueue("GO_TO", {"target": [programState.machine.x, programState.machine.y, 10]});

        // Other motions
        interruptQueue1.addToQueue("GO_TO", {"target": [0, 0, -10]});
        interruptQueue1.addToQueue("GO_TO", {"target": [1, 1, 20]});

        // Resume (go back to place of interruption)
        // TODO: if we are in a travel move, then no need to append these
        let interruptQueue2 = new ActionQueue();
        interruptQueue2.addToQueue("GO_TO", {"target": [programState.machine.x, programState.machine.y, 10]});
        interruptQueue2.addToQueue("GO_TO", {"target": [programState.machine.x, programState.machine.y, programState.machine.z]});
        mainQueue.pauseAndResumeAfter([interruptQueue1, interruptQueue2]);

        // Whenever the interrupt is done, switch view back to the main program
        // TODO: i should figure out how we make this cause the view to change
        interruptQueue1.registerResolveCallback(() => console.log("done with pausing 1"));
        interruptQueue2.registerResolveCallback(() => console.log("done with pausing 2"));

        // let interruptActions = [];
        // // Pen up
        // interruptActions.push(new Action("GO_TO", {"target": [programState.machine.x, programState.machine.y, 10]}));
        // // Other motions
        // interruptActions.push(new Action("GO_TO", {"target": [0, 0, -10]}));
        // interruptActions.push(new Action("GO_TO", {"target": [1, 1, 20]}));

        // // Resume (go back to place of interruption)
        // // TODO: if we are in a travel move, then no need to append these
        // interruptActions.push(new Action("GO_TO", {"target": [programState.machine.x, programState.machine.y, 10]}));
        // interruptActions.push(new Action("GO_TO", {"target": [programState.machine.x, programState.machine.y, programState.machine.z]}));
        // mainQueue.pauseAndResumeAfter(interruptActions);
    }

    // function triggerEventTransition(eventKey) {
    //     // TODO: here maybe make sure we save the current program data in store
    //     if (activeProgramKey in eventPlugBoard && eventKey in eventPlugBoard[activeProgramKey]) {
    //         // Save state
    //         switchProgram(eventPlugBoard[activeProgramKey][eventKey]);
    //     }
    // }

    const onStatusChange = (status) => {
        console.log("status changed to:");
        console.log(status);

        if (status == "FINISHED") {
            if (activeProgramKey in programResolveCallbacks) {
                console.log("calling promise resolve");
                programResolveCallbacks[activeProgramKey]();
            }
            // triggerEventTransition("FINISHED");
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
        <activeProgram.component {...activeProgram.props} initProps={initProps}/>

        {#if (activeProgramKey in buttonPlugBoard)}
        <h2>Switching programs</h2>
        {#each Object.entries(buttonPlugBoard[activeProgramKey]) as [key, value]}
            <Button onclick={() => { switchProgram(value); }}>
            {key}
            </Button>
        {/each}
        {/if}

        {#if (activeProgramKey in interruptActions)}
        <h2>Interrupt actions queues</h2>
        {#each Object.entries(interruptActions[activeProgramKey]) as [key, value]}
            <!-- <Button onclick={() => { queuePrograms(activeProgramKey, value); }}> -->
            <Button onclick={() => { testPause(); }}>
            {key}
            </Button>
        {/each}
        {/if}
    </div> 
    <!-- <div> -->
        <Viewer/>
    <!-- </div> -->
</main>



