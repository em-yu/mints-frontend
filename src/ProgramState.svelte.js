import PathMakingProgram from "./PathMakingProgram.svelte";
import PathPlayingProgram from "./PathPlayingProgram.svelte";
import JogProgram from "./JogProgram.svelte";
import SVGLoader from "./SVGLoader.svelte";

// TODO: don't fully export but use methods to read/write more safely from other scripts
// also, can we make this not a $state? currently we rely on the update mechanism to refresh machine position, but maybe we don't need to?
export const programState = $state({
    machine: {
        x: 0,
        y: 0,
        z: 0,
    },
    program: {
        status: "UNDEFINED",
        data: {}
    },
    applicationStore: {
        "RETRACT_PATH": [["machine_x", "machine_y", 10]],
        "ENGAGE_PATH": [["machine_x", "machine_y", 10], ["machine_x", "machine_y", "machine_z"]],
        "DIP_PATH_1": [[0, 0, 0],[10, 0, 0],[10, 10, 0]],
        "DIP_PATH_2": [[0, 0, 0],[-10, 0, 0],[-10, -10, 0]],
    }
});

// TODO: we will need a way to indicate for non component programs, what imperative code they call to
// execute their logic (eg the interrupt programs here all use GO_TO program, but we could imagine different kinds in the future)

// Currently unsupported example: could we have an interrupt program that allows to jog the machine?
export const motionPrograms = {
    "dip_ink": {
        label: "Dipping in ink",
        component: PathPlayingProgram,
        props: {playKey: "DIP_PATH_1"}
    },
    "dip_water": {
        label: "Dipping in water",
        component: PathPlayingProgram,
        props: {playKey: "DIP_PATH_2"}
    },
    "retract_pen": {
        label: "Retracting pen",
        component: PathPlayingProgram,
        props: {playKey: "RETRACT_PATH"}
    },
    "engage_pen": {
        label: "Engaging pen",
        component: PathPlayingProgram,
        props: {playKey: "ENGAGE_PATH"}
    },
    "jog": {
        label: "Free jog (keyboard)",
        component: JogProgram
    },
    "play_main": {
        component: PathPlayingProgram,
        props: { playKey: "MAIN_DRAWING" },
        label: "Play SVG", 
        interruptPrograms: [
                {
                    label: "Dip in ink",
                    programs: ["retract_pen", "dip_ink", "engage_pen"]
                },
                {
                    label: "Dip in water", 
                    programs: ["retract_pen", "dip_water", "engage_pen"]
                },
                {
                    label: "Dip in water + ink", 
                    programs: ["retract_pen", "dip_water", "dip_ink", "engage_pen"]
                },
                {
                    label: "Pause and jog",
                    programs: ["retract_pen", "jog", "engage_pen"]
                }
            ]
    },
    "load": { 
        label: "Load SVG", 
        component: SVGLoader,
        props: {
            loadKey: "MAIN_DRAWING", 
            scale: 0.25, 
        },
        switchPrograms: [
            {
                label: "Play main drawing",
                program: "play_main",
            },
            {
                label: "Record dipping",
                program: "record_dip",
            }
        ]
    },
    "record_dip": { 
        label: "Record Dip Path", 
        component: JogProgram,
        props: { saveKey: "DIP_PATH_1" },
        uiComponents: ["save_points"],
        switchPrograms: [
            {
                label: "Play main drawing",
                program: "play_main",
            }
        ]
    },
}

export const uiComponents = {
    "save_points": {
        label: "Save points", 
        component: PathMakingProgram,
        props: { saveKey: "DIP_PATH_1" },
    }
}

// TODO: write to this per-program store whenever we pause a program?
// the goal would be to resume programs by loading that state (eg, the t value for path playing)


// const statusChangeCallbacks = [];

// export const registerProgram = (programKey) => {
//     perProgramStore[programKey] = {};
// }

export function parsePoint(point) {
    let res = [];

    for (let i = 0; i < point.length; i++) {
        if (typeof point[i] == 'string') {
            let value = 0;
            if (point[i] == "machine_x")
                value = programState.machine.x;
            if (point[i] == "machine_y")
                value = programState.machine.y;
            if (point[i] == "machine_z")
                value = programState.machine.z;

            res.push(value);
        }
        else {
            res.push(point[i]);
        }
    }
    return res;
}

export const freezeCurrentProgramState = (programKey, programStateData) => {
    perProgramStore[programKey] = programStateData;
    console.log(perProgramStore);
}

export const loadPastState = (programKey) => {
    if (programKey in perProgramStore)
        return perProgramStore[programKey];
    else
        return undefined;
}

// export const registerStatusChangeCallback = (callback) => statusChangeCallbacks.push(callback);

export const setStatus = (newStatus) => {
    // Send event about status change
    if (newStatus != programState.program.status) {
        // statusChangeCallbacks.forEach(callback => callback(newStatus));
        programState.program.status = newStatus;
    }

}

export const write = (key, value) => {
    programState.applicationStore[key] = value;
}

export const addValueToArray = (key, value) => {
    // does it exist already?
    if (key in programState.applicationStore) {
        programState.applicationStore[key].push(value);
    }
    else {
        programState.applicationStore[key] = [value];
    }
}

export const read = (key) => {
    return programState.applicationStore[key];
}