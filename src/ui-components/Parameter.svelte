<script>
    import HintBox from "./HintBox.svelte";

	let { label = '', hint, row = false, centered = false, children } = $props();

</script>

<style>
	.parameter {
		padding: 5px 0;
		-webkit-user-select: none; /* Safari */        
		-moz-user-select: none; /* Firefox */
		-ms-user-select: none; /* IE10+/Edge */
		user-select: none; /* Standard */
        display: flex;
        flex-direction: column;
        justify-content: space-between;
	}

    .row {
        flex-direction: row;
        align-items: center;
    }

	.row .label {
		padding-right: 5px;
		padding-bottom: 5px;
		width: 25%; /* Constrain the parameter name to be max growing to 30% of the row */
	}

	.label{
		padding-bottom: 5px;
		font-size: 0.9em;
		/* font-weight: 600; */
		display: flex;
        align-items: center;
	}

	.label.centered {
		justify-content: center;
	}


</style>

<!-- <svelte:window on:mousemove={handleMouseMove}/> -->
	<div class="parameter" class:row={row}>
		<div class="label" role="dialog" class:centered={centered}>
			{#if hint}
			<HintBox hint={hint}>
				{label}
			</HintBox>
			{:else}
				{label}
			{/if}
		</div>
		{@render children?.()}
	</div>