"use client";

import { useEffect, useMemo, useRef, type Ref } from "react";
import {
  Bloom,
  ChromaticAberration,
  DepthOfField,
  EffectComposer,
  ToneMapping,
  Vignette,
} from "@react-three/postprocessing";
import {
  BlendFunction,
  ToneMappingMode,
  type BloomEffect,
} from "postprocessing";
import { Vector2 } from "three";
import gsap from "gsap";
import { cameraPresets } from "@/lib/palette";
import { useExperienceStore } from "@/store/useExperienceStore";
import { useMediaQuery } from "@/lib/useMedia";

export default function PostProcessingEffects() {
  const focus = useExperienceStore((state) => state.cameraFocus);
  const dimension = useExperienceStore((state) => state.dimension);
  const preset = cameraPresets[focus];
  const mobile = useMediaQuery("(max-width: 760px)");
  const bloom = useRef<BloomEffect>(null);
  const offset = useMemo(() => new Vector2(0.0005, 0.0008), []);
  const offsetTarget = useRef({ x: 0.0005, y: 0.0008 });

  useEffect(() => {
    if (!bloom.current) return;
    gsap.killTweensOf(bloom.current);
    gsap.to(bloom.current, {
      intensity: dimension === "cyberpunk" ? 2.2 : 0.72,
      duration: 1.6,
      ease: "power2.inOut",
    });
  }, [dimension]);

  useEffect(() => {
    const target = offsetTarget.current;
    gsap.killTweensOf(target);
    gsap.fromTo(
      target,
      { x: 0.0028, y: 0.0036 },
      {
        x: 0.0005,
        y: 0.0008,
        duration: 1.7,
        ease: "power2.out",
        onUpdate: () => {
          offset.set(target.x, target.y);
        },
      },
    );
  }, [dimension, offset]);

  return (
    <EffectComposer multisampling={mobile ? 0 : 2} enableNormalPass={false}>
      {mobile ? (
        <Bloom
          ref={bloom as unknown as Ref<typeof BloomEffect>}
          intensity={dimension === "cyberpunk" ? 2.2 : 0.72}
          luminanceThreshold={1.1}
          luminanceSmoothing={0.25}
          mipmapBlur
        />
      ) : (
        <>
          <DepthOfField
            worldFocusDistance={preset.focusDistance}
            worldFocusRange={2.4}
            bokehScale={preset.bokehScale}
            resolutionScale={0.5}
          />
          <Bloom
            ref={bloom as unknown as Ref<typeof BloomEffect>}
            intensity={dimension === "cyberpunk" ? 2.2 : 0.72}
            luminanceThreshold={1.1}
            luminanceSmoothing={0.25}
            mipmapBlur
          />
        </>
      )}
      <ChromaticAberration
        blendFunction={BlendFunction.NORMAL}
        offset={offset}
        radialModulation
        modulationOffset={0.28}
      />
      <Vignette eskil={false} offset={0.2} darkness={dimension === "cyberpunk" ? 0.86 : 0.66} />
      <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
    </EffectComposer>
  );
}
