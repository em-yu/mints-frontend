<script>
    import {EditorState} from "@codemirror/state"
    import {EditorView, basicSetup} from "codemirror"
    import {defaultKeymap} from "@codemirror/commands"
    import {javascript} from "@codemirror/lang-javascript"
    import { onMount } from "svelte";
    import Button from "./ui-components/Button.svelte";
    import Parameter from "./ui-components/Parameter.svelte";
    import { variableTypes } from "./Variable.svelte";
    import { applicationData } from "./ProgramState.svelte";

    let { variable } = $props();

    let outputType = $state();
    let inputVariables = $state([]);

    let createInputVarUIOpen = $state(false);

    let editorView;

    onMount(() => {
        // TODO: pre-populate the editor with dummy code adapted to the variable type
        let editorState = EditorState.create({
        doc: variable.expression,
        extensions: [basicSetup, javascript()]
        })

        editorView = new EditorView({
        state: editorState,
        parent: document.getElementById("code-editor"),
        });

        outputType = variable.outputType;
        inputVariables = variable.arguments;
    })

    function apply() {
        // console.log(editorView)
        // console.log(editorView.state.doc.toString());
        // let res = eval(editorView.state.doc.toString());
        variable.outputType = outputType;
        variable.expression = editorView.state.doc.toString();

        // Update the visuals
        variable.display();
        // let res = variable.getValue();

        

        // console.log(res);
    }


</script>

<style>
    #code-editor {
        background-color: white;
        color: black;
    }
</style>

<Parameter label="Output type">
    <select bind:value={outputType}>
        {#each Object.keys(variableTypes) as type}
            <option>{type}</option>
        {/each}
    </select>
</Parameter>

<!-- UI to view/edit input variables -->
<div>
{#each inputVariables as argument}
<div class="var-button">
    <div>
        {argument.label}
    </div>
    <div class="var-actions">
        <select value={applicationData.variables[argument.key]}>
            {#each Object.values(applicationData.variables) as varOption}
                <option>{varOption}</option>
            {/each}
        </select>
    </div>
</div>
{/each}
</div>

<!-- UI to create new input variables -->
<Button onclick={() => {createInputVarUIOpen = true;}}>Create</Button>

{#if createInputVarUIOpen}
<Parameter label="Variable name">
    <input/>
</Parameter>
<Button onclick={() => {createInputVarUIOpen = false; console.log("todo: add new variable to the list of arguments")}}>Done</Button>
{/if}

<Parameter label="Expression">
<div id="code-editor"></div>
</Parameter>
<Button onclick={apply}>Apply</Button>