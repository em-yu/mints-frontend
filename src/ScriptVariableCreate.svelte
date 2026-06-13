<script>
    import { applicationData, getNextVariableUID } from "./ProgramState.svelte";
    import Button from "./ui-components/Button.svelte";
    import Parameter from "./ui-components/Parameter.svelte";
    import { createVariable, variableTypes } from "./Variable.svelte.js";
    import { dimensions } from "./ProgramState.svelte";

    let { script, onupdate = () => {} } = $props();

    let newVarName = $state("");
    let newVarType = $state("VALUE");

    function add() {
        // let variable = createVariable(newVarType);
        script.createArgument(newVarName, newVarType);
        onupdate();

        // if (variable) {
        //     variable.setID(getNextVariableUID());
        //     applicationData.variables[variable.ID] = variable;
        // }
    }

</script>



<h3>Declare variables</h3>
<Parameter label="Name">
    <input bind:value={newVarName}/>
</Parameter>
<Parameter label="Type">
    <select bind:value={newVarType}>
        {#each Object.keys(variableTypes) as type}
            <option>{type}</option>
        {/each}
    </select>
</Parameter>
<Button onclick={add}>
    Add
</Button>
