<script>
    import { onDestroy, onMount } from 'svelte';
    import Button from "./ui-components/Button.svelte";
    import { send } from "./websocket.js";
    import { addValueToArray, programState, read } from "./ProgramState.svelte";
    import { initLine, addToScene, deleteFromScene, addSegmentinLine } from "./threeScene.js";

    let { saveKey } = $props();

    // let saveKey = "DIP_PATH";

    let vector = [0, 0, 0];

    // -- State visualization -- 
    let pathObject;

    function formatArray(arr) {
        if (arr == undefined)
            return "[]";
        // $inspect(arr);
        let s = ""
        for (let i = 0; i < arr.length; i++) {
            s += `[ ${arr[i][0]}, ${arr[i][1]}, ${arr[i][2]} ]`;
            s += i < arr.length - 1 ? ",<br/>" : "";
        }
        return s;
    }


    // -- Program state management interactions (program loop) -- 
    function saveCurrentPosition() {
        const currentPosition = programState.machine;
        // warning: make sure to make a copy of the position to save it
        addValueToArray(saveKey, [currentPosition.x, currentPosition.y, currentPosition.z]);

        // Update viewer
        const pathPts = read(saveKey)
        if (pathPts.length > 1) {
            console.log(read(saveKey));
            let ptA = pathPts[pathPts.length - 2];
            let ptB = pathPts[pathPts.length - 1];
            addSegmentinLine(pathObject, ptA, ptB);
        }
    }


    // Listening to user input
    function handleKeydown(e) {
        console.log(e);
        if (e.key == 'd') vector[0] = 1;
        if (e.key == 'a') vector[0] = -1;
        if (e.key == 'w') vector[1] = -1;
        if (e.key == 's') vector[1] = 1;
        if (e.key == 'ArrowUp') vector[2] = 1;
        if (e.key == 'ArrowDown') vector[2] = -1;
    }

    function handleKeyUp(e) {
        console.log(e);
        // let vector = [0, 0];
        if (e.key == 'd') vector[0] = 0;
        if (e.key == 'a') vector[0] = 0;
        if (e.key == 'w') vector[1] = 0;
        if (e.key == 's') vector[1] = 0;
        if (e.key == 'ArrowUp') vector[2] = 0;
        if (e.key == 'ArrowDown') vector[2] = 0;
    }

    // -- Transmit real-time user input updates to control loop -- 
    let animFrameReq;
    function jogLoop() {
        // console.log("jog loop");
        send({
            "event": "SET",
            "input_data": { "direction": vector }
        })

        animFrameReq = requestAnimationFrame(jogLoop);
    }


    onMount(() => {
        console.log("PathMaking mount");
        console.log(read(saveKey));
        send({
            "event": "SWITCH_PROGRAM",
            "input_data": "Jog"
        });

        send({
            "event": "START_PROGRAM" // start by default
        })


        jogLoop();

        // Initialize 3D viewer primitives
        pathObject = initLine();
        addToScene(pathObject);

        // Update viewer
        const pathPts = read(saveKey);
        if (pathPts != undefined && pathPts.length > 1) {
            for (let i = 0; i < pathPts.length - 1; i++) {
                let ptA = pathPts[i];
                let ptB = pathPts[i + 1];
                addSegmentinLine(pathObject, ptA, ptB);
            }
        }
    });

    onDestroy(() => {
        deleteFromScene(pathObject);

        // Stop listening for user input
        if (animFrameReq)
            cancelAnimationFrame(animFrameReq);
    });

</script>


<div>Jog: use keyboard WASD to move machine in XY</div>
<div>Add current point to path:</div>

<Button onclick={() => saveCurrentPosition()}>
    add point
</Button>

<div>
    path = <br/>
        {@html formatArray(read(saveKey))} <br/>
</div>

<svelte:window onkeydown={handleKeydown} onkeyup={handleKeyUp} />