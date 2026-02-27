<script>

	let { disabled = false, onclick, children } = $props();

</script>

<style>

	button {
		color: inherit;
		background: transparent;
		font-size: inherit;
		display: flex;
		align-items: center;
		justify-content: center;
		cursor: pointer;
		border: solid 1px #DADADA;
		margin: 0;
        border-radius: 5px;
	}

	button:hover {
		background: rgba(255, 255, 255, 0.1);
		transition: background-color 0.5s;
	}

	button:active {
		background: rgba(255, 255, 255, 0.2);
		transition: background-color 0.2s;
	}
	button:disabled {
		/* background-color: #cccccc; */
		cursor: wait;
		border-color: #666666;
		color: #666666;
	}

</style>

<button {onclick} disabled={disabled}>
	{@render children?.()}
</button>