# MINTS frontend

## Install
- Install node/npm: https://docs.npmjs.com/downloading-and-installing-node-js-and-npm
- Clone the repository
- Run:
```
npm install
npm run dev
```
- Go to `http://localhost:8080/` to see the live updating development version of the website
- `Ctrl+C` to stop
- Also install and run the Python backend (see other repo TODO link)

## Usage

### Setup
The `setup` tab lets you save and load json files that describe one particular application (all motion scripts and associated variable values and presets). The name of the json file must be input as a text string in the field, for instance `10-14-axidraw-ink-dip-a5`, before clicking `load`. If no file is loaded, the application will be empty (no motion scripts available).

> [!WARNING]
> There is no safe-guard against making a bunch of edits and loosing everything by forgetting to click `Save`, ask me how I know :) please be smart and remember to click Save before closing the window or refreshing the page.

> [!WARNING]
> Clicking `Save`, and validating the pop-up message will overwrite any previously saved data.

> [!TIP]
> If the backend server is not properly started or the websocket connection doesn't establish, then no application will be able to load. Open the console to see any error messages related to the websocket.

After loading, the motion scripts saved on this file should be available in both `edit` and `play` tabs.

### Edit
The `edit` tab is where motion scripts can be created and edited. 

![Screenshot of the edit tab](/docs/edit-overview.jpg)



The first section `Jog` also lets you activate jogging mode, which will enable moving the machine by using the WASD keys (XY), the up/down arrows (Z up/down) and the left/right arrows (extrusion axis, left = retract, right = extrude). Jogging the machine can be done at any time, although care has to be taken not to crash axes into their limits as there are no checks on the validity of moves.

To create a script click on `Add script`, to edit a script, click on the pen icon associated with that script.
Either action opens the script editing panel.

In the script editing panel, we have:
- a list of application variables that are declared in that script
- a list of presets saved
- a code editing panel to write the motion script.

**Motion scripts** are written in Javascript, with just a couple additional features:
- `$goto(target)` function: queues a linear move commands towards a target position (similar to G-code G1/G0 commands). Sequential `$goto` commands will be executed in order, one after the other. 
- Application variables: variables declared in the side panel are available from within the script. For instance, if I declare `dipPt (POINT)` and `zDown (VALUE)` as variables on the left panel, I can then refer to that variable in the script body, for instance calling `$goto([dipPt[0], dipPt[1], zDown])`.
- Machine state variables: the special variables `$x`, `$y` `$z` (and `$e` for 4 axes machines) are always available within a script, and they will correspond to the position of machine axes at the time the motion script is first executed.
- `self` keyword within the scope of `$goto` functions: when referring to application variables or machine state within the scope of a `$goto` function, we can use the keyboard `self`, eg `$goto([self.$x, self.$y, self.zDown])`, to indicate that the variable should be queried at the time that move starts executing. This is useful to allow current state to affect the resulting target position for a move.

Opening any of the motion scripts from provided examples should be helpful in seeing what the syntax looks like. There are some slightly annoying patterns that arise, such as the need to rely on nested functions to do any processing based on execution-time variables (read through `self`) since they are only available within the scope of `$goto` functions themselves.

> [!WARNING]
> Clicking the `Save` button is essential before closing the editing panel, otherwise the code changes are not saved. 

When the `Save` button is clicked, a preview is generated in the 3D viewer, based on current variable values.

> [!TIP]
> Any syntax errors are typically logged in the browser's console, so opening it is useful when developing motion scripts.

**Variables** can be set through the numerical input fields, or by jogging and taking a snapshot of the machine's current axes values. Variables can also be set in the `play` panel just before execution, but setting them in the script itself enables saving them when the application is saved to a json file.

**Presets** can be created and specific variables can be marked in the UI as being set by the preset. Any greyed out variable will instead be set via the default preset of the script. This is useful as we often want some variables to be common to all presets (eg, in the ink dipping example, the water well position is common for all three color presets, but the position of the specific color well differs).

### Execute

![Screenshot of the execute tab](/docs/execute-overview.jpg)

In the `play` tab, we find all features related to running motion scripts and interacting with the program during execution.

We refer to the scripts-to-be-executed as `Tracks`, to emphasize the importance of seeing them as objects on a timeline that take some time to execute.

The Track launchpad lists all motion scripts defined in that application, along with a UI to modify the script's variables from the default before executing it. The execution trigger buttons (B) cause the execution of that script (with current variable values from the panel). There are 3 trigger modes:
- skip: interrupts any active track without resuming
- instant: interrupt any active track but resumes interrupted tracks once that track is done executing
- queue: add a track to the back of the queue

The execution control panel (A) shows a list of all past, current, and future tracks in the queue, as well as essential play controls (pause, play, skip current track).

On the current and future tracks in the playlist, an edit button opens the panel to edit variables of a track during execution (E). This panel is very similar to all other variable edit panels, but here we have the option to click `Apply now` to apply the change of variables on the track instantly (change will apply on all subsequent `$goto` moves following the one that is actively finishing at that time).
The `Preview` button is useful to get an idea of what the change will look like in the 3D veiwer, before committing to it.


### Machine coordinate conventions
The exact coordinate conventions may not match that of an arbitrary machine depending on how the stepper motors are wired, or on how the kinematics equation are implemented in the backend. Making that all consistent is important, but the exact convention is very much up to the end-user.

For the sake of clarity, the conventions we used in our examples are always:
- X points right
- Y points down
- Z axis is the up/down axis, pointing up
- E axis is the extruder axis, with negative values meaning extrude, positive values meaning retract (a little weird sorry, the rationale is that we are pushing stuff *down* and out, so we follow the Z up convention)


## Code organization (where to find what)

