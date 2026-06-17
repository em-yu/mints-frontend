<script>
    export let hint;
	export let hintLeftSide = false;

	let showHint = false;
	let hintPosTop = "20px";
	let hintPosLeft = "100px";

	function handleMouseMove(e) {
		hintPosTop = (e.clientY + 5) + "px";
		if (!hintLeftSide) {
			hintPosLeft = (e.clientX + 5) + "px";
		}
		else {
			hintPosLeft = Math.max(e.clientX + 5 - 300, 0) + "px";
		}
	}
</script>

<style>
    .material-symbols-outlined {
		font-size: 1.0em;
		padding: 0px 8px;
		cursor: help;
		display: inline-block;
        vertical-align: middle;
	}

	.hint {
		position: fixed;
		z-index: 10;
		top: var(--pos-top);
		left: var(--pos-left);
        background: rgb(17, 17, 17);
        padding: 5px;
        border: 1px solid white;
        border-radius: 6px;
		width: 300px;
		font-size: 0.8em;
        font-weight: initial;
	}
</style>

<svelte:window on:mousemove={handleMouseMove}/>
<span on:mouseleave={() => showHint = false} role="tooltip">
    <slot></slot>&nbsp;<i class="material-symbols-outlined" role="tooltip" on:mouseover={() => {showHint = true;}} on:focus={() => {showHint = true;}} >help</i>
</span>


{#if showHint}
    <div class="hint" style="--pos-left: {hintPosLeft}; --pos-top: {hintPosTop};">
        {@html hint}
    </div>
{/if}