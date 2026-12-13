
import { useEffect, useRef, useState } from "react";

// import { type SpeechRecognitionEventLike, type SpeechRecognitionConstructor, type SpeechRecognitionLike } from "../types/voice.ts";
import {
  type SpeechRecognitionEventLike,
  type SpeechRecognitionErrorEventLike,
  type SpeechRecognitionConstructor,
  type SpeechRecognitionLike

} from "../types/voice.ts";


const VITE_API_BASE_URL = import.meta.env.VITE_API_BASE_URL;


const IS_ANDROID = /Android/i.test(navigator.userAgent);
const RECORD_AUDIO_ALONGSIDE_RECOGNITION = !IS_ANDROID || import.meta.env.VITE_FORCE_RECORDED === "true";


const FATAL_RECOGNITION_ERROR = [
  "not-allowed",
  "service-not-allowed",
  "audio-capture",
  "language-not-supported",
]
declare global {
  interface Window {
    SpeechRecognition?: SpeechRecognitionConstructor;
    webkitSpeechRecognition?: SpeechRecognitionConstructor;
  }
}

// ==================================================
// 2. COMPONENT
// ==================================================

export function VoiceInput() {

  // ==================================================
  // 3. STATE
  // ==================================================

  const [isListening, setIsListening] = useState(false);

  const [audioUrlLink, setAudioUrlLink] =
    useState<string | null>(null);

  // Stores the final recognized text.
  const [transcript, setTranscript] = useState("");

  // Stores words that are still being recognized.
  const [interimTranscript, setInterimTranscript] = useState("");

  // Stores browser speech recognition status.
  const [recognitionSupported, setRecognitionSupported] =
    useState(true);

  const [recognitionError, setRecognitionError] =
    useState<string | null>(null);

  // ==================================================
  // 4. REFS
  // ==================================================

  const streamRef = useRef<MediaStream | null>(null);

  const recorderRef = useRef<MediaRecorder | null>(null);

  const audioChunksRef = useRef<Blob[]>([]);

  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);

  const wantListeningRef = useRef(false);

  // ==================================================
  // 5. INITIALIZE SPEECH RECOGNITION
  // ==================================================

  function startSpeechRecognition(): void {

    console.log("inside  startSpeechRecognition() .....02");
    console.log("User Agent:", navigator.userAgent);

    console.log(
      "SpeechRecognition:",
      window.SpeechRecognition
    );

    console.log(
      "webkitSpeechRecognition:",
      window.webkitSpeechRecognition
    );

    console.log(
      "MediaRecorder:",
      window.MediaRecorder
    );

    console.log(
      "MediaDevices:",
      navigator.mediaDevices
    );
    const SpeechRecognitionAPI =
      window.SpeechRecognition ||
      window.webkitSpeechRecognition;

    // Check whether the browser supports speech recognition.
    if (!SpeechRecognitionAPI) {

      setRecognitionSupported(false);

      console.warn("Speech recognition is not supported.");

      return;
    }

    setRecognitionSupported(true);

    // Create the recognition instance.
    const recognition: SpeechRecognitionLike =
      new SpeechRecognitionAPI();

    recognitionRef.current = recognition;

    // Configure recognition.
    recognition.continuous = true;

    recognition.interimResults = true;

    recognition.lang = "en-US";

    // ==================================================
    // HANDLE RECOGNIZED SPEECH
    // ==================================================
    recognition.onstart = () => {
      console.log("✅ Speech recognition ONSTART");
    };

    recognition.onaudiostart = () => {
      console.log("🎤 Speech recognition audio capture started");
    };

    recognition.onsoundstart = () => {
      console.log("🔊 Sound detected");
    };

    recognition.onspeechstart = () => {
      console.log("🗣️ Human speech detected");
    };

    recognition.onresult = (event: SpeechRecognitionEventLike) => {

      console.log("✅ SPEECH RESULT EVENT FIRED");

      let finalText = "";
      let interimText = "";

      for (
        let i = event.resultIndex;
        i < event.results.length;
        i++
      ) {
        const result = event.results[i];

        console.log("Recognized:", result[0].transcript);
        console.log("Is final:", result.isFinal);

        if (result.isFinal) {
          finalText += result[0].transcript + " ";
        } else {
          interimText += result[0].transcript;
        }
      }

      if (finalText) {
        setTranscript(previous => previous + finalText);
      }

      setInterimTranscript(interimText);
    };

    recognition.onnomatch = () => {
      console.warn("Speech recognition: No matching speech");
    };

    recognition.onerror = (event: any) => {
      console.error("❌ Recognition error:", event.error);
      console.error("Error message:", event.message);

      if (event.error !== "no-speech" && event.error !== "aborted") {

        setRecognitionError(`${event.error}${event.message ? ": " + event.message : ""}`
        );
      }

      if (FATAL_RECOGNITION_ERROR.includes(event.error)) {
        wantListeningRef.current = false;
      }
    };

    recognition.onend = () => {
      console.log("⚠️ Recognition ONEND");


      if (wantListeningRef.current && recognitionRef.current === recognition) {
        setTimeout(() => {
          if (!wantListeningRef.current) return;
          try {
            recognition.start();
            console.log("Recognition restarted");
          }
          catch (error) {
            console.error("Unable to restart recognition:", error);
          }
        }, 300);
      }
    };
    // recognition.onresult = function (
    //   event: SpeechRecognitionEventLike
    // ) {
    //
    //   let finalText = "";
    //
    //   let interimText = "";
    //
    //   // Process all new recognition results.
    //   for (
    //     let i = event.resultIndex;
    //     i < event.results.length;
    //     i++
    //   ) {
    //
    //     const result = event.results[i];
    //
    //     const recognizedText =
    //       result[0].transcript;
    //
    //     console.log(`sample of text ${recognizedText}`);
    //     if (result.isFinal) {
    //
    //       finalText += recognizedText + " ";
    //
    //     } else {
    //
    //       interimText += recognizedText;
    //
    //     }
    //
    //   }
    //
    //   // Append finalized words to the transcript.
    //   if (finalText !== "") {
    //
    //     setTranscript(function (previousText) {
    //
    //       return previousText + finalText;
    //
    //     });
    //
    //   }
    //
    //   // Display currently recognized, unfinished words.
    //   setInterimTranscript(interimText);
    //
    // };
    //
    // // ==================================================
    // // HANDLE RECOGNITION ERRORS
    // // ==================================================
    //
    // recognition.onerror = function (event: Event) {
    //
    //   console.log("Speech recognition error:", event);
    //   console.error("Speech recognition error:", event);
    //
    // };
    //
    // // ==================================================
    // // HANDLE RECOGNITION END
    // // ==================================================
    //
    // recognition.onend = function () {
    //
    //   console.log("Speech recognition ended.");
    //
    // };
    //
    // Start recognition.
    try {

      wantListeningRef.current = true;
      recognition.start();

      console.log("Speech recognition started.");

    } catch (error) {

      console.error(
        "Unable to start speech recognition:",
        error
      );

    }

  }

  // ==================================================
  // 6. STOP SPEECH RECOGNITION
  // ==================================================

  function stopSpeechRecognition(): void {
    console.log(`in stopSpeechRecognition() method 04`);

    wantListeningRef.current = false;

    const recognition = recognitionRef.current;

    if (recognition !== null) {

      try {

        recognition.stop();
        console.log(`recognition is stopped method 05`);

      } catch (error) {

        console.error(
          "Unable to stop speech recognition:",
          error
        );

      }

      recognitionRef.current = null;

    }

    // Clear unfinished words.
    setInterimTranscript("");

  }

  // ==================================================
  // 7. START AUDIO RECORDING
  // ==================================================

  async function startRecording(): Promise<void> {
    console.log("inside startRecording() .....01");

    setRecognitionError(null);

    if (!RECORD_AUDIO_ALONGSIDE_RECOGNITION) {
      console.log("Android detected: speech recognition only (no MediaRecorder).");
      setTranscript("");
      setInterimTranscript("");
      setIsListening(true);
      startSpeechRecognition();
      return;
    }

    try {

      // Request microphone permission.
      const stream =
        await navigator.mediaDevices.getUserMedia({
          audio: true
        });

      streamRef.current = stream;

      // Create MediaRecorder.
      const mediaRecorder = new MediaRecorder(stream);

      recorderRef.current = mediaRecorder;

      audioChunksRef.current = [];

      // Reset previous transcription.
      setTranscript("");

      setInterimTranscript("");

      // Collect audio chunks.
      mediaRecorder.ondataavailable = function (
        event: BlobEvent
      ) {

        if (event.data.size > 0) {

          audioChunksRef.current.push(event.data);

        }

      };

      // Register recording completion handler.
      mediaRecorder.onstop = handleRecordingComplete;

      // Start audio recording.
      mediaRecorder.start();

      setIsListening(true);

      // Start browser speech recognition simultaneously.
      startSpeechRecognition();

      console.log("Recording started.");

    } catch (error) {

      console.error(
        "Unable to start recording:",
        error
      );

      setRecognitionError(
        `Unable to start recording: ${error instanceof Error ? error.message : String(error)}`
      );

      stopMicrophone();

    }

  }

  // ==================================================
  // 8. STOP AUDIO RECORDING
  // ==================================================

  function stopRecording(): void {
    console.log(`in stopRecording() method 03`);
    // Stop speech recognition first.
    stopSpeechRecognition();

    const mediaRecorder = recorderRef.current;

    if (
      mediaRecorder !== null &&
      mediaRecorder.state === "recording"
    ) {

      // This triggers ondataavailable and then onstop.
      mediaRecorder.stop();

      console.log("Recording stop requested.");

    }
    else {
      setIsListening(false);
    }


  }

  // ==================================================
  // 9. HANDLE RECORDING COMPLETION
  // ==================================================

  async function handleRecordingComplete(): Promise<void> {

    const mediaRecorder = recorderRef.current;

    if (mediaRecorder === null) {

      return;

    }

    // Combine audio chunks into one Blob.
    const audioBlob = new Blob(
      audioChunksRef.current,
      {
        type: mediaRecorder.mimeType
      }
    );

    console.log("Audio Blob:", audioBlob);

    console.log("Audio size:", audioBlob.size);

    if (audioBlob.size === 0) {

      console.error("Recording is empty.");

      stopMicrophone();

      return;

    }

    // Create playback URL.
    const audioUrl = URL.createObjectURL(audioBlob);

    setAudioUrlLink(audioUrl);

    // Upload audio to Spring Boot.
    await uploadAudio(audioBlob);

    // Release microphone.
    stopMicrophone();

  }

  // ==================================================
  // 10. STOP MICROPHONE
  // ==================================================

  function stopMicrophone(): void {

    const stream = streamRef.current;

    if (stream !== null) {

      stream.getTracks().forEach(function (track) {

        track.stop();

      });

      streamRef.current = null;

    }

    recorderRef.current = null;

    setIsListening(false);

    console.log("Microphone released.");

  }

  // ==================================================
  // 11. UPLOAD AUDIO TO SPRING BOOT
  // ==================================================

  async function uploadAudio(audioBlob: Blob): Promise<void> {

    const formData = new FormData();

    formData.append(
      "file",
      audioBlob,
      "recording.webm"
    );

    try {

      const response = await fetch(
        `${VITE_API_BASE_URL}/api/audio/upload`,
        {
          method: "POST",
          body: formData
        }
      );

      if (!response.ok) {

        throw new Error(
          "Upload failed: " + response.status
        );

      }

      const result = await response.text();

      console.log("Backend response:", result);

    } catch (error) {

      console.error("Audio upload error:", error);

    }

  }

  // ==================================================
  // 12. TOGGLE RECORDING
  // ==================================================

  function toggleRecording(): void {

    if (isListening) {

      stopRecording();

    } else {

      startRecording();

    }

  }

  // ==================================================
  // 13. CLEANUP
  // ==================================================

  useEffect(() => {

    return () => {

      // Stop recognition if component unmounts.
      wantListeningRef.current = false;
      recognitionRef.current?.abort();

      // Stop microphone tracks.
      streamRef.current?.getTracks().forEach(
        track => track.stop()
      );

    };

  }, []);

  // Revoke old audio URLs when replaced or unmounted.
  useEffect(() => {

    return () => {

      if (audioUrlLink !== null) {

        URL.revokeObjectURL(audioUrlLink);

      }

    };

  }, [audioUrlLink]);

  // ==================================================
  // 14. UI
  // ==================================================

  return (

    <div>

      {/* RECORDING BUTTON */}

      <div>

        <button
          type="button"
          onClick={toggleRecording}
        >

          {isListening
            ? "🛑 Stop Recording"
            : "🎤 Start Recording"
          }

        </button>

      </div>

      {/* SPEECH RECOGNITION SUPPORT */}

      {!recognitionSupported && (

        <p>
          Your browser does not support speech recognition.
          Audio recording is still available.
        </p>

      )}



      {/* visible error */}

      {recognitionError !== null && (
        <p style={{ color: "crimson" }} >
          Voice Error : {recognitionError}
        </p>
      )}


      {/* LIVE TRANSCRIPTION */}

      <div>

        <h3>Live Transcription</h3>

        <div
          style={{
            border: "1px solid #ccc",
            padding: "12px",
            minHeight: "100px",
            borderRadius: "8px",
            marginTop: "10px"
          }}
        >

          {/* Final recognized text */}

          <span>
            {transcript}
          </span>

          {/* Currently recognized unfinished text */}

          <span
            style={{
              color: "gray"
            }}
          >
            {interimTranscript}
          </span>

          {/* Empty state */}

          {transcript === "" &&
            interimTranscript === "" && (

              <span style={{ color: "gray" }}>
                Start speaking to see transcription...
              </span>

            )}

        </div>

      </div>

      {/* AUDIO PLAYBACK */}

      {audioUrlLink !== null && (

        <div>

          <h3>Recorded Audio</h3>

          <audio
            controls
            src={audioUrlLink}
          />

        </div>

      )}

    </div>

  );

}
