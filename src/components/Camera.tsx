
"use client";

import { useEffect, useRef, useState } from "react";
import {
    FilesetResolver,
    PoseLandmarker,
} from "@mediapipe/tasks-vision";

import {
    createJumpingJackState,
    detectJumpingJack,
} from "../lib/jumpingJackDetector";

export default function Camera() {
    const videoRef = useRef<HTMLVideoElement>(null);
    const canvasRef = useRef<HTMLCanvasElement>(null);

    const streamRef = useRef<MediaStream | null>(null);
    const poseLandmarkerRef = useRef<PoseLandmarker | null>(null);
    const animationRef = useRef<number | null>(null);

    const detectorRef = useRef(createJumpingJackState());
    const lastMessageRef = useRef("");

    const [isActive, setIsActive] = useState(false);
    const [isModelReady, setIsModelReady] = useState(false);
    const [isLoading, setIsLoading] = useState(true);
    const [reps, setReps] = useState(0);
    const [message, setMessage] = useState("Loading AI model...");
    const [error, setError] = useState("");

    // Initialize MediaPipe when the page loads.
    const initializePose = async () => {
        if (poseLandmarkerRef.current) return;

        const vision = await FilesetResolver.forVisionTasks("/mediapipe");

        poseLandmarkerRef.current =
            await PoseLandmarker.createFromOptions(vision, {
                baseOptions: {
                    modelAssetPath: "/models/pose_landmarker_lite.task",
                    delegate: "GPU",
                },
                runningMode: "VIDEO",
                numPoses: 1,
            });
    };

    useEffect(() => {
        let cancelled = false;

        const loadModel = async () => {
            try {
                setIsLoading(true);
                setError("");
                setMessage("Loading AI model...");

                await initializePose();

                if (cancelled) {
                    poseLandmarkerRef.current?.close();
                    poseLandmarkerRef.current = null;
                    return;
                }

                setIsModelReady(true);
                setMessage("AI ready. Start your workout!");
            } catch (err) {
                console.error("MediaPipe initialization failed:", err);

                if (!cancelled) {
                    setError(
                        err instanceof Error
                            ? err.message
                            : "Unable to load AI model."
                    );
                    setMessage("AI initialization failed");
                }
            } finally {
                if (!cancelled) {
                    setIsLoading(false);
                }
            }
        };

        loadModel();

        return () => {
            cancelled = true;

            if (animationRef.current !== null) {
                cancelAnimationFrame(animationRef.current);
            }

            streamRef.current?.getTracks().forEach((track) => track.stop());
            streamRef.current = null;

            poseLandmarkerRef.current?.close();
            poseLandmarkerRef.current = null;
        };
    }, []);

    const drawPose = (landmarks: any[]) => {
        const canvas = canvasRef.current;
        const video = videoRef.current;

        if (!canvas || !video) return;

        const ctx = canvas.getContext("2d");
        if (!ctx) return;

        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;

        ctx.clearRect(0, 0, canvas.width, canvas.height);

        ctx.strokeStyle = "#00ff88";
        ctx.lineWidth = 4;

        PoseLandmarker.POSE_CONNECTIONS.forEach(({ start, end }) => {
            const a = landmarks[start];
            const b = landmarks[end];

            if (
                !a ||
                !b ||
                (a.visibility ?? 1) < 0.5 ||
                (b.visibility ?? 1) < 0.5
            ) {
                return;
            }

            ctx.beginPath();
            ctx.moveTo(a.x * canvas.width, a.y * canvas.height);
            ctx.lineTo(b.x * canvas.width, b.y * canvas.height);
            ctx.stroke();
        });

        ctx.fillStyle = "#ffcc00";

        landmarks.forEach((point) => {
            if ((point.visibility ?? 1) < 0.5) return;

            ctx.beginPath();
            ctx.arc(
                point.x * canvas.width,
                point.y * canvas.height,
                5,
                0,
                2 * Math.PI
            );
            ctx.fill();
        });
    };

    const detectPose = () => {
        const video = videoRef.current;
        const landmarker = poseLandmarkerRef.current;

        if (!video || !landmarker) return;

        if (video.readyState >= 2) {
            const result = landmarker.detectForVideo(
                video,
                performance.now()
            );

            if (result.landmarks.length > 0) {
                const landmarks = result.landmarks[0];

                drawPose(landmarks);

                const detection = detectJumpingJack(
                    landmarks,
                    detectorRef.current
                );

                if (detection.count) {
                    setReps((previous) => previous + 1);
                }

                if (lastMessageRef.current !== detection.message) {
                    lastMessageRef.current = detection.message;
                    setMessage(detection.message);
                }
            } else {
                const canvas = canvasRef.current;

                canvas?.getContext("2d")?.clearRect(
                    0,
                    0,
                    canvas.width,
                    canvas.height
                );

                if (lastMessageRef.current !== "No body detected") {
                    lastMessageRef.current = "No body detected";
                    setMessage("No body detected");
                }
            }
        }

        animationRef.current = requestAnimationFrame(detectPose);
    };

    const startCamera = async () => {
        try {
            setError("");

            if (!poseLandmarkerRef.current) {
                throw new Error("AI model is not ready yet. Please wait.");
            }

            const stream = await navigator.mediaDevices.getUserMedia({
                video: {
                    facingMode: "user",
                    width: { ideal: 1280 },
                    height: { ideal: 720 },
                },
                audio: false,
            });

            streamRef.current = stream;

            const video = videoRef.current;

            if (!video) return;

            video.srcObject = stream;
            await video.play();

            detectorRef.current = createJumpingJackState();
            lastMessageRef.current = "Waiting for starting position";

            setReps(0);
            setMessage("Stand straight with arms down");

            setIsActive(true);

            animationRef.current = requestAnimationFrame(detectPose);
        } catch (err) {
            console.error(err);

            setError(
                err instanceof Error
                    ? err.message
                    : "Unable to initialize camera."
            );
        }
    };

    const stopCamera = () => {
        if (animationRef.current !== null) {
            cancelAnimationFrame(animationRef.current);
            animationRef.current = null;
        }

        streamRef.current?.getTracks().forEach((track) => track.stop());
        streamRef.current = null;

        setIsActive(false);
        setMessage("Workout stopped");

        const canvas = canvasRef.current;

        canvas?.getContext("2d")?.clearRect(
            0,
            0,
            canvas.width,
            canvas.height
        );
    };

    const resetWorkout = () => {
        detectorRef.current = createJumpingJackState();
        lastMessageRef.current = "";
        setReps(0);
        setMessage("Stand straight with arms down");
    };



    return (
        <div className="fixed inset-0 w-full h-[100dvh] bg-black overflow-hidden">

            {/* Full-screen camera */}
            <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                className="absolute inset-0 w-full h-full object-cover"
            />

            {/* Pose skeleton */}
            <canvas
                ref={canvasRef}
                className="absolute inset-0 w-full h-full pointer-events-none"
            />

            {/* Top-right AI status */}
            <div className="absolute top-4 right-4 z-20">
                <div className={`flex items-center gap-2 rounded-full px-3 py-2 backdrop-blur-md text-xs font-semibold ${isActive
                    ? "bg-green-500/20 text-green-400"
                    : isModelReady
                        ? "bg-white/15 text-white"
                        : "bg-yellow-500/20 text-yellow-400"
                    }`}>
                    <span className={`w-2 h-2 rounded-full ${isActive
                        ? "bg-green-400 animate-pulse"
                        : isModelReady
                            ? "bg-white"
                            : "bg-yellow-400"
                        }`} />

                    {isLoading
                        ? "Loading AI"
                        : isActive
                            ? "AI Tracking"
                            : isModelReady
                                ? "AI Ready"
                                : "AI Offline"}
                </div>
            </div>

            {/* Bottom-right repetition counter */}
            <div className="absolute bottom-6 right-4 z-20">
                <div className="rounded-2xl bg-black/65 backdrop-blur-lg border border-white/10 px-5 py-4 min-w-[112px] text-center shadow-xl">
                    <p className="text-xs font-medium tracking-widest text-white/60">
                        REPS
                    </p>

                    <p className="text-5xl font-bold text-white tabular-nums mt-1">
                        {reps}
                    </p>

                    <p className="text-xs text-green-400 mt-1">
                        Jumping Jacks
                    </p>
                </div>
            </div>

            {/* AI coach message */}
            {isActive && (
                <div className="absolute bottom-6 left-4 right-36 z-20">
                    <div className="rounded-xl bg-black/50 backdrop-blur-md px-3 py-3">
                        <p className="text-xs text-white/50 mb-1">AI COACH</p>
                        <p className="text-sm text-white font-medium">
                            {message}
                        </p>
                    </div>
                </div>
            )}

            {/* Initial camera screen / start button */}
            {!isActive && (
                <div className="absolute inset-0 z-30 flex flex-col items-center justify-center bg-black/70 px-6">

                    <h1 className="text-3xl font-bold text-white mb-2">
                        AI Fitness Coach
                    </h1>

                    <p className="text-sm text-white/60 text-center mb-8">
                        {isLoading
                            ? "Preparing your AI fitness coach..."
                            : isModelReady
                                ? "Ready when you are. Let's get moving!"
                                : "Unable to load AI model."}
                    </p>

                    {error && (
                        <p className="text-sm text-red-400 text-center mb-4 break-words">
                            {error}
                        </p>
                    )}

                    <button
                        onClick={startCamera}
                        disabled={!isModelReady || isLoading}
                        className="w-full max-w-xs rounded-full bg-green-500 text-black font-bold py-4 text-base disabled:opacity-40 active:scale-95 transition"
                    >
                        {isLoading ? "Loading AI..." : "Start Workout"}
                    </button>
                </div>
            )}

            {/* Stop / reset controls */}
            {isActive && (
                <div className="absolute top-4 left-4 z-20 flex gap-2">
                    <button
                        onClick={stopCamera}
                        className="rounded-full bg-black/60 backdrop-blur-md text-white text-xs font-semibold px-4 py-2.5"
                    >
                        Stop
                    </button>

                    <button
                        onClick={resetWorkout}
                        className="rounded-full bg-black/60 backdrop-blur-md text-white text-xs font-semibold px-4 py-2.5"
                    >
                        Reset
                    </button>
                </div>
            )}

            {/* Error feedback */}
            {error && isActive && (
                <div className="absolute top-16 left-4 right-4 z-30 rounded-xl bg-red-500/80 p-3 text-sm text-white">
                    {error}
                </div>
            )}

        </div>
    );


}
