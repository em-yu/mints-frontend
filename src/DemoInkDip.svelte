<script>
    import { applicationData, programState } from "./ProgramState.svelte";
    import { CallbackAction, mainQueue, Action } from "./ActionQueue.js";
    import Button from "./ui-components/Button.svelte";
    import Slider from "./ui-components/Slider.svelte";
    import Parameter from "./ui-components/Parameter.svelte";
    import { onDestroy } from "svelte";
    import IconButton from "./ui-components/IconButton.svelte";
    import JogUI from "./JogUI.svelte";
    import SmallModal from "./ui-components/SmallModal.svelte";
    import { trackQueue, Track, trackInterruptQueue, QueueMode, playBarIdx } from "./Track.svelte";

    let resetModalOpen = $state(false);

    let playing = $state(false);
    let isRefilling = $state(false);

    let currentDrawTrack = undefined;

    let noiseAmplitude = $state(0);
    let noiseFreq = $state(0);

    onDestroy(() => {
        for (let track of trackQueue) {
            track.hide();
        }
    })


    const drawingScriptID = 2;
    const refillScriptID = 3;

    let drawingIdx = 0;

    function startDrawing() {
        playing = true;
        let script = applicationData.scripts[drawingScriptID];
        let newTrack = new Track(script);
        newTrack.setQueueMode(QueueMode.QUEUE);
        newTrack.arguments["noiseOffset"].value = drawingIdx;
        drawingIdx++; // ensure each drawing is unique
        trackQueue.push(newTrack);

        noiseAmplitude = newTrack.arguments["noiseScale"].value;
        noiseFreq = newTrack.arguments["noiseFrequency"].value;

        // start play
        playBarIdx.set(0);
        let nextTrack = trackQueue[0]; // we assume the queue starts as empty

        // console.log(nextTrack.t);
        if (nextTrack.t == -1)
            nextTrack.compile();
        let queue = nextTrack.getPlayActions();

        console.log("playing " + nextTrack.name + " from t = " + nextTrack.t);

        queue.unshift(new CallbackAction(() => {
            // trackQueue.shift();
            nextTrack.display();
            currentDrawTrack = nextTrack;
            nextTrack.displayPreview(undefined, "#2495D1");
        }));

        queue.push(new CallbackAction(() => {
            // When finished:
            // - set playing to false to change the UI
            playing = false;

            nextTrack.hide();

            // - reset queue
            trackQueue.length = 0;
            playBarIdx.set(-1);
            currentDrawTrack = undefined;
        }));

        mainQueue.concatenate(queue);
    }

    function reset() {
        console.log("reset");
        playing = false;

        // - reset queue
        mainQueue.cancelCurrentAction();
        trackQueue.length = 0;
        playBarIdx.set(-1);

        if (currentDrawTrack != undefined) {
            currentDrawTrack.hide();
        }
    }

    const presetsID = {
        'blue': 0,
        'red': 1,
        'green': 2
    }

    function refillInk(presetName) {
        isRefilling = true;
        let script = applicationData.scripts[refillScriptID];
        let newTrack = new Track(script);
        newTrack.setQueueMode(QueueMode.INSERT);
        let selectedPreset = script.presets[presetsID[presetName]];

        for (let argName of Object.keys(selectedPreset.args)) {
            newTrack.arguments[argName] = selectedPreset.args[argName];
        }

        // Instant play + resume main drawing after
        mainQueue.reset();

        // If the current track was previewing, hide it
        if (trackQueue[$playBarIdx] != undefined)
            trackQueue[$playBarIdx].hidePreview();

        // insert new track + continued current track
        trackQueue.splice($playBarIdx + 1, 0, newTrack);
        if (trackQueue.length > 1) {
            trackQueue.splice($playBarIdx + 2, 0, trackQueue[$playBarIdx]);
        }
        // else {
        //     console.log("not resuming current")
        // }
        playBarIdx.set($playBarIdx + 1);

        newTrack.compile();
        let queue = newTrack.getPlayActions();

        console.log("playing " + newTrack.name + " from t = " + newTrack.t);

        let interruptedTrack = currentDrawTrack;

        queue.unshift(new CallbackAction(() => {
            // trackQueue.shift();
            newTrack.display();
            currentDrawTrack = undefined;
            // newTrack.displayPreview(undefined, "#2495D1");
        }));

        queue.push(new CallbackAction(() => {
            // When finished:
            // - set playing to false to change the UI
            playing = false;

            newTrack.hide();

            // - reset queue
            playBarIdx.set($playBarIdx + 1);
            startDrawing();
            currentDrawTrack = interruptedTrack;
            isRefilling = false;
        }));

        mainQueue.concatenate(queue);
    }

    function previewNoiseParamsChange() {
        if (currentDrawTrack) {
            let updatedVariables = $state({});
            Object.entries(currentDrawTrack.arguments).forEach(([key, value]) => updatedVariables[key] = value.copy());
            updatedVariables["noiseScale"].value = $state.snapshot(noiseAmplitude);
            updatedVariables["noiseFrequency"].value = $state.snapshot(noiseFreq);

            currentDrawTrack.displayPreview(updatedVariables, "#e1cf08");
        }
    }

    function applyNoiseParamsChange() {
        if (currentDrawTrack) {
            currentDrawTrack.arguments["noiseScale"].value = $state.snapshot(noiseAmplitude);
            currentDrawTrack.arguments["noiseFrequency"].value = $state.snapshot(noiseFreq);
            currentDrawTrack.displayPreview(undefined, "#2495D1");
        }
    }

    function clearNoiseParamsChange() {
        if (currentDrawTrack) {
            noiseAmplitude = currentDrawTrack.arguments["noiseScale"].value;
            noiseFreq = currentDrawTrack.arguments["noiseFrequency"].value;
            currentDrawTrack.displayPreview(undefined, "#2495D1");
        }
    }

