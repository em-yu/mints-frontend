<script>
    import { onDestroy, onMount } from 'svelte';
    import { send } from "./websocket.js";
    import { mainQueue, CallbackAction, Action } from "./ActionQueue.js";
    import IconButton from './ui-components/IconButton.svelte';
    import { programState } from './ProgramState.svelte.js';

    // let { switchProgram = () => {} } = $props();
    // let { switchActivated = true } = $props();

    // 3D
    // let vector = [0, 0, 0];
    // 4D
    let vector = [];

    for (let dim of programState.dimensions)
        vector.push(0);

    let active = $state(false);


    // Listening to user input
    function handleKeydown(e) {
        // console.log(e);
        if (e.key == 'd') vector[0] = 1;
        if (e.key == 'a') vector[0] = -1;
        if (e.key == 'w') vector[1] = -1;
        if (e.key == 's') vector[1] = 1;
        if (e.key == 'ArrowUp') vector[2] = 1;
        if (e.key == 'ArrowDown') vector[2] = -1;
        if (vector.length > 3) {
            if (e.key == 'ArrowLeft') vector[3] = 1;
            if (e.key == 'ArrowRight') vector[3] = -1;
        }

    }

    function handleKeyUp(e) {
        // console.log(e);
        // let vector = [0, 0];
        if (e.key == 'd') vector[0] = 0;
        if (e.key == 'a') vector[0] = 0;
        if (e.key == 'w') vector[1] = 0;
        if (e.key == 's') vector[1] = 0;
        if (e.key == 'ArrowUp') vector[2] = 0;
        if (e.key == 'ArrowDown') vector[2] = 0;
        if (vector.length > 3) {
            if (e.key == 'ArrowLeft') vector[3] = 0;
            if (e.key == 'ArrowRight') vector[3] = 0;
        }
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

        if (active) {
            activate();
        }


    });

    onDestroy(() => {

        mainQueue.reset();

        // Stop listening for user input
        if (animFrameReq)
            cancelAnimationFrame(animFrameReq);
    });

    function activate() {
        if (mainQueue.currentAction != undefined) {
            console.log("can't start jog while something else is playing");
            return;
        }
        active = true;
        let jogAction = new Action("Jog");
        jogAction.addCancelCallback(() => { 
            active = false;

            // Stop listening for user input
            if (animFrameReq)
                cancelAnimationFrame(animFrameReq);
        });
        mainQueue.append(jogAction);
        jogLoop();
    }

    function deactivate() {
        active = false;
        mainQueue.cancelCurrentAction();

        // Stop listening for user input
        if (animFrameReq)
            cancelAnimationFrame(animFrameReq);
    }

</script>

<style>
    .jog-button {
        display: flex;
        flex-direction: row;
        align-items: center;
        gap: 10px;
    }
</style>

<div class="jog-button">
    {#if !active}
    <IconButton onclick={activate}>
        <i class="material-symbols-outlined">joystick</i>
    </IconButton>
    Click to start
    {:else}
    <IconButton onclick={deactivate}>
        <i class="material-symbols-outlined">stop_circle</i>
    </IconButton>
    Jogging!
    {/if}
</div>

<!-- <div onkeydown={handleKeydown} onkeyup={handleKeyUp} role="none" tabindex="-1">Jog: use keyboard WASD to move machine in XY</div> -->

<svelte:window onkeydown={handleKeydown} onkeyup={handleKeyUp} />