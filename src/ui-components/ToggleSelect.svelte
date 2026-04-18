<script>

	function change(idx) {
		selectedIdx = idx;
		value = getValue(options[idx]);
		update();
	}

	function getValue(option) {
		return option.value === undefined ? option : option.value;
	}

	function getLabel(option) {
		return option.label === undefined ? option : option.label;
	}

	let { update = () => {}, options = [], value = $bindable(""), disabled = false, toggleKey = undefined } = $props();

	// let selectedIdx = $derived(options.findIndex((el) => {
	// 	return getValue(el) == value;
	// }));

	let selectedIdx = $state(0);

	let togglingDirection = $state(1);
</script>

<style>
	.container {
		cursor: pointer;
		user-select: none;
		border-radius: 5px;
		border: solid 1px #DADADA;
		display: flex;
		margin: 0 0 0.5em 0;
		flex-direction: row; /* Default horizontal */
	}

	.option {
		flex: 1;
		text-align: center;
		padding: 7px;
		font-weight: 400;
		font-size: 0.9em;
	}

	.option:not(:last-child) {
		border-right: solid 1px #DADADA;
	}


	button:hover {
		background: rgba(255, 255, 255, 0.1);
		transition: background-color 0.5s;
	}

	button:active {
		background: rgba(255, 255, 255, 0.2);
		transition: background-color 0.2s;
	}

	.selected {
		color: #c54edd;
	}

	button {
		background-color: transparent;
		color: inherit;
		border: none;
		cursor: pointer;
		margin: 0;
		font-size: 1em;
		width: 100%; /* Full width */
	}

	button:disabled {
		color: rgba(255, 255, 255, 0.5);
		background-color: transparent;
		cursor: default;
	}
</style>

<svelte:window
	on:keydown={(e) => {
		if (toggleKey && e.key == toggleKey) {
			e.preventDefault();
			change((selectedIdx + togglingDirection + options.length) % options.length);
		}
		if (toggleKey && e.key == 'Shift') {
			togglingDirection = -1;
		}
	}}
	on:keyup={(e) => {
		if (e.key == 'Shift') {
			togglingDirection = 1;
		}
	}}
/>

<div class="container">
	{#each options as option, idx}
		<button
			class="option"
			role="checkbox"
			class:selected={selectedIdx === idx}
			disabled={disabled}
			onclick={() => change(idx)}
			aria-checked={selectedIdx === idx}>
				{getLabel(option)}
		</button>
	{/each}
</div>