
import Camera from "../src/components/Camera";

export default function Home() {
  return (
    <main className="min-h-screen bg-neutral-950 text-white px-5 py-12">
      <div className="max-w-3xl mx-auto space-y-8">
        <header className="text-center space-y-2">
          <h1 className="text-4xl font-bold">
            AI Fitness Coach
          </h1>
          <p className="text-neutral-400">
            Your personal AI-powered jumping jack counter.
          </p>
        </header>

        <Camera />

        <p className="text-center text-sm text-neutral-500">
          Your camera feed stays on your device.
        </p>
      </div>
    </main>
  );
}
