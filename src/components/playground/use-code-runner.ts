"use client";
import * as React from "react";
import { CodeRunner, type OutputChunk, type RunRequest, type RunResult, type RunnableLanguage, type RuntimeStatus } from "./runner";

export interface CodeRunnerState {
  status: RuntimeStatus;
  running: boolean;
  output: OutputChunk[];
  result: RunResult | null;
  run: (request: RunRequest) => Promise<RunResult>;
  warmUp: () => void;
  clear: () => void;
}

/** Cycle de vie d'un `CodeRunner` (un Web Worker par composant, arrêté au démontage). */
export function useCodeRunner(language: RunnableLanguage): CodeRunnerState {
  const [status, setStatus] = React.useState<RuntimeStatus>("idle");
  const [running, setRunning] = React.useState(false);
  const [output, setOutput] = React.useState<OutputChunk[]>([]);
  const [result, setResult] = React.useState<RunResult | null>(null);
  const runnerRef = React.useRef<CodeRunner | null>(null);

  const getRunner = React.useCallback(() => {
    if (!runnerRef.current) runnerRef.current = new CodeRunner(language, setStatus);
    return runnerRef.current;
  }, [language]);

  React.useEffect(() => {
    return () => {
      runnerRef.current?.dispose();
      runnerRef.current = null;
    };
  }, [language]);

  const run = React.useCallback(
    async (request: RunRequest) => {
      setRunning(true);
      setOutput([]);
      setResult(null);
      const res = await getRunner().run(request, (chunk) => setOutput((prev) => (prev.length > 2000 ? prev : [...prev, chunk])));
      setResult(res);
      setRunning(false);
      return res;
    },
    [getRunner],
  );

  const warmUp = React.useCallback(() => {
    if (status === "idle") void getRunner().warmUp();
  }, [getRunner, status]);

  const clear = React.useCallback(() => {
    runnerRef.current?.cancel();
    setOutput([]);
    setResult(null);
    setRunning(false);
  }, []);

  return { status, running, output, result, run, warmUp, clear };
}