</script>

<style>
    .container {
        padding: 10px;
        min-width: 300px;
        overflow: hidden;
        display: flex;
        flex-direction: column;
    }

    .ui-block-left {
        border-top: 4px solid #2495D1;
        border-right: 4px solid #2495D1;
        border-bottom: 4px solid #2495D1;
        border-radius: 0 10px 10px 0;
        margin-right: 5px;
        flex-grow: 2;
    }


    .track-ctrls {
        display: flex;
        flex-direction: column;
        gap: 10px;
    }

    .track-ctrls > div {
        display: flex; 
        flex-direction: row; 
        gap: 10px;
        align-items: center;
        /* justify-content: center; */
    }

    .params-actions {
        display: flex;
        gap:10px;
    }
</style>


<div class="container ui-block-left">
    {#if !playing}
    <h2>Jog machine</h2>
    <JogUI switchActivated={true}/>
    {/if}


    <h2>Controls</h2>

    <div class="track-ctrls">
    {#if !playing}
        <div>
            <Button onclick={startDrawing}>
                <i class="material-symbols-outlined">play_arrow</i>
                start
            </Button>
        </div>
        {:else}
            <div>
                <Button onclick={() => {resetModalOpen = true;}}>
                    <i class="material-symbols-outlined">stop</i>
                    stop and reset
                </Button>
            </div>
            {#if resetModalOpen}
                <SmallModal 
                    label="Lose all progress and reset?" 
                    close={() => {resetModalOpen = false;}}
                    actions={{"reset": () => {reset(); resetModalOpen = false}}}
                />
            {/if}
        {/if}

    </div>

    <!-- {#if playing} -->
        <h2>Ink refills</h2>
        <div class="track-ctrls">
            <div>
                <Button onclick={() => refillInk('red')} disabled={isRefilling}>
                    <i class="material-symbols-outlined" style="color:#d83434">water_drop</i>
                    red
                </Button>
            </div>
            <div>
                <Button onclick={() => refillInk('green')} disabled={isRefilling}>
                    <i class="material-symbols-outlined" style="color:#49dd49">water_drop</i>
                    green
                </Button>
            </div>
            <div>
                <Button onclick={() => refillInk('blue')} disabled={isRefilling}>
                    <i class="material-symbols-outlined" style="color:#11478c">water_drop</i>
                    blue
                </Button>
            </div>
        </div>
    <!-- {/if} -->
    <!-- {#if playing && !isRefilling} -->
        <h2>Artwork parameters</h2>
        <div>
            <Parameter label="Noise amplitude">
                <Slider bind:value={noiseAmplitude} min={0} max={20} step={0.5} displayValue/>
            </Parameter>
            <Parameter label="Noise frequency">
                <Slider bind:value={noiseFreq} min={1} max={10} step={0.2} displayValue/>
            </Parameter>
            <div class="params-actions">
                <Button onclick={previewNoiseParamsChange}>
                    <i class="material-symbols-outlined">preview</i> preview
                </Button>
                <Button onclick={applyNoiseParamsChange}>
                    <i class="material-symbols-outlined">check</i> apply
                </Button>
                <Button onclick={clearNoiseParamsChange}>
                    <i class="material-symbols-outlined">close</i> clear
                </Button>
            </div>
        </div>
    <!-- {/if} -->

</div>
