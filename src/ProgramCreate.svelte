<script>
    import { applicationData, getNextProgramUID } from "./ProgramState.svelte";
    import Button from "./ui-components/Button.svelte";
    import Parameter from "./ui-components/Parameter.svelte";
    import { createProgram, ExecutionMode, ProgramType } from "./Program.svelte.js";

    let newProgramName = $state("");
    let newProgramType = $state(ProgramType.DrawSegments2D);
    // let newProgramExecMode = $state(ExecutionMode.Replace);

    function add() {
        let program = createProgram(newProgramType, newProgramName);
        console.log(program);
        if (program) {
            program.setID(getNextProgramUID());
            applicationData.programs[program.ID] = program;

        }
    }

</script>



<h2>Create</h2>
<Parameter label="Name">
    <input bind:value={newProgramName}/>
</Parameter>
<Parameter label="Type">
    <select bind:value={newProgramType}>
        {#each Object.entries(ProgramType) as [key, type]}
            <option value={type}>{type.label}</option>
        {/each}
    </select>
</Parameter>
<!-- <Parameter label="Execution Mode">
    <select bind:value={newProgramExecMode}>
        {#each Object.entries(ExecutionMode) as [label, value]}
            <option value={value}>{label}</option>
        {/each}
    </select>
</Parameter> -->
<Button onclick={add}>
    Add program
</Button>
