import PathMakingUI from "./PathMakingUI.svelte";
import PathPlayingUI from "./PathPlayingUI.svelte";
import JogUI from "./JogUI.svelte";
import SVGLoader from "./SVGLoader.svelte";

import { JogExecutor, Path3DExecutor, Segments2DExecutor } from "./Executors";


// Currently unsupported example: could we have an interrupt program that allows to jog the machine?
export const motionPrograms = {
    "dip_ink": {
        executor: Path3DExecutor,
        props: {points3D: ["RETRACT_PATH", "DIP_PATH_1", "ENGAGE_PATH"]},
        label: "Dipping in ink",
        ui: PathPlayingUI,
    },
    // "dip_water": {
    //     label: "Dipping in water",
    //     component: PathPlayingProgram,
    //     props: {playKey: "DIP_PATH_2"}
    // },
    // "retract_pen": {
    //     label: "Retracting pen",
    //     component: PathPlayingProgram,
    //     props: {playKey: "RETRACT_PATH"}
    // },
    // "engage_pen": {
    //     label: "Engaging pen",
    //     component: PathPlayingProgram,
    //     props: {playKey: "ENGAGE_PATH"}
    // },
    "jog": {
        label: "Free jog (keyboard)",
        executor: JogExecutor,
        ui: JogUI,
        props: {}
    },
    "play_main": {
        executor: Segments2DExecutor,
        props: { segments2D: "MAIN_DRAWING", Z_UP: "Z_UP", Z_DOWN: "Z_DOWN" },
        label: "Play SVG", 
        ui: PathPlayingUI,
        switchPrograms: [
            {
                label: "Dip in ink",
                program: "dip_ink",
                type: "insert"
            },
            {
                label: "Pause and jog",
                program: "jog",
                type: "insert"
            },
                // {
                //     label: "Dip in ink",
                //     programs: ["retract_pen", "dip_ink", "engage_pen"]
                // },
                // {
                //     label: "Dip in water", 
                //     programs: ["retract_pen", "dip_water", "engage_pen"]
                // },
                // {
                //     label: "Dip in water + ink", 
                //     programs: ["retract_pen", "dip_water", "dip_ink", "engage_pen"]
                // },
                // {
                //     label: "Pause and jog",
                //     programs: ["retract_pen", "jog", "engage_pen"]
                // }
            ]
    },
    "load": { 
        label: "Load SVG", 
        ui: SVGLoader,
        props: {
            loadKey: "MAIN_DRAWING", 
            scale: 0.25, 
        },
        switchPrograms: [
            {
                label: "Play main drawing",
                program: "play_main",
                type: "replace"
            },
            {
                label: "Record dipping",
                program: "record_dip",
                type: "replace"
            }
        ]
    },
    "record_dip": { 
        label: "Record Dip Path", 
        ui: PathMakingUI,
        executor: JogExecutor,
        props: { saveKey: "DIP_PATH_1" },
        switchPrograms: [
            {
                label: "Play main drawing",
                program: "play_main",
                type: "replace"
            }
        ]
    },
}