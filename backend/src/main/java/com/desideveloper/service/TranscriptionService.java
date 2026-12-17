
package com.desideveloper.service;

import java.io.BufferedInputStream;
import java.io.File;
import java.io.FileInputStream;
import java.nio.ByteBuffer;
import java.nio.ByteOrder;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;

import javax.sound.sampled.AudioInputStream;
import javax.sound.sampled.AudioSystem;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import io.github.givimad.whisperjni.WhisperContext;
import io.github.givimad.whisperjni.WhisperFullParams;
import io.github.givimad.whisperjni.WhisperJNI;
import jakarta.annotation.PostConstruct;
import jakarta.annotation.PreDestroy;
import lombok.extern.slf4j.Slf4j;

@Service
@Slf4j
public class TranscriptionService {
  @Value("${whisper.model.path:./models/ggml-base.en.bin}")
  private String MODEL_PATH;

  private WhisperContext ctx;
  private WhisperJNI whisper;

  @PostConstruct
  public void init() throws Exception {
    WhisperJNI.loadLibrary();
    whisper = new WhisperJNI();
    ctx = whisper.init(Paths.get(MODEL_PATH));
    log.info("Whisper model loaded successfully into memory.");
  }

  public synchronized String transcribe(Path rawAudioPath) throws Exception {

    Path wavPath = Paths.get(rawAudioPath.toString() + "_converted.wav");
    try {
      // 1. Convert uploaded audio (webm/mp3/ogg) to 16kHz, 16-bit, Mono WAV using
      // FFmpeg
      convertTo16kHzWav(rawAudioPath, wavPath);
      // 2. Read WAV audio samples as float array
      float[] samples = readWavSamples(wavPath.toFile());
      // 3. Run Whisper Transcription
      WhisperFullParams params = new WhisperFullParams();
      int result = whisper.full(ctx, params, samples, samples.length);
      if (result != 0) {
        throw new RuntimeException("Whisper transcription failed with code: " + result);
      }
      // 4. Extract text from segments
      StringBuilder transcript = new StringBuilder();
      int numSegments = whisper.fullNSegments(ctx);
      for (int i = 0; i < numSegments; i++) {

        transcript.append(whisper.fullGetSegmentText(ctx, i));
      }
      return transcript.toString().trim();
    } finally {
      // Clean up temporary converted file
      Files.deleteIfExists(wavPath);
    }
  }

  private void convertTo16kHzWav(Path input, Path output) throws Exception {
    ProcessBuilder pb = new ProcessBuilder(
        "ffmpeg", "-y", "-i", input.toAbsolutePath().toString(),
        "-ar", "16000", // 16kHz sample rate
        "-ac", "1", // Mono channel
        "-c:a", "pcm_s16le", // 16-bit PCM
        output.toAbsolutePath().toString());
    pb.redirectErrorStream(true);
    Process process = pb.start();
    int exitCode = process.waitFor();
    if (exitCode != 0) {
      throw new RuntimeException("FFmpeg audio conversion failed.");
    }
  }

  private float[] readWavSamples(File wavFile) throws Exception {
    try (
        AudioInputStream ais = AudioSystem.getAudioInputStream(new BufferedInputStream(new FileInputStream(wavFile)))) {
      byte[] bytes = ais.readAllBytes();
      int numSamples = bytes.length / 2;
      float[] samples = new float[numSamples];
      ByteBuffer bb = ByteBuffer.wrap(bytes).order(ByteOrder.LITTLE_ENDIAN);
      for (int i = 0; i < numSamples; i++) {
        samples[i] = bb.getShort() / 32768.0f;
      }
      return samples;
    }
  }

  @PreDestroy
  public void cleanup() {
    if (ctx != null) {
      ctx.close();
    }
  }
}
