<script>
    import { applicationData, getNextScriptUID } from "./ProgramState.svelte";
    import Button from "./ui-components/Button.svelte";
    import Parameter from "./ui-components/Parameter.svelte";
    import { dimensions } from "./ProgramState.svelte";
    import { Script } from "./Script.svelte";

    let newScriptName = $state("");

    function add() {
        let script = new Script(newScriptName);
        script.setID(getNextScriptUID());
        applicationData.scripts[script.ID] = script;
    }

</script>



<h3>Create</h3>
<Parameter label="Name">
    <input bind:value={newScriptName}/>
</Parameter>

<Button onclick={add}>
    Add script
</Button>
