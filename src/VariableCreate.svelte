<script>
    import { applicationData } from "./ProgramState.svelte";
    import Button from "./ui-components/Button.svelte";
    import Parameter from "./ui-components/Parameter.svelte";
    import { createVariable } from "./Variable.svelte.js";

    let newVarName = $state("");
    let newVarType = $state("PATH");

    function add() {
        let variable = createVariable(newVarType, newVarName);
        console.log(variable);
        if (variable)
            applicationData.variables.push(variable);
    }

</script>



<h2>Create</h2>
<Parameter label="Name">
    <input bind:value={newVarName}/>
</Parameter>
<Parameter label="Type">
    <select bind:value={newVarType}>
        <option>PATH</option>
        <option>POINT</option>
        <option>VALUE</option>
        <option>SEGMENTS</option>
    </select>
</Parameter>
<Button onclick={add}>
    Add variable
</Button>
