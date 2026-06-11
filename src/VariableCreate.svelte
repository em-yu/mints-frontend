<script>
    import { applicationData, getNextVariableUID } from "./ProgramState.svelte";
    import Button from "./ui-components/Button.svelte";
    import Parameter from "./ui-components/Parameter.svelte";
    import { createVariable, variableTypes } from "./Variable.svelte.js";
    import { dimensions } from "./ProgramState.svelte";

    let newVarName = $state("");
    let newVarType = $state("PATH");

    function add() {
        let variable = createVariable(newVarType, newVarName, dimensions);
        if (variable) {
            variable.setID(getNextVariableUID());
            applicationData.variables[variable.ID] = variable;
        }
    }

</script>



<h3>Create</h3>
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
    Add variable
</Button>
