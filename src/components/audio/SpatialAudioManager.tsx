"use client";

import { useEffect, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { buildMusicLoop, buildRainLoop, decodeSamples } from "@/lib/audio";
import { dimensionState } from "@/lib/palette";
import { useExperienceStore } from "@/store/useExperienceStore";

export default function SpatialAudioManager() {
  const camera = useThree((state) => state.camera);
  const scene = useThree((state) => state.scene);
  const phase = useExperienceStore((state) => state.phase);
  const listener = useRef<THREE.AudioListener | null>(null);
  const music = useRef<THREE.PositionalAudio | null>(null);
  const rain = useRef<THREE.PositionalAudio | null>(null);
  const musicFilter = useRef<BiquadFilterNode | null>(null);
  const rainFilter = useRef<BiquadFilterNode | null>(null);
  const started = useRef(false);

  useEffect(() => {
    if (phase !== "exploring" || started.current) return;
    started.current = true;
    let cancelled = false;

    const audioListener = new THREE.AudioListener();
    camera.add(audioListener);
    listener.current = audioListener;
    audioListener.setMasterVolume(1);
    void audioListener.context.resume().catch(() => {});

    const build = async () => {
      try {
        const [musicBuffer, rainBuffer] = await Promise.all([
          decodeSamples(audioListener.context, buildMusicLoop()),
          decodeSamples(audioListener.context, buildRainLoop()),
        ]);
        if (cancelled) return;

        const musicSource = new THREE.PositionalAudio(audioListener);
        musicSource.setBuffer(musicBuffer);
        musicSource.setLoop(true);
        musicSource.setRefDistance(1.6);
        musicSource.setRolloffFactor(1.15);
        musicSource.setMaxDistance(18);
        musicSource.setVolume(0.5);
        musicSource.position.set(0, 1.2, -1.5);

        const lowpass = audioListener.context.createBiquadFilter();
        lowpass.type = "lowpass";
        lowpass.frequency.value = 11000;
        lowpass.Q.value = 0.3;
        musicSource.setFilter(lowpass);

        scene.add(musicSource);
        musicSource.play();
        music.current = musicSource;
        musicFilter.current = lowpass;

        const rainSource = new THREE.PositionalAudio(audioListener);
        rainSource.setBuffer(rainBuffer);
        rainSource.setLoop(true);
        rainSource.setRefDistance(1.1);
        rainSource.setRolloffFactor(1.8);
        rainSource.setMaxDistance(12);
        rainSource.setVolume(0.24);
        rainSource.position.set(3.6, 2.0, -4.0);

        const rainLowpass = audioListener.context.createBiquadFilter();
        rainLowpass.type = "lowpass";
        rainLowpass.frequency.value = 1600;
        rainLowpass.Q.value = 0.4;
        rainSource.setFilter(rainLowpass);

        scene.add(rainSource);
        rainSource.play();
        rain.current = rainSource;
        rainFilter.current = rainLowpass;
      } catch {
        // Audio is enhancement only — the room stays usable without it.
      }
    };

    void build();

    return () => {
      cancelled = true;
      const stop = (source: THREE.PositionalAudio | null) => {
        if (!source) return;
        source.stop();
        scene.remove(source);
        source.disconnect();
      };
      stop(music.current);
      stop(rain.current);
      music.current = null;
      rain.current = null;
      camera.remove(audioListener);
      listener.current = null;
      started.current = false;
    };
  }, [phase, camera, scene]);

  useFrame(() => {
    const audioListener = listener.current;
    if (!audioListener) return;
    const enabled = useExperienceStore.getState().audioEnabled;
    audioListener.setMasterVolume(enabled ? 0.92 : 0);

    const musicSource = music.current;
    if (musicSource) {
      const distance = musicSource.position.distanceTo(camera.position);
      if (musicFilter.current) {
        musicFilter.current.frequency.value = THREE.MathUtils.clamp(11500 - distance * 950, 1500, 11500);
      }
    }

    const rainSource = rain.current;
    if (rainSource) {
      rainSource.setVolume(0.12 + dimensionState.blend * 0.42);
      if (rainFilter.current) {
        rainFilter.current.frequency.value = 1200 + dimensionState.blend * 2400;
      }
    }
  });

  return null;
}
