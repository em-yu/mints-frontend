<script>
    import Button from "./Button.svelte";

    let { label, actions = {}, close = () => {}, children } = $props();

</script>

<style>
    .whole-screen-overlay {
        background-color: rgba(0, 0, 0, 0.5);
        z-index: 9;
        position: absolute;
        top: 0;
        bottom: 0;
        right: 0;
        left: 0;
    }

    .modal {
        position: fixed;
        z-index: 10;
        background-color: black;
        border: 2px solid white;
        padding: 10px;
        border-radius: 10px;
        font-family: "Inconsolata", monospace;
    }
    
    h3 {
        margin: 0;
        margin-bottom: 10px;
    }

    .actions {
        display: flex;
        flex-direction: row;
        gap: 10px;
        justify-content:flex-end;
    }
</style>

<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions (because of reasons) -->
<div class="whole-screen-overlay" onclick={close}>

</div>

<div class="modal">
    {#if label}
    <h3>{label}</h3>
    {/if}
    {@render children?.()}
    <div class="actions">
        {#each Object.entries(actions) as [key, value]}
            <Button onclick={value}>
                {key}
            </Button>
        {/each}
        <Button onclick={close}>
            cancel
        </Button>
    <!-- <Button onclick={createScript}>
        add
    </Button>
    <Button onclick={() => createModalOpen = false}>
        cancel
    </Button> -->
    </div>
</div>