import AgoraRTC, {
  type IAgoraRTCClient,
  type ILocalAudioTrack,
  type IMicrophoneAudioTrack,
  type IRemoteAudioTrack,
  type IBufferSourceAudioTrack,
  type DeviceInfo,
} from 'agora-rtc-sdk-ng';

let configured = false;
let autoplayUnlockAttached = false;
let autoplayBlocked = false;
const activeRemoteAudioTracks = new Set<IRemoteAudioTrack>();
const autoplayListeners = new Set<(blocked: boolean) => void>();

function setAutoplayBlocked(next: boolean) {
  if (autoplayBlocked === next) return;
  autoplayBlocked = next;
  autoplayListeners.forEach((fn) => {
    try {
      fn(next);
    } catch {
      // Ignore listener errors
    }
  });
}

export function isAgoraAutoplayBlocked(): boolean {
  return autoplayBlocked;
}

export function onAgoraAutoplayStateChange(listener: (blocked: boolean) => void): () => void {
  autoplayListeners.add(listener);
  listener(autoplayBlocked);
  return () => {
    autoplayListeners.delete(listener);
  };
}

export function registerRemoteAudioTrack(track: IRemoteAudioTrack | null | undefined): void {
  if (!track) return;
  activeRemoteAudioTracks.add(track);
  attachMobileAudioUnlockListeners();
}

export function unregisterRemoteAudioTrack(track: IRemoteAudioTrack | null | undefined): void {
  if (!track) return;
  activeRemoteAudioTracks.delete(track);
  if (activeRemoteAudioTracks.size === 0) {
    setAutoplayBlocked(false);
  }
}

/**
 * Unlocks Web Audio / Agora audio playback on iOS Safari, Android Chrome, Desktop Chrome, and Capacitor WebView.
 * Safe to invoke inside any user tap/pointer gesture or Agora onAutoplayFailed callback.
 */
export function unlockAgoraAudioPlayback(): void {
  if (typeof window === 'undefined') return;
  try {
    const rtcAny = AgoraRTC as any;
    if (typeof rtcAny.resumeAudioContext === 'function') {
      void rtcAny.resumeAudioContext();
    }
  } catch {
    // Ignore resume errors
  }

  // Re-trigger play() on every registered remote audio track (Agora v4 isPlaying can report true while AudioContext is suspended!)
  activeRemoteAudioTracks.forEach((track) => {
    try {
      track.play();
    } catch {
      // Ignore individual playback errors
    }
  });

  try {
    const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
    if (AudioCtx) {
      const ctx = new AudioCtx();
      if (ctx.state === 'suspended') {
        void ctx.resume().then(() => ctx.close().catch(() => undefined)).catch(() => undefined);
      } else {
        void ctx.close().catch(() => undefined);
      }
    }
  } catch {
    // Ignore AudioContext unlock errors
  }

  setAutoplayBlocked(false);
}

function attachMobileAudioUnlockListeners() {
  if (autoplayUnlockAttached || typeof window === 'undefined') return;
  autoplayUnlockAttached = true;

  const resumeAudio = () => {
    autoplayUnlockAttached = false;
    window.removeEventListener('pointerdown', resumeAudio, true);
    window.removeEventListener('touchstart', resumeAudio, true);
    window.removeEventListener('click', resumeAudio, true);
    unlockAgoraAudioPlayback();
  };

  window.addEventListener('pointerdown', resumeAudio, { capture: true, passive: true });
  window.addEventListener('touchstart', resumeAudio, { capture: true, passive: true });
  window.addEventListener('click', resumeAudio, { capture: true, passive: true });
}

export function getConfiguredAgoraRTC() {
  if (!configured) {
    configured = true;
    try {
      AgoraRTC.disableLogUpload();
      AgoraRTC.setLogLevel(4);
      AgoraRTC.onAutoplayFailed = () => {
        setAutoplayBlocked(true);
        attachMobileAudioUnlockListeners();
      };
    } catch {
      // Ignore if SDK runtime does not expose log or autoplay controls
    }
  }
  return AgoraRTC;
}

