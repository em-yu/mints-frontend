<script>
    import Parameter from "./ui-components/Parameter.svelte";
    import Button from "./ui-components/Button.svelte";
    import { send, saveApplicationData, testStart } from "./websocket.js";
    import { applicationData, programState } from "./ProgramState.svelte";
    import { onMount } from "svelte";
    import SmallModal from "./ui-components/SmallModal.svelte";

    // const defaultLoadApp = "06-22-test-potterbot";
    // const defaultLoadApp = "06-23-potterbot-live-droops";
    // const defaultLoadApp = "06-24-potterbot-wavy";
    // const defaultLoadApp = "06-25-potterbot-stacked-vase-3mm";
    // const defaultLoadApp = "06-29-slip-drip-concentric";
    // const defaultLoadApp = "06-30-slip-drip-cast";
    // const defaultLoadApp = "07-01-slip-drip-cast-form";
    // const defaultLoadApp = "06-30-axidraw-ink-dip";
    // const defaultLoadApp = "10-14-axidraw-ink-dip-a5";
    // const defaultLoadApp = "11-05-axidraw-write-a5";
    // const defaultLoadApp = "07-15-slip-drip-demo";
    const defaultLoadApp = "11-09-slip-drip-vel-ctrl";

    // let currentAppName = $state("06-11-test");
    let currentAppName = $derived.by(() => {
        if (applicationData.name)
            return applicationData.name;
        else
            return defaultLoadApp;
    });

    let openSaveModal = $state(false);

    // let currentAppName = "row_by_row_params";
    // let currentAppName = "noisy_lines_dip_7x10";

    // debug utility
    // onMount(() => {
    //     loadApplication();
    // })

    function loadApplication() {
        send({
            "event": "GET_APP_DATA",
            "fileName": currentAppName
        })
    }

    function saveApplication() {
        openSaveModal = false;
        saveApplicationData(currentAppName);
        loadApplication();
    }

</script>


<style>
    .container {
        padding: 10px;
        min-width: 300px;
        overflow: auto;
    }

    .ui-block-left {
        border-top: 4px solid #2495D1;
        border-right: 4px solid #2495D1;
        border-bottom: 4px solid #2495D1;
        border-radius: 0 10px 10px 0;
        margin-right: 5px;
        flex-grow: 2;
    }

    .main-controls {
        display: flex;
        flex-direction: row;
        gap: 10px;
    }
</style>


<div class="container ui-block-left">

    <h2>Application</h2>
    
    <Parameter label="Application name">
        <input bind:value={currentAppName}/>
    </Parameter>

    <div class="main-controls">
        <Button onclick={loadApplication}>
            Load
        </Button>

        <Button onclick={() => openSaveModal = true}>
            Save
        </Button>
        {#if openSaveModal}
            <SmallModal 
                label="Save {currentAppName}?"
                close={() => openSaveModal = false}
                actions={{"save": () => saveApplication()}}
            />
        {/if}

        <!-- This was just used to test latency -->
        <!-- <Button onclick={() => testStart()}>
            Test ws latency
        </Button> -->
    </div>


</div> 