import { useRef, useCallback } from 'react'

export function useAudio() {
  const audioCtxRef = useRef(null)

  const initAudio = useCallback(() => {
    if (typeof Notification !== 'undefined' && Notification.permission === 'default') {
      Notification.requestPermission()
    }

    if (audioCtxRef.current) {
      if (audioCtxRef.current.state === 'suspended') {
        audioCtxRef.current.resume()
      }
      return
    }

    try {
      const ctx = new (window.AudioContext || window.webkitAudioContext)()
      audioCtxRef.current = ctx
      ctx.resume()
    } catch (e) { }
  }, [])

  const playBeep = useCallback(async () => {
    // console.log("playBeep called");
    try {
      let ctx = audioCtxRef.current
      if (!ctx) {
        // console.log("creating new context in playBeep");
        ctx = new (window.AudioContext || window.webkitAudioContext)()
        audioCtxRef.current = ctx
      }

      await ctx.resume()

      const now = ctx.currentTime + 0.05

      // Digital alarm clock sequence repeating for exactly 5 seconds
      const beepDuration = 0.1;   // 0.1s beep
      const beepGap = 0.1;        // 0.1s silence
      const clusterPause = 0.5;   // 0.5s pause between clusters of 4 beeps
      const beepsPerCluster = 4;
      const beepFreq = 1500;      // high-pitched digital beep (like a Casio watch or microwave)

      // Total cluster duration: 4 * (0.1 + 0.1) - 0.1 + 0.5 = 1.2s. 
      // 4 clusters = 4.8s. We can comfortably fit 4 clusters in ~5 seconds.
      const clusterDuration = beepsPerCluster * (beepDuration + beepGap) - beepGap + clusterPause;
      const totalClusters = 4;

      for (let c = 0; c < totalClusters; c++) {
        for (let i = 0; i < beepsPerCluster; i++) {
          const t = now + (c * clusterDuration) + (i * (beepDuration + beepGap));

          const osc = ctx.createOscillator();
          const gainNode = ctx.createGain();

          osc.type = 'square';    // square wave gives the harsh digital alarm feel
          osc.frequency.setValueAtTime(beepFreq, t);

          gainNode.gain.setValueAtTime(0, t);
          gainNode.gain.linearRampToValueAtTime(0.3, t + 0.01);         // instant attack
          gainNode.gain.setValueAtTime(0.3, t + beepDuration - 0.02);
          gainNode.gain.linearRampToValueAtTime(0, t + beepDuration);   // clean release

          osc.connect(gainNode);
          gainNode.connect(ctx.destination);

          osc.start(t);
          osc.stop(t + beepDuration);
        }
      }

      // console.log("Audio scheduled successfully");
    } catch (e) {
      console.error("Audio error in playBeep:", e);
    }

    if (typeof Notification !== 'undefined' && Notification.permission === 'granted') {
      new Notification('PomoCron', {
        body: "Time's up! Your session has ended.",
        icon: '/favicon.ico'
      })
    }
  }, [])

  const stopAudio = useCallback(() => {
    try {
      if (audioCtxRef.current) {
        audioCtxRef.current.close()
        audioCtxRef.current = null
      }
    } catch (e) { }
  }, [])

  return { initAudio, playBeep, stopAudio }
}