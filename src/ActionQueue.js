import { executeAction, cancelAction } from './websocket.js';
// import { registerStatusChangeCallback } from './ProgramState.svelte.js';

let ACTION_ID = 0;

function assignID() {
    ACTION_ID++;
    return ACTION_ID;
}


export class Action {
    
    constructor(programKey, initProps = {}) {
        this.programKey = programKey;
        this.initProps = initProps;
        // this.component = component;
        this.ID = assignID();

        this.cancelCallback = () => {};

        this.onCancelCallbacks = [];
        this.onResolveCallbacks = [];
    }

    addCancelCallback(callback) {
        this.onCancelCallbacks.push(callback);
    }

    addResolveCallback(callback) {
        this.onResolveCallbacks.push(callback);
    }


    execute() {
        let promise = new Promise((resolve, reject) => {
            executeAction(this, resolve);
            this.cancelCallback = () => {
                console.log("called cancel callback");
                reject(new Error("Cancelled by user"));
            }
        });

        promise.then(() => this.onResolveCallbacks.map(fn => fn()), () => {});

        return promise;
    }

    cancel() {
        cancelAction(this.ID);
        // By calling the cancelCallback method, we reject the corresponding promise
        // which can trigger the whole promise chain to be cancelled
        this.cancelCallback();
        this.onCancelCallbacks.forEach(fn => {fn();});
    }

}

export class CommandAction extends Action {
    
    constructor(programKey, command, track) {
        super(programKey);
        // this.programKey = programKey;
        // this.initProps = initProps;
        // this.initProps = {};
        this.command = command;
        this.track = track;
        // this.component = component;
        // this.ID = assignID();

        // this.cancelCallback = () => {};

        // this.onCancelCallbacks = [];
    }

    // addCancelCallback(callback) {
    //     this.onCancelCallbacks.push(callback);
    // }


    execute() {
        let commandCtxt = this.track.script.buildContext(this.track.preset.args);
        console.log(commandCtxt);
        let pt = this.command(commandCtxt);
        this.initProps.target = pt;
        return super.execute();

        // let promise = new Promise((resolve, reject) => {
        //     executeAction(this, resolve);
        //     this.cancelCallback = () => {
        //         console.log("called cancel callback");
        //         reject(new Error("Cancelled by user"));
        //     }
        // });

        // return promise;
    }

    // cancel() {
    //     cancelAction(this.ID);
    //     // By calling the cancelCallback method, we reject the corresponding promise
    //     // which can trigger the whole promise chain to be cancelled
    //     this.cancelCallback();
    //     this.onCancelCallbacks.forEach(fn => {fn();});
    // }

}

export class CallbackAction {
    constructor(fn) {
        this.callback = fn;
        this.cancelCallback = () => {};
    }

    execute() {
        let promise = new Promise((resolve, reject) => {
            this.callback();
            this.cancelCallback = () => {
                console.log("called cancel callback");
                reject(new Error("Cancelled by user"));
            }
            resolve();
        });

        return promise;
    }

    cancel() {
        this.cancelCallback();
    }
}


class ExecutionQueue {
    constructor() {
        this.promiseTail = Promise.resolve();
        this.currentAction = undefined;

        this.queue = [];
    }

    getCurrentAction() {
        return this.currentAction;
    }

    append(action, debugMsg="") {
        // console.log("registering " + debugMsg);
        this.queue.push(action);
        this.promiseTail = this.promiseTail.then(() => {
            this.queue.shift();
            // console.log(this.queue.length);
            // console.log("executing " + debugMsg);
            this.currentAction = action;
            return action.execute();
        },
        () => {
            // console.log("rejected " + debugMsg);
            // return Promise.resolve();
            this.currentAction = undefined;
            return Promise.reject(new Error("Queue was interrupted by user."));
        }
        ).finally(() => this.currentAction = undefined)
        ;
        // Note: defining catch here would put it in between thens, which causes the promise chain to continue after the catch
        // .catch(() => {
        //     console.log("Caught: queue was interrupted by user.");
        //     return Promise.reject(new Error("Caught: Queue was interrupted by user."));
        // }).finally(() => console.log("current queue is settled"))

        // return this.promiseTail;
    }

    concatenate(actionList) {
        actionList.forEach(action => this.append(action));
    }

    insert(insertedActions) {

        // Copy the current queue and reset it first
        let toResume = this.queue;
        // let toResume = [];
        // this.queue.forEach((action) => toResume.push(action));

        this.reset();

        // Add the inserted actions
        insertedActions.forEach((action, idx) => this.append(action, `inserted action ${idx}`));

        // Add back the rest of the queue after that
        this.append(this.currentAction, "paused queue");
        toResume.forEach((action, idx) => this.append(action, `prior to pause action ${idx}`));
    }

    cancelCurrentAction() {
        let toResume = this.queue;
        this.reset();
        // Add back the rest of the queue after that
        // this.append(this.currentAction, "paused queue");
        toResume.forEach((action, idx) => this.append(action, `prior to pause action ${idx}`));
    }

    reset() {
        // Conclude previous queue with a catch of the rejection
        this.promiseTail.catch(() => {
            console.log("caught overall chain rejection");
            return Promise.resolve();
        });

        // Pause the active queue => will trigger rejection of the action, then of the current promise chain
        // Which should be called by catch setup above
        if (this.currentAction) {
            this.currentAction.cancel();
            this.currentAction = undefined;
        }

        // Reset the whole queue to rebuild it from scratch
        this.queue = []; // reset queue
        this.promiseTail = Promise.resolve();

    }

}

export const mainQueue = new ExecutionQueue();