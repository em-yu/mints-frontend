<script>
    import { onDestroy, onMount } from 'svelte';
    import { send } from "./websocket.js";
    import { mainQueue, CallbackAction, Action } from "./ActionQueue.js";

    // let { switchProgram = () => {} } = $props();

    // 3D
    // let vector = [0, 0, 0];
    // 4D
    let vector = [0, 0, 0, 0];


    // Listening to user input
    function handleKeydown(e) {
        console.log(e);
        if (e.key == 'd') vector[0] = 1;
        if (e.key == 'a') vector[0] = -1;
        if (e.key == 'w') vector[1] = -1;
        if (e.key == 's') vector[1] = 1;
        if (e.key == 'ArrowUp') vector[2] = 0.2;
        if (e.key == 'ArrowDown') vector[2] = -0.2;
        if (e.key == 'ArrowLeft') vector[3] = 0.2;
        if (e.key == 'ArrowRight') vector[3] = -0.2;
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
        if (e.key == 'ArrowLeft') vector[3] = 0;
        if (e.key == 'ArrowRight') vector[3] = 0;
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
        console.log("Jog program mount");

        mainQueue.append(new Action("Jog"));

        jogLoop();

    });

    onDestroy(() => {

        mainQueue.reset();

        // Stop listening for user input
        if (animFrameReq)
            cancelAnimationFrame(animFrameReq);
    });

</script>


<div onkeydown={handleKeydown} onkeyup={handleKeyUp} role="none" tabindex="-1">Jog: use keyboard WASD to move machine in XY</div>

<!-- <svelte:window onkeydown={handleKeydown} onkeyup={handleKeyUp} /> -->