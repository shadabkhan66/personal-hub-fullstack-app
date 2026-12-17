
import { useEffect, useRef, useState } from "react";

import {
  type SpeechRecognitionEventLike,
  type SpeechRecognitionErrorEventLike,
  type SpeechRecognitionConstructor,
  type SpeechRecognitionLike
} from "../types/voice";

// Backend URL
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

// Browser speech recognition errors that should stop automatic restarting.
const FATAL_ERRORS = [
  "not-allowed",
  "service-not-allowed",
  "audio-capture",
  "language-not-supported"
];

// Supported recording formats, in preferred order.
const MIME_TYPES = [
  "audio/webm;codecs=opus",
  "audio/ogg;codecs=opus",
  "audio/mp4"
];


export function VoiceInput() {

  // STATE

  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [interimTranscript, setInterimTranscript] = useState("");
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [status, setStatus] = useState("Ready");
  const [error, setError] = useState<string | null>(null);

  // REFS

  const streamRef = useRef<MediaStream | null>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  // Refs avoid depending on React state inside browser callbacks.
  const recordingRef = useRef(false);
  const wantRecognitionRef = useRef(false);
  const fatalRecognitionRef = useRef(false);


  // SPEECH RECOGNITION
  function startSpeechRecognition() {

    const SpeechAPI = window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechAPI) {
      setStatus("Recording only: speech recognition unavailable");
      return;
    }

    // Avoid starting another recognition instance.
    if (recognitionRef.current) return;

    const recognition = new SpeechAPI();

    recognitionRef.current = recognition;
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = "en-US";

    recognition.onstart = () => {
      console.log("Speech recognition started");
      setStatus("Recording and transcribing");
    };

    recognition.onresult = (event: SpeechRecognitionEventLike) => {

      let finalText = "";
      let interimText = "";

      for (
        let i = event.resultIndex;
        i < event.results.length;
        i++
      ) {

        const result = event.results[i];
        const text = result[0].transcript;

        if (result.isFinal) {
          finalText += text + " ";
        } else {
          interimText += text;
        }
      }

      if (finalText) {
        setTranscript(previous => previous + finalText);
      }

      setInterimTranscript(interimText);
    };

    recognition.onerror = (
      event: SpeechRecognitionErrorEventLike
    ) => {

      console.error("Speech recognition error:", event.error);

      if (FATAL_ERRORS.includes(event.error)) {

        fatalRecognitionRef.current = true;

        setError(
          "Speech recognition stopped: " + event.error
        );

        // IMPORTANT:
        // Do not stop MediaRecorder.
        // Audio recording must continue even if recognition fails.
      }
    };

    recognition.onend = () => {

      console.log("Speech recognition ended");

      if (
        wantRecognitionRef.current &&
        !fatalRecognitionRef.current &&
        recognitionRef.current === recognition
      ) {

        // Android and Chrome may automatically end recognition.
        // Try restarting it while recording is active.
        setTimeout(() => {

          if (
            !wantRecognitionRef.current ||
            fatalRecognitionRef.current ||
            recognitionRef.current !== recognition
          ) {
            return;
          }

          try {
            recognition.start();
          } catch (err) {
            console.warn("Recognition restart failed:", err);
          }

        }, 500);

      }
    };

    try {

      wantRecognitionRef.current = true;
      fatalRecognitionRef.current = false;

      recognition.start();

    } catch (err) {

      console.error("Unable to start recognition:", err);

      recognitionRef.current = null;
      wantRecognitionRef.current = false;

      setError("Could not start speech recognition");

    }
  }

  // ==============================
  // STOP SPEECH RECOGNITION
  // ==============================

  function stopSpeechRecognition() {

    wantRecognitionRef.current = false;

    const recognition = recognitionRef.current;

    recognitionRef.current = null;

    if (recognition) {

      try {
        recognition.stop();
      } catch (err) {
        console.warn("Recognition stop error:", err);
      }
    }

    setInterimTranscript("");
  }

  // ==============================
  // START RECORDING
  // ==============================

  async function startRecording() {

    // Prevent duplicate recording requests.
    if (recordingRef.current) return;

    setError(null);
    setTranscript("");
    setInterimTranscript("");

    setStatus("Requesting microphone permission...");

    try {

      // Request microphone permission.
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: true
      });

      streamRef.current = stream;

      // Select a supported recording format.
      const mimeType = MIME_TYPES.find(type =>
        MediaRecorder.isTypeSupported(type)
      );

      const recorder = mimeType
        ? new MediaRecorder(stream, { mimeType })
        : new MediaRecorder(stream);

      recorderRef.current = recorder;

      chunksRef.current = [];

      // Collect recorded audio.
      recorder.ondataavailable = (event: BlobEvent) => {

        if (event.data.size > 0) {

          chunksRef.current.push(event.data);

          console.log("Audio chunk:", event.data.size);
        }
      };

      // Called after the final audio chunk is collected.
      recorder.onstop = () => {

        handleRecordingComplete(recorder);
      };

      // Start audio recording.
      recorder.start(1000);

      recordingRef.current = true;
      setIsListening(true);
      setStatus("Recording...");

      console.log("Recording started:", recorder.mimeType);

      // Speech recognition is optional.
      // If it fails, audio recording continues.
      startSpeechRecognition();

    } catch (err) {

      console.error("Recording start failed:", err);

      setError(
        err instanceof Error
          ? err.message
          : String(err)
      );

      setStatus("Recording failed");

      cleanupMicrophone();
    }
  }

  // ==============================
  // STOP RECORDING
  // ==============================

  function stopRecording() {

    if (!recordingRef.current) return;

    // Stop transcription first.
    stopSpeechRecognition();

    const recorder = recorderRef.current;

    if (recorder && recorder.state !== "inactive") {

      setStatus("Finishing recording...");

      // onstop will handle the final audio and upload.
      recorder.stop();

    } else {

      cleanupMicrophone();
    }
  }

  // ==============================
  // RECORDING COMPLETED
  // ==============================

  async function handleRecordingComplete(
    recorder: MediaRecorder
  ) {

    try {

      const blob = new Blob(chunksRef.current, {
        type: recorder.mimeType
      });

      console.log("Final audio size:", blob.size);
      console.log("Final audio type:", blob.type);

      if (blob.size === 0) {

        throw new Error("Recorded audio is empty");
      }

      // Create local playback URL.
      const url = URL.createObjectURL(blob);

      setAudioUrl(previous => {

        if (previous) {
          URL.revokeObjectURL(previous);
        }

        return url;
      });

      // Release microphone BEFORE uploading.
      cleanupMicrophone();

      setStatus("Uploading audio...");

      // Upload audio to Spring Boot.
      await uploadAudio(blob);

      setStatus("Recording completed");

    } catch (err) {

      console.error("Recording completion error:", err);

      setError(
        err instanceof Error ? err.message : String(err)
      );

      setStatus("Recording failed");

      cleanupMicrophone();
    }
  }

  // ==============================
  // UPLOAD AUDIO
  // ==============================

  async function uploadAudio(blob: Blob) {

    const extension =
      blob.type.includes("ogg") ? "ogg" :
        blob.type.includes("mp4") ? "mp4" :
          "webm";

    const formData = new FormData();

    formData.append(
      "file",
      blob,
      appendReadableTimestamp(`recording.${extension}`)
    );

    try {

      const response = await fetch(
        `${API_BASE_URL}/api/audio/upload`,
        {
          method: "POST",
          body: formData
        }
      );

      if (!response.ok) {
        throw new Error(
          `Upload failed: HTTP ${response.status}`
        );
      }

      const result = await response.text();

      console.log("Backend response:", result);

    } catch (err) {

      console.error("Audio upload failed:", err);

      setError(
        err instanceof Error ? err.message : String(err)
      );

      setStatus("Upload failed");
    }
  }

  const appendReadableTimestamp = (originalName: string): string => {
    const now = new Date();
    const pad = (n: number) => String(n).padStart(2, '0');

    // Date parts (Local time; use getUTCFullYear(), etc. if you prefer UTC)
    const year = now.getFullYear();
    const month = pad(now.getMonth() + 1); // Months are 0-indexed
    const day = pad(now.getDate());

    // Time parts
    const hours = pad(now.getHours());
    const minutes = pad(now.getMinutes());
    const seconds = pad(now.getSeconds());

    // Format: YYYY_MM_DD__HH_MM_SS (change underscores to hyphens if preferred)
    const timestamp = `${year}_${month}_${day}__${hours}_${minutes}_${seconds}`;

    const lastDotIndex = originalName.lastIndexOf('.');
    if (lastDotIndex === -1) {
      return `${originalName}_${timestamp}`;
    }

    const name = originalName.substring(0, lastDotIndex);
    const ext = originalName.substring(lastDotIndex);

    return `${name}_${timestamp}${ext}`;
  };



  // ==============================
  // RELEASE MICROPHONE
  // ==============================

  function cleanupMicrophone() {

    streamRef.current?.getTracks().forEach(track => {
      track.stop();
    });

    streamRef.current = null;

    recorderRef.current = null;

    recordingRef.current = false;

    setIsListening(false);

    console.log("Microphone released");
  }

  // ==============================
  // COMPONENT CLEANUP
  // ==============================

  useEffect(() => {

    return () => {

      wantRecognitionRef.current = false;

      recognitionRef.current?.abort();

      streamRef.current?.getTracks().forEach(track => {
        track.stop();
      });

      // Revoke playback URL.
      if (audioUrl) {
        URL.revokeObjectURL(audioUrl);
      }
    };

  }, [audioUrl]);

  // ==============================
  // USER INTERACTION
  // ==============================

  function toggleRecording() {

    if (recordingRef.current) {
      stopRecording();
    } else {
      startRecording();
    }
  }

  // ==============================
  // UI
  // ==============================

  return (

    <div>

      <button
        type="button"
        onClick={toggleRecording}
        disabled={status === "Finishing recording..." ||
          status === "Uploading audio..."}
      >
        {isListening ? "🛑 Stop Recording" : "🎤 Start Recording"}
      </button>

      <p>Status: {status}</p>

      {error && (
        <p style={{ color: "crimson" }}>
          {error}
        </p>
      )}

      <h3>Live Transcription</h3>

      <div style={{
        border: "1px solid #ccc",
        padding: "12px",
        minHeight: "100px",
        borderRadius: "8px"
      }}>
        {transcript}
        <span style={{ color: "gray" }}>
          {interimTranscript}
        </span>

        {!transcript && !interimTranscript &&
          "Start speaking to see transcription..."}
      </div>

      {audioUrl && (
        <>
          <h3>Recorded Audio</h3>

          <audio
            controls
            playsInline
            src={audioUrl}
          />
        </>
      )}

    </div>
  );
}