export function createLiveAgoraClient(): IAgoraRTCClient {
  const sdk = getConfiguredAgoraRTC();
  return sdk.createClient({ mode: 'live', codec: 'vp8' });
}

export function isMicPermissionDeniedError(err: unknown): boolean {
  const e = err as any;
  const code = String(e?.code || '').toUpperCase();
  const name = String(e?.name || '');
  const msg = String(e?.message || '').toLowerCase();
  return (
    code === 'PERMISSION_DENIED' ||
    name === 'NotAllowedError' ||
    name === 'PermissionDeniedError' ||
    name === 'SecurityError' ||
    msg.includes('permission denied') ||
    msg.includes('not allowed') ||
    msg.includes('permissions policy') ||
    msg.includes('feature policy')
  );
}

/**
 * Creates a real-device production microphone track with AEC/ANS/AGC and multi-step fallback
 * for Android Chrome, Capacitor WebView, Samsung/Xiaomi HAL delays, and iOS Safari.
 * Never opens & destroys a separate probe stream first (which locks Android AudioFlinger).
 */
export async function createProductionMicTrack(deviceId?: string): Promise<ILocalAudioTrack> {
  const sdk = getConfiguredAgoraRTC();

  // Attempt 1: Full production voice config with AEC/ANS/AGC
  try {
    return await sdk.createMicrophoneAudioTrack({
      AEC: true,
      ANS: true,
      AGC: true,
      encoderConfig: 'speech_standard',
      ...(deviceId ? { microphoneId: deviceId } : {}),
    });
  } catch (firstErr) {
    if (isMicPermissionDeniedError(firstErr)) {
      throw firstErr;
    }
  }

  // Brief hardware-release delay before bare retry (prevents Android NotReadableError / HAL busy)
  await new Promise((resolve) => setTimeout(resolve, 220));

  // Attempt 2: Bare Agora microphone track (no custom encoder/AEC constraints)
  try {
    return await sdk.createMicrophoneAudioTrack(deviceId ? { microphoneId: deviceId } : undefined);
  } catch (secondErr) {
    if (isMicPermissionDeniedError(secondErr)) {
      throw secondErr;
    }
  }

  // Attempt 3: Direct browser getUserMedia wrapped in Agora custom audio track (works on quirky mobile WebViews)
  if (typeof navigator !== 'undefined' && navigator.mediaDevices?.getUserMedia) {
    const stream = await navigator.mediaDevices.getUserMedia({
      audio: deviceId
        ? { deviceId: { ideal: deviceId }, echoCancellation: true, noiseSuppression: true, autoGainControl: true }
        : true,
      video: false,
    });
    const mediaStreamTrack = stream.getAudioTracks()[0];
    if (mediaStreamTrack) {
      return sdk.createCustomAudioTrack({ mediaStreamTrack });
    }
  }

  throw new Error('Could not access device microphone.');
}

/**
 * Publishes a shared party-room music track over Agora RTC alongside the speaker's microphone,
 * so the host, seated guests, and all viewers hear clear balanced music while voice continues.
 * Supports both local audio Files and CORS-accessible HTTPS audio URLs.
 */
export async function startSharedRtcMusicTrack(
  client: IAgoraRTCClient | null,
  source: string | File,
  volume = 45,
  loop = false,
): Promise<IBufferSourceAudioTrack | null> {
  if (!client || client.connectionState !== 'CONNECTED') return null;
  const sdk = getConfiguredAgoraRTC();
  try {
    const track = await sdk.createBufferSourceAudioTrack({ source });
    track.setVolume(Math.max(10, Math.min(100, volume)));
    track.startProcessAudioBuffer({ loop });
    await client.publish([track]);
    try {
      track.play();
    } catch {
      // Local preview play may be blocked until gesture; remote stream still publishes
    }
    return track;
  } catch {
    return null;
  }
}

