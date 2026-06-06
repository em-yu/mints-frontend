<script>
    import {EditorState} from "@codemirror/state"
    import {EditorView, basicSetup} from "codemirror"
    import {keymap} from "@codemirror/view"
    import {defaultKeymap} from "@codemirror/commands"
    import {indentWithTab} from "@codemirror/commands"
    import {javascript} from "@codemirror/lang-javascript"
    import { onMount } from "svelte";
    import Button from "./ui-components/Button.svelte";
    import Parameter from "./ui-components/Parameter.svelte";
    import { variableTypes } from "./Variable.svelte";
    import { applicationData } from "./ProgramState.svelte";
    import ToggleSelect from "./ui-components/ToggleSelect.svelte";

    let { variable } = $props();

    let outputType = $state();
    let inputVariables = $state([]);

    let createInputVarUIOpen = $state(false);

    let newInputVarName = $state("");
    let newInputVarType = $state("user input");
    let newInputVarDefault = $state(0);
    let newInputVarObject = $state(undefined);

    let editorView;

    onMount(() => {
        // TODO: pre-populate the editor with dummy code adapted to the variable type
        let editorState = EditorState.create({
        doc: variable.expression,
        extensions: [basicSetup, keymap.of([indentWithTab]), javascript()]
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

    function addInputVariable() {
        console.log(newInputVarName);
        console.log(newInputVarObject);

        if (newInputVarType == "user input") {
            variable.arguments.push({name: newInputVarName, key: undefined, src: "ui", default: newInputVarDefault});

        }

        if (newInputVarType == "program data") {
            variable.arguments.push({name: newInputVarName, key: newInputVarObject.ID, src: "data"});
        }

        // Trigger update UI
        inputVariables = variable.arguments;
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

<!-- UI to create new input variables -->
<!-- <Button onclick={() => {createInputVarUIOpen = true;}}>Create</Button> -->

<!-- {#if createInputVarUIOpen} -->
<Parameter label="Variable name">
    <input bind:value={newInputVarName}/>
</Parameter>
<Parameter label="Variable source">
    <ToggleSelect options={["user input", "program data"]} bind:value={newInputVarType}/>
</Parameter>
{#if newInputVarType == "program data"}
<Parameter label="Variable">
    <select bind:value={newInputVarObject}>
        {#each Object.values(applicationData.variables) as varOption}
            <option value={varOption}>{varOption.name}</option>
        {/each}
    </select>
</Parameter>
{:else if newInputVarType == "user input"}
    <Parameter label="type">
        <select bind:value={newInputVarObject}>
            {#each ["int", "1D", "2D", "3D"] as varOption}
                <option value={varOption}>{varOption}</option>
            {/each}
        </select>
    </Parameter>
    <Parameter label="default value">
        <input bind:value={newInputVarDefault}/>
    </Parameter>
{/if}
<Button onclick={addInputVariable}>Add</Button>
<!-- {/if} -->

<div>
{#each inputVariables as argument}
<div class="var-button">
    <div>
    {#if argument.src == "data"}
        const {argument.name} = {applicationData.variables[argument.key].name};
    {:else if argument.src == "ui"}
        const {argument.name} = input;
    {/if}
    </div>
    <!-- <div class="var-actions">
        <select value={applicationData.variables[argument.key]}>
            {#each Object.values(applicationData.variables) as varOption}
                <option>{varOption}</option>
            {/each}
        </select>
    </div> -->
</div>
{/each}
</div>

<Parameter label="Expression">
<div id="code-editor"></div>
</Parameter>
<Button onclick={apply}>Apply</Button>