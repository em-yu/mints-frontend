<script>
    import { onDestroy, onMount, untrack } from 'svelte';
    import Button from "./ui-components/Button.svelte";
    import { send } from "./websocket.js";
    import { addValueToArray, programState, read, registerStatusChangeCallback } from "./ProgramState.svelte";
    import { initLine, addToScene, deleteFromScene, addSegmentinLine } from "./threeScene.js";
    import { mainQueue, CallbackAction, Action } from "./ActionQueue.js";


    let { 
            playKey, 
            ctrlProgram, 
            relativeMode = false, 
            autoPlayMode = false, 
            initProps = {}
        } = $props();

    let pathObject;

    // let retractZ = 5;

    onMount(() => {
        // init();
        // console.log(programKey);
    });

    onDestroy(() => {
        deleteFromScene(pathObject);
        sendToSocket("PAUSE_PROGRAM");
    });

    $effect(() => {
        console.log(playKey);
        console.log(initProps);
        console.log("props changed");
        // Run init without tracking changes on the variables inside it
        untrack(() => init());

    });

    function init() {
        // TODO: wrap up program lifecycle logic instead of always repeating the pause/switch/start
        // Pause whatever is the current active program
        // sendToSocket("PAUSE_PROGRAM");
        // Read prior program state?
        // console.log(programState.program);

        // Switch program
        // send({
        //     "event": "SWITCH_PROGRAM",
        //     "input_data": ctrlProgram
        // });

        loadPath();

        // if (autoPlayMode)
            // startPlay();
    }

    function sendToSocket(event) {
        send({
            "event": event
        })
    }

    // -- Transmit user input to control loop -- 
    // Pre-defined path positions
    function loadPath() {
        let segments2D = read(playKey);

        console.log(segments2D);

        let machinePos = [programState.machine.x, programState.machine.y, programState.machine.z];

        let pathPts = [];

        // Queue the motions
        let Z_UP = 10;
        let Z_DOWN = 0;

        segments2D.forEach(segmentPts => {
            segmentPts.forEach((pt, idx) => {
                // Travel to first point
                if (idx == 0) {
                    // queue go to pt, Z_UP
                    let targetStart = [pt[0], pt[1], Z_UP];
                    mainQueue.append(new Action("GO_TO", {"target": targetStart}));
                    pathPts.push(targetStart);
                }

                // queue go to pt, Z_DOWN
                let target = [pt[0], pt[1], Z_DOWN];

                mainQueue.append(new Action("GO_TO", {"target": target}));

                pathPts.push(target);
                
                if (idx == segmentPts.length - 1) {
                    // queue go to pt, Z_UP
                    let targetEnd = [pt[0], pt[1], Z_UP];
                    mainQueue.append(new Action("GO_TO", {"target": targetEnd}));
                    pathPts.push(targetEnd);
                }
            })
        })

        mainQueue.append(new CallbackAction(() => console.log("finished executing main path")));
        // Note: just adding with then doesn't really work in cases where we rebuild the queue after an insertion
        // mainQueue.promiseTail.then(() => console.log("done with playing path"));

        // TODO: do we even need relative mode??
        // if (relativeMode) {
        //     let pathPtsAbs = []; // make sure to make a copy and not modify in place
        //     for (let i = 0; i < pathPts.length; i++) {
        //         pathPtsAbs.push([pathPts[i][0] + machinePos[0], pathPts[i][1] + machinePos[1], pathPts[i][2] + machinePos[2]]);
        //     }
        //     pathPts = pathPtsAbs;
        // }

        // preview
        if (pathPts != undefined && pathPts.length > 0) {
            // Initialize 3D viewer primitives
            if (pathObject)
                deleteFromScene(pathObject);
            pathObject = initLine();
            addToScene(pathObject);

            // preview travel move
            addSegmentinLine(pathObject, machinePos, pathPts[0], "#f5dd42");

            for (let i = 0; i < pathPts.length - 1; i++) {
                let ptA = pathPts[i];
                let ptB = pathPts[i + 1];
                addSegmentinLine(pathObject, ptA, ptB, "#2495D1");
            }
        }

        console.log("executing path");
        

        // send to control program
        // TODO: set it up so that we send the correct t value if resuming
        // let t = "t" in initProps ? initProps.t : -1;
        // console.log(`t = ${t}`);
        // send({
        //     "event": "SET",
        //     "input_data": { "path": pathPts, "t": t }
        // })
    }



    function startPlay() {
        console.log("play from PathPlayingProgram");
        sendToSocket("START_PROGRAM");
    }




</script>

<!-- <style>
    .program-controls {
        display: flex;
        flex-direction: row;
        gap: 10px;
    }
</style> -->

<!-- <div class="program-controls">
    <Button onclick={startPlay}>
        start
    </Button>
    {#each transitions as transition}
        <Button onclick={() => onTransition(transition.eventKey)}>
            {transition.name}
        </Button>
    {/each}
</div> -->