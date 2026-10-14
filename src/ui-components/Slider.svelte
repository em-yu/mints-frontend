<script>
	import { createEventDispatcher } from 'svelte';

	const dispatch = createEventDispatcher();

	function change() {
		dispatch('change', {
			value: value
		});
	}

	export let value;
	export let min;
	export let max;
	export let step = 1;

    export let displayValue = false;
    export let unit = undefined;
</script>

<style>
	.slider-container {
		display: flex;
    	align-items: center;
		flex-grow: 2; /* Let the slider expand in the space available */
	}

	.slider {
		-webkit-appearance: none;
		width: 100%;
		height: 8px;
		padding: 0;
		margin: 0;
		border-radius: 4px;   
		background: #d3d3d3;
		outline: none;
		opacity: 0.7;
		-webkit-transition: .2s;
		transition: opacity .2s;
        margin-top: 10px;
        margin-bottom: 10px;
        display: flex;
	}

	.slider:hover {
		opacity: 1; /* Fully shown on mouse-over */
	}

	.slider::-webkit-slider-thumb {
		appearance: none;
		width: 18px;
		height: 18px;
		border-radius: 50%; 
		background: #2495D1;
		cursor: pointer;
	}

	.slider::-moz-range-thumb {
		width: 18px;
		height: 18px;
		border-radius: 50%;
		background: #2495D1;
		cursor: pointer;
	}

    .value-display {
		width: 80px;
		padding: 0 10px;
		overflow: hidden;
		text-align: right;
    	font-size: 0.9em;
    }

	/* Adds a light blue outline around the thumb when active */
	.slider::-webkit-slider-thumb:active {
		-webkit-appearance: none;
    	outline: 4px solid lightblue; /* Adds a light blue outline only when active (clicked) */
	}

	.slider::-moz-range-thumb:active {
		outline: 4px solid lightblue; /* Adds a light blue outline for Firefox only when active */
	}

</style>

<div class='slider-container'>
	<input type='range'
		class="slider"
		bind:value={value}
		{min} {max} {step}
		on:input={change}
	/>
	{#if displayValue}
		<div class='value-display'>
			{value}{#if unit}&nbsp;{unit}{/if}
		</div>
	{/if}
</div>