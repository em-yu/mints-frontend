import { Action } from "./ActionQueue.js";
import { interpretPoint } from "./ProgramState.svelte.js";

class Executor {
    constructor() {}

    buildQueue() {return []}

    getProps() {
        return {}
    }
}

export class Segments2DExecutor extends Executor {
    constructor({segments2D, Z_UP, Z_DOWN}) {
        super();
        console.log(segments2D);
        console.log(Z_UP);
        console.log(Z_DOWN);
        this.segments2D = segments2D;
        this.Z_UP = Z_UP;
        this.Z_DOWN = Z_DOWN;

        this.pathPoints = [];

        this.segments2D.forEach(segmentPts => {
            segmentPts.forEach((pt, idx) => {
                // Travel to first point
                if (idx == 0) {
                    // queue go to pt, Z_UP
                    let targetStart = [pt[0], pt[1], this.Z_UP];
                    this.pathPoints.push(targetStart);
                }

                // queue go to pt, Z_DOWN
                let target = [pt[0], pt[1], this.Z_DOWN];

                this.pathPoints.push(target);
                
                if (idx == segmentPts.length - 1) {
                    // queue go to pt, Z_UP
                    let targetEnd = [pt[0], pt[1], Z_UP];
                    this.pathPoints.push(targetEnd);
                }
            })
        })

    }

    buildQueue() {
        let queue = [];

        this.pathPoints.forEach(pt => {
            queue.push(new Action("GO_TO", {"target": pt}));
        })

        return queue;
    }

    getProps() {
        return {pathPoints: this.pathPoints}
    }
}

export class Path3DExecutor extends Executor {
    constructor({ points3D }) {
        super();
        this.pathPoints = points3D.map(pt => interpretPoint(pt));
    }

    buildQueue() {
        let queue = [];

        this.pathPoints.forEach(pt => {
            queue.push(new Action("GO_TO", {"target": pt}));
        })

        return queue;
    }

    getProps() {
        return {pathPoints: this.pathPoints}
    }
}

export class JogExecutor extends Executor {
    constructor() {
        super();
    }

    buildQueue() {
        return [new Action("Jog")];
    }
}