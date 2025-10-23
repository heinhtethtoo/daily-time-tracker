/**
 * Audio Utility - Spiritual Tones & Sound Effects
 *
 * Features:
 * - 432Hz spiritual tones for Pomodoro completion
 * - Web Audio API for tone generation
 * - Vibration feedback (mobile)
 * - Volume control
 */

let audioContext: AudioContext | null = null;

/**
 * Initialize Audio Context
 * Must be called after user interaction (browser policy)
 */
export function initAudioContext(): AudioContext | null {
  if (!audioContext) {
    try {
      audioContext = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
    } catch (error) {
      console.error('Web Audio API is not supported:', error);
      return null;
    }
  }
  return audioContext;
}

/**
 * Play a spiritual tone using Web Audio API
 *
 * @param frequency - Frequency in Hz (default 432Hz - healing frequency)
 * @param duration - Duration in seconds (default 1.5s)
 * @param volume - Volume 0.0 to 1.0 (default 0.3)
 */
export function playSpiritualTone(
  frequency: number = 432,
  duration: number = 1.5,
  volume: number = 0.3
): void {
  try {
    if (!audioContext) {
      audioContext = initAudioContext();
    }

    if (!audioContext) {
      console.warn('Audio context not available');
      return;
    }

    // Resume context if suspended (browser autoplay policy)
    if (audioContext.state === 'suspended') {
      audioContext.resume();
    }

    // Create oscillator (tone generator)
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();

    // Connect nodes: Oscillator -> Gain -> Output
    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);

    // Set tone properties
    oscillator.type = 'sine'; // Pure sine wave for smooth tone
    oscillator.frequency.value = frequency;

    // Volume envelope for smooth fade in/out
    const currentTime = audioContext.currentTime;
    gainNode.gain.setValueAtTime(0, currentTime);
    gainNode.gain.linearRampToValueAtTime(volume, currentTime + 0.1); // Fade in
    gainNode.gain.linearRampToValueAtTime(0, currentTime + duration); // Fade out

    // Play the tone
    oscillator.start(currentTime);
    oscillator.stop(currentTime + duration);

    // Vibrate if supported (mobile devices)
    if ('vibrate' in navigator) {
      navigator.vibrate([200, 100, 200]); // Pattern: vibrate, pause, vibrate
    }
  } catch (error) {
    console.error('Error playing spiritual tone:', error);
  }
}

/**
 * Spiritual frequencies and their meanings
 */
export const SpiritualFrequencies = {
  // Solfeggio Frequencies
  LIBERATION: 396, // Liberating guilt and fear
  UNDOING: 417, // Undoing situations and facilitating change
  TRANSFORMATION: 528, // Transformation and miracles (DNA repair)
  CONNECTION: 639, // Connecting/relationships
  EXPRESSION: 741, // Awakening intuition
  SPIRITUAL_ORDER: 852, // Returning to spiritual order

  // Other healing frequencies
  HEALING: 432, // Universal healing frequency
  EARTH: 528, // Earth resonance
  LOVE: 528, // Love frequency (same as transformation)
} as const;

/**
 * Play tone for Pomodoro work session completion
 * Higher pitch = energizing
 */
export function playWorkCompleteSound() {
  playSpiritualTone(SpiritualFrequencies.TRANSFORMATION, 1.5, 0.4);
}

/**
 * Play tone for break completion
 * Lower pitch = calming
 */
export function playBreakCompleteSound() {
  playSpiritualTone(SpiritualFrequencies.HEALING, 1.5, 0.3);
}

/**
 * Play notification sound (gentle)
 */
export function playNotificationSound() {
  playSpiritualTone(639, 0.5, 0.2);
}

/**
 * Vibrate device (if supported)
 *
 * @param pattern - Vibration pattern in milliseconds
 */
export function vibrate(pattern: number | number[]) {
  if ('vibrate' in navigator) {
    navigator.vibrate(pattern);
  }
}

/**
 * Check if audio is supported
 */
export function isAudioSupported(): boolean {
  return typeof window !== 'undefined' &&
         ('AudioContext' in window || 'webkitAudioContext' in (window as unknown as { webkitAudioContext?: typeof AudioContext }));
}

/**
 * Check if vibration is supported
 */
export function isVibrationSupported(): boolean {
  return typeof navigator !== 'undefined' && 'vibrate' in navigator;
}

/**
 * Play a sequence of tones (e.g., for achievements)
 *
 * @param frequencies - Array of frequencies to play
 * @param duration - Duration of each tone
 * @param gap - Gap between tones
 */
export function playSequence(
  frequencies: number[],
  duration: number = 0.3,
  gap: number = 0.1
): void {
  frequencies.forEach((freq, index) => {
    setTimeout(() => {
      playSpiritualTone(freq, duration, 0.3);
    }, index * (duration + gap) * 1000);
  });
}

/**
 * Play achievement sound (ascending tones)
 */
export function playAchievementSound() {
  playSequence([396, 528, 639], 0.25, 0.05);
}

/**
 * Play error/alert sound
 */
export function playAlertSound() {
  playSpiritualTone(300, 0.3, 0.2);
  setTimeout(() => playSpiritualTone(300, 0.3, 0.2), 400);
}
