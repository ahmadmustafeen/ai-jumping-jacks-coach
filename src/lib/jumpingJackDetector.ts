
export type PoseLandmark = {
    x: number;
    y: number;
    visibility?: number;
};

export type JumpingJackState = {
    phase: "waiting" | "ready" | "open";
    candidate: "closed" | "open" | "unknown";
    stableFrames: number;
    lastCountAt: number;
};

export type JumpingJackResult = {
    phase: JumpingJackState["phase"];
    count: boolean;
    message: string;
};

export function createJumpingJackState(): JumpingJackState {
    return {
        phase: "waiting",
        candidate: "unknown",
        stableFrames: 0,
        lastCountAt: 0,
    };
}

export function detectJumpingJack(
    landmarks: PoseLandmark[],
    state: JumpingJackState
): JumpingJackResult {
    const required = [11, 12, 15, 16, 27, 28];

    const visible = required.every((index) => {
        const point = landmarks[index];
        return point && (point.visibility ?? 1) > 0.6;
    });

    if (!visible) {
        state.candidate = "unknown";
        state.stableFrames = 0;

        return {
            phase: state.phase,
            count: false,
            message: "Keep your full body visible",
        };
    }

    const leftShoulder = landmarks[11];
    const rightShoulder = landmarks[12];

    const leftWrist = landmarks[15];
    const rightWrist = landmarks[16];

    const leftAnkle = landmarks[27];
    const rightAnkle = landmarks[28];

    const shoulderWidth = Math.abs(
        leftShoulder.x - rightShoulder.x
    );

    const ankleWidth = Math.abs(
        leftAnkle.x - rightAnkle.x
    );

    if (shoulderWidth < 0.04) {
        return {
            phase: state.phase,
            count: false,
            message: "Move farther from the camera",
        };
    }

    const armsRaised =
        leftWrist.y < leftShoulder.y - 0.05 &&
        rightWrist.y < rightShoulder.y - 0.05;

    const armsDown =
        leftWrist.y > leftShoulder.y + 0.1 &&
        rightWrist.y > rightShoulder.y + 0.1;

    const feetApart = ankleWidth > shoulderWidth * 1.35;
    const feetTogether = ankleWidth < shoulderWidth * 1.15;

    let detected: "closed" | "open" | "unknown" = "unknown";

    if (armsRaised && feetApart) {
        detected = "open";
    } else if (armsDown && feetTogether) {
        detected = "closed";
    }

    if (detected === state.candidate && detected !== "unknown") {
        state.stableFrames++;
    } else {
        state.candidate = detected;
        state.stableFrames = detected === "unknown" ? 0 : 1;
    }

    // Require several consecutive frames to avoid false detections.
    if (state.stableFrames < 3) {
        return {
            phase: state.phase,
            count: false,
            message: "Keep moving!",
        };
    }

    if (detected === "closed" && state.phase === "waiting") {
        state.phase = "ready";

        return {
            phase: state.phase,
            count: false,
            message: "Starting position detected. Jump!",
        };
    }

    if (detected === "open" && state.phase === "ready") {
        state.phase = "open";

        return {
            phase: state.phase,
            count: false,
            message: "Great! Return to starting position.",
        };
    }

    if (detected === "closed" && state.phase === "open") {
        const now = performance.now();

        if (now - state.lastCountAt > 500) {
            state.lastCountAt = now;
            state.phase = "ready";

            return {
                phase: state.phase,
                count: true,
                message: "Excellent! One repetition completed.",
            };
        }
    }

    return {
        phase: state.phase,
        count: false,
        message:
            state.phase === "open"
                ? "Return to starting position."
                : "Ready! Perform a jumping jack.",
    };
}
