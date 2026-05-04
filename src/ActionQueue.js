import { executeAction, cancelAction } from './websocket.js';
// import { registerStatusChangeCallback } from './ProgramState.svelte.js';

let ACTION_ID = 0;

function assignID() {
    ACTION_ID++;
    return ACTION_ID;
}


class Action {
    
    constructor(programKey, initProps) {
        this.programKey = programKey;
        this.initProps = initProps;
        this.ID = assignID();

        this.cancelCallback = () => {};
    }


    execute() {
        let promise = new Promise((resolve, reject) => {
            executeAction(this, resolve);
            this.cancelCallback = () => {
                console.log("called cancel callback");
                reject(new Error("Cancelled by user"));
            }
        });

        return promise;
    }

    cancel() {
        cancelAction(this.ID);
        this.cancelCallback();
    }

}

// TODO: figure out what's the conceptual difference between single actions and action queue
export class ActionQueue {

    constructor() {
        this.actions = []
        this.currentAction = undefined;
        this.resolveCallbacks = [];

        this._resolveAll;
    }

    addToQueue(programKey, initProps) {
        this.actions.push(new Action(programKey, initProps));
    }

    // execute() {
    //     return new Promise((resolve, reject) => {
    //         this._resolveAll = resolve;
    //         this.executeNextAction();
    //     })
    // }

    execute() {
        return this.actions.reduce((chain, action) => {
            return chain
                .then(
                    () => {
                    this.actions.shift();
                    this.currentAction = action;
                    return action.execute();
                    },
                    () => {
                        console.log("Action rejected by user.");
                        return Promise.reject(new Error("Action rejected by user."));
                    }
                )
                .catch(() => {
                    console.log("Caught: action rejected by user.");
                    return Promise.reject(new Error("Caught: action rejected by user."));
                });
        }, Promise.resolve())
        .then(() => {
            this.resolveCallbacks.forEach(fn => fn());
        });
    }

    pause() {
        // Cancel current execution
        this.currentAction.cancel();
        // Put action back on pile for when we resume
        this.actions.unshift(this.currentAction);
        // does it matter if we just never resolve some promises?
    }

    // This one must be called when the current action status changes to "finished"
    // executeNextAction() {
    //     // console.log("calling execute new action");
    //     if (this.actions.length > 0) {
    //         let nextAction = this.actions.shift();
    //         this.currentAction = nextAction;
    //         nextAction.execute()
    //             .then(res => {
    //                 this.executeNextAction();
    //             })
    //             .catch(() => console.log("caught cancelled promise"));
    //     }
    //     else {
    //         this._resolveAll();

    //         this.resolveCallbacks.forEach(fn => fn());
    //     }

    // }

    registerResolveCallback(fn) {
        this.resolveCallbacks.push(fn);
    }

}

class ExecutionQueue {
    constructor() {
        this.promiseTail = Promise.resolve();
        this.activeQueue = undefined;

        this.queue = [];
    }

    append(actionQueue, debugMsg="") {
        console.log("registering " + debugMsg);
        this.queue.push(actionQueue);
        this.promiseTail = this.promiseTail.then(() => {
            this.queue.shift();
            console.log(this.queue.length);
            console.log("executing " + debugMsg);
            this.activeQueue = actionQueue;
            return actionQueue.execute();
        },
        () => {
            console.log("rejected " + debugMsg);
            // return Promise.resolve();
            return Promise.reject(new Error("Queue was interrupted by user."));
        }
        );
        // Note: defining catch here would put it in between thens, which causes the promise chain to continue after the catch
        // .catch(() => {
        //     console.log("Caught: queue was interrupted by user.");
        //     return Promise.reject(new Error("Caught: Queue was interrupted by user."));
        // }).finally(() => console.log("current queue is settled"))
    }

    pauseAndResumeAfter(actionQueues) {
        // Conclude previous queue with a catch of the rejection
        this.promiseTail.catch(() => {
            console.log("caught overall chain rejection");
            return Promise.resolve();
        });

        // Pause the active queue => will trigger rejection of the action, then the queue, then of the current promise chain
        this.activeQueue.pause();

        // Deep copy of current queue: we will restack it
        let toResume = [];
        this.queue.forEach((actionQueue) => toResume.push(actionQueue));

        // Reset the whole queue to rebuild it from scratch
        this.queue = []; // reset queue
        this.promiseTail = Promise.resolve();

        // Add the inserted actions
        actionQueues.forEach((actionQueue, idx) => this.append(actionQueue, `inserted action ${idx}`));

        // Add back the rest of the queue after that
        this.append(this.activeQueue, "paused queue");
        toResume.forEach((actionQueue, idx) => this.append(actionQueue, `prior to pause action ${idx}`));
    }
}

export const mainQueue = new ExecutionQueue();