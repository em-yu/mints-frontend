<script>
    import { applicationData } from "./ProgramState.svelte";
    import Button from "./ui-components/Button.svelte";
    import Parameter from "./ui-components/Parameter.svelte";
    import { createVariable } from "./Variable";

    let newVarName = "";
    let newVarType = "PATH";

    function add() {
        let variable = createVariable(newVarType, newVarName);
        console.log(variable);
        if (variable)
            applicationData.variables.push(variable);
    }

</script>


<style>

</style>


<div>

    <h2>Variables</h2>
    <div>
        {#each applicationData.variables as variable}
        <div>
            {variable.name} ({variable.type})
        </div>
        {/each}
    </div>
    <div>
        <h2>Create</h2>
        <Parameter label="Name">
            <input bind:value={newVarName}/>
        </Parameter>
        <Parameter label="Type" bind:value={newVarType}>
            <select>
                <option>PATH</option>
                <option>POINT</option>
                <option>VALUE</option>
            </select>
        </Parameter>
        <Button onclick={add}>
            Add variable
        </Button>
    </div>


</div> 