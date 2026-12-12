
// ==================================================
// 1. SPEECH RECOGNITION TYPES
// ==================================================

export interface SpeechRecognitionAlternativeLike {
  transcript: string;
}

// export interface SpeechRecognitionResultLike {
//   isFinal: boolean;
//   length: number;
//   [index: number]: SpeechRecognitionAlternativeLike;
// }

// export interface SpeechRecognitionEventLike extends Event {
//   resultIndex: number;
//   results: {
//     length: number;
//     [index: number]: SpeechRecognitionResultLike;
//   };
// }

// export interface SpeechRecognitionLike {
//   lang: string;
//   continuous: boolean;
//   interimResults: boolean;
//
//   onresult: ((event: SpeechRecognitionEventLike) => void) | null;
//   onerror: ((event: Event) => void) | null;
//   onend: (() => void) | null;
//
//   start(): void;
//   stop(): void;
//   abort(): void;
// }

export interface SpeechRecognitionConstructor {
  new(): SpeechRecognitionLike;
}


export interface SpeechRecognitionResultLike {
  readonly isFinal: boolean;
  readonly [index: number]: {
    readonly transcript: string;
    readonly confidence?: number;
  };
}

export interface SpeechRecognitionEventLike extends Event {
  readonly resultIndex: number;
  readonly results: ArrayLike<SpeechRecognitionResultLike>;
}

export interface SpeechRecognitionErrorEventLike extends Event {
  readonly error: string;
  readonly message?: string;
}

export interface SpeechRecognitionLike {
  continuous: boolean;
  interimResults: boolean;
  lang: string;

  onstart: ((event: Event) => void) | null;
  onaudiostart: ((event: Event) => void) | null;
  onsoundstart: ((event: Event) => void) | null;
  onspeechstart: ((event: Event) => void) | null;

  onresult:
  | ((event: SpeechRecognitionEventLike) => void)
  | null;

  onnomatch: ((event: SpeechRecognitionEventLike) => void) | null;

  onerror:
  | ((event: SpeechRecognitionErrorEventLike) => void)
  | null;

  onend: ((event: Event) => void) | null;

  start(): void;
  stop(): void;
  abort(): void;
}

export interface SpeechRecognitionConstructor {
  new(): SpeechRecognitionLike;
}