export async function stopSharedRtcMusicTrack(
  client: IAgoraRTCClient | null,
  track: IBufferSourceAudioTrack | null,
): Promise<void> {
  if (!track) return;
  try {
    track.stopProcessAudioBuffer();
  } catch {
    // Ignore
  }
  try {
    track.stop();
  } catch {
    // Ignore
  }
  try {
    if (client && client.connectionState === 'CONNECTED') {
      await client.unpublish([track]);
    }
  } catch {
    // Ignore unpublish races during teardown or handover
  }
  try {
    track.close();
  } catch {
    // Ignore
  }
}

/**
 * Subscribes to audio route / microphone hardware changes (Bluetooth, headset, USB mic)
 * and automatically switches the active microphone track cleanly when devices change.
 */
export function watchAudioDeviceRouteChanges(
  getActiveMic: () => ILocalAudioTrack | IMicrophoneAudioTrack | null,
  onRouteChanged?: (label: string) => void,
): () => void {
  const sdk = getConfiguredAgoraRTC();
  let active = true;

  const trySwitchDevice = async (mic: ILocalAudioTrack | IMicrophoneAudioTrack, deviceId: string) => {
    if (typeof (mic as IMicrophoneAudioTrack).setDevice === 'function') {
      await (mic as IMicrophoneAudioTrack).setDevice(deviceId);
    }
  };

  const prevHandler = sdk.onMicrophoneChanged;
  sdk.onMicrophoneChanged = async (changedDevice: DeviceInfo) => {
    if (!active) return;
    const mic = getActiveMic();
    if (!mic) return;
    try {
      if (changedDevice.state === 'ACTIVE' && changedDevice.device?.deviceId) {
        await trySwitchDevice(mic, changedDevice.device.deviceId);
        onRouteChanged?.(changedDevice.device.label || 'Audio device switched');
      } else if (changedDevice.state === 'INACTIVE') {
        const mics = await sdk.getMicrophones();
        if (mics.length > 0 && mics[0].deviceId) {
          await trySwitchDevice(mic, mics[0].deviceId);
          onRouteChanged?.(mics[0].label || 'Default microphone');
        }
      }
    } catch {
      // Ignore transient route-switch errors on unsupported browsers
    }
  };

  const handleBrowserDeviceChange = () => {
    if (!active) return;
    const mic = getActiveMic();
    if (!mic) return;
    void sdk
      .getMicrophones()
      .then((mics) => {
        if (!active || !mics.length) return;
        const currentId = mic.getTrackLabel?.() || '';
        const stillExists = mics.some((m) => m.label === currentId);
        if (!stillExists && mics[0]?.deviceId) {
          return trySwitchDevice(mic, mics[0].deviceId);
        }
        return undefined;
      })
      .catch(() => undefined);
  };

  if (typeof navigator !== 'undefined' && navigator.mediaDevices?.addEventListener) {
    navigator.mediaDevices.addEventListener('devicechange', handleBrowserDeviceChange);
  }

  return () => {
    active = false;
    if (sdk.onMicrophoneChanged !== prevHandler) {
      sdk.onMicrophoneChanged = prevHandler;
    }
    if (typeof navigator !== 'undefined' && navigator.mediaDevices?.removeEventListener) {
      navigator.mediaDevices.removeEventListener('devicechange', handleBrowserDeviceChange);
    }
  };
}

export async function safeLeaveAgoraClient(client: IAgoraRTCClient | null): Promise<void> {
  if (!client) return;
  try {
    client.removeAllListeners();
  } catch {
    // Ignore listener cleanup errors
  }
  try {
    if (client.connectionState && client.connectionState !== 'DISCONNECTED') {
      await client.leave();
    }
  } catch {
    // Suppress benign WS_ABORT / teardown races when leaving an active or connecting channel
  }
}
