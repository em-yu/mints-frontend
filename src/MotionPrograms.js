import PathMakingUI from "./PathMakingUI.svelte";
import PathPlayingUI from "./PathPlayingUI.svelte";
import JogUI from "./JogUI.svelte";
import SVGLoader from "./SVGLoader.svelte";
import ProceduralLines from "./ProceduralLines.svelte";

import { JogExecutor, Path3DExecutor, Segments2DExecutor } from "./Executors";


// Currently unsupported example: could we have an interrupt program that allows to jog the machine?
export const motionPrograms = {
    "dip_ink": {
        executor: Path3DExecutor,
        props: {points3D: ["RETRACT_PATH", "DIP_PATH_1", "ENGAGE_PATH"]},
        label: "Dipping in ink",
        ui: PathPlayingUI,
    },
    "jog": {
        label: "Free jog (keyboard)",
        executor: JogExecutor,
        ui: JogUI,
        props: {}
    },
    "play_main": {
        executor: Segments2DExecutor,
        props: { segments2D: "PROC_DRAWING", Z_UP: "Z_UP", Z_DOWN: "Z_DOWN" },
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
            {
                label: "Replay",
                program: "play_main",
                type: "replace"
            },
            ]
    },
    "load": { 
        label: "Load SVG", 
        ui: SVGLoader,
        props: {
            writeKey: "MAIN_DRAWING", 
            scale: 0.1, 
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
    "procedural_lines": { 
        label: "Generate procedural lines", 
        ui: ProceduralLines,
        props: {
            writeKey: "PROC_DRAWING",
            width: 120,
            height: 70 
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
    "play_tests": {
        executor: Segments2DExecutor,
        props: { segments2D: "TEST_ROW", translate: "TEST_ORIGIN", Z_UP: "Z_UP", Z_DOWN: "Z_DOWN" },
        label: "Start dipping tests", 
        ui: PathPlayingUI,
        // finishCallbacks: [
        //     {
        //         program: "jog_test",
        //     },
        //     {
        //         fn: "() => { TEST_ORIGIN[1] +=  }"
        //     },
        //     {
        //         program: "play_tests"
        //     }
        // ],
        switchPrograms: [
            {
                label: "Pause and jog",
                program: "jog",
                type: "insert"
            },
            ]
    },
}