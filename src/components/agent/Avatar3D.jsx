// components/Avatar3D.jsx
// Head/shoulders close-up with ARKit blendshape + Oculus viseme lip sync
import { useRef, useEffect } from 'react';
import { useGLTF } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import { Box3, Vector3, MathUtils } from 'three';

const AVATAR_URL = '/assets/avatar/agent.glb';

// Map ARKit-ish bone-name keywords to a normalized name
const BONE_MATCHERS = {
  head:     (n) => n.includes('head') && !n.includes('headtop'),
  neck:     (n) => n.includes('neck'),
  spine1:   (n) => n.includes('spine1') || n.includes('spine_01') || n.includes('chest'),
  spine:    (n) => (n === 'spine' || n.endsWith('spine')) && !n.includes('1'),
  hips:     (n) => n.includes('hips') || n === 'pelvis',
  jaw:      (n) => n.includes('jaw'),
  leftArm:  (n) => (n.includes('leftarm') || n.includes('left_arm') ||
                    (n.includes('upperarm') && (n.endsWith('l') || n.endsWith('_l')))),
  rightArm: (n) => (n.includes('rightarm') || n.includes('right_arm') ||
                    (n.includes('upperarm') && (n.endsWith('r') || n.endsWith('_r')))),
};

// Visemes (Oculus / Reallusion convention) we can drive
const VISEMES = ['viseme_aa', 'viseme_E', 'viseme_I', 'viseme_O', 'viseme_U',
                 'viseme_PP', 'viseme_FF', 'viseme_TH', 'viseme_DD',
                 'viseme_kk', 'viseme_CH', 'viseme_SS', 'viseme_nn',
                 'viseme_RR', 'viseme_sil'];

// Map characters to dominant viseme (super-simple letter-to-mouth-shape)
function charToViseme(c) {
  c = c.toLowerCase();
  if ('aeiou'.includes(c) === false) {
    if ('pbm'.includes(c)) return 'viseme_PP';
    if ('fv'.includes(c)) return 'viseme_FF';
    if (c === 't' || c === 'd' || c === 'n') return 'viseme_DD';
    if (c === 'k' || c === 'g') return 'viseme_kk';
    if (c === 'l' || c === 'r') return 'viseme_RR';
    if (c === 's' || c === 'z') return 'viseme_SS';
    if (c === 'h') return 'viseme_kk';
    if (c === 'w') return 'viseme_O';
    if (c === 'y') return 'viseme_I';
    return 'viseme_sil';
  }
  if (c === 'a') return 'viseme_aa';
  if (c === 'e') return 'viseme_E';
  if (c === 'i') return 'viseme_I';
  if (c === 'o') return 'viseme_O';
  if (c === 'u') return 'viseme_U';
  return 'viseme_sil';
}

export default function Avatar3D({ speaking, audioLevel, currentText }) {
  const { scene } = useGLTF(AVATAR_URL);
  const groupRef = useRef();
  const bonesRef = useRef({});
  const restRef = useRef({});
  const morphsRef = useRef({});
  const blinkRef = useRef({ next: 2 + Math.random() * 3, t: 0, active: false });
  const gazeRef = useRef({ tx: 0, ty: 0, cx: 0, cy: 0, next: 0 });
  const visemeRef = useRef({ current: 'viseme_sil', target: 'viseme_sil', t: 0 });
  const wordTimerRef = useRef({ word: '', t: 0 });

  // ── Discover bones & morph targets after the GLB loads ──
  useEffect(() => {
    if (!scene) return;
    const bones = {};
    const morphs = {};
    scene.traverse((obj) => {
      if (obj.isBone) {
        const name = (obj.name || '').toLowerCase();
        for (const [key, test] of Object.entries(BONE_MATCHERS)) {
          if (!bones[key] && test(name)) {
            bones[key] = obj;
            break;
          }
        }
      }
      if (obj.isMesh && obj.morphTargetDictionary) {
        for (const k of Object.keys(obj.morphTargetDictionary)) {
          if (!morphs[k]) {
            morphs[k] = { mesh: obj, idx: obj.morphTargetDictionary[k] };
          }
        }
      }
    });
    bonesRef.current = bones;
    morphsRef.current = morphs;
    // Snapshot rest pose AFTER the rig has settled
    setTimeout(() => {
      const rest = {};
      for (const [k, b] of Object.entries(bones)) {
        rest[k] = { x: b.rotation.x, y: b.rotation.y, z: b.rotation.z };
      }
      restRef.current = rest;
    }, 50);
    console.log('[Avatar3D] bones:', Object.keys(bones));
    console.log('[Avatar3D] morphs available:', Object.keys(morphs).length);
  }, [scene]);

  useEffect(() => {
    if (!scene || !groupRef.current) return;

    groupRef.current.position.set(0, 0, 0);
    groupRef.current.scale.set(1, 1, 1);

    const box = new Box3().setFromObject(scene);
    const size = new Vector3();
    box.getSize(size);

    // Slightly wider framing:
    // show head + neck + tiny shoulder area.
    const visibleRegion = 0.62;

    // Use upper body proportion instead of ultra-tight head crop
    const scaleFactor = visibleRegion / (size.y * 0.22);

    groupRef.current.scale.setScalar(scaleFactor);

    const topOfHead = box.max.y * scaleFactor;

    // Lower avatar slightly so tiny shoulder area remains visible
    groupRef.current.position.y = 0.22 - topOfHead;

    const center = new Vector3();
    box.getCenter(center);

    groupRef.current.position.x = -center.x * scaleFactor;
    groupRef.current.position.z = -center.z * scaleFactor;

    console.log('[Avatar3D] natural portrait scale:', scaleFactor);
  }, [scene]);

  // Visemes driven by word boundaries

  // ── Frame loop ──
  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    const bones = bonesRef.current;
    const rest = restRef.current;
    const morphs = morphsRef.current;
    if (!Object.keys(rest).length) return; // wait for rest pose snapshot

    const setBone = (key, ox = 0, oy = 0, oz = 0) => {
      const b = bones[key]; const r = rest[key];
      if (!b || !r) return;
      b.rotation.x = r.x + ox;
      b.rotation.y = r.y + oy;
      b.rotation.z = r.z + oz;
    };
    const setMorph = (name, value, speed = 0.35) => {
      const m = morphs[name];
      if (!m) return;
      const cur = m.mesh.morphTargetInfluences[m.idx] || 0;
      m.mesh.morphTargetInfluences[m.idx] = MathUtils.lerp(cur, value, speed);
    };

    // ── HIDE arms entirely so they never enter frame ──
    const hideBone = (key) => {
      const b = bonesRef.current[key];
      if (b && b.scale.x !== 0) b.scale.set(0, 0, 0);
    };

    hideBone('leftArm');
    hideBone('rightArm');

    // ── Idle breathing (chest expands subtly) ──
    setBone('spine1', Math.sin(t * 0.9) * 0.02, 0, 0);
    setBone('hips',   0, Math.sin(t * 0.5) * 0.01, 0);

    // ── Idle gaze (look around occasionally) ──
    if (t > gazeRef.current.next) {
      gazeRef.current.tx = (Math.random() - 0.5) * 0.25;
      gazeRef.current.ty = (Math.random() - 0.5) * 0.15;
      gazeRef.current.next = t + 2.5 + Math.random() * 2.5;
    }
    gazeRef.current.cx = MathUtils.lerp(gazeRef.current.cx, gazeRef.current.tx, 0.02);
    gazeRef.current.cy = MathUtils.lerp(gazeRef.current.cy, gazeRef.current.ty, 0.02);
    const headBob = Math.sin(t * 1.2) * 0.012;
    setBone('head', gazeRef.current.cy + headBob, gazeRef.current.cx, 0);
    setBone('neck', gazeRef.current.cy * 0.4,   gazeRef.current.cx * 0.4, 0);

    // ── Eye look (in/out) tied to gaze direction ──
    setMorph('eyeLookInLeft',   Math.max(0,  gazeRef.current.cx * 2.5));
    setMorph('eyeLookOutLeft',  Math.max(0, -gazeRef.current.cx * 2.5));
    setMorph('eyeLookInRight',  Math.max(0, -gazeRef.current.cx * 2.5));
    setMorph('eyeLookOutRight', Math.max(0,  gazeRef.current.cx * 2.5));
    setMorph('eyeLookUpLeft',   Math.max(0, -gazeRef.current.cy * 2.5));
    setMorph('eyeLookUpRight',  Math.max(0, -gazeRef.current.cy * 2.5));
    setMorph('eyeLookDownLeft', Math.max(0,  gazeRef.current.cy * 2.5));
    setMorph('eyeLookDownRight',Math.max(0,  gazeRef.current.cy * 2.5));

    // ── Blink ──
    blinkRef.current.next -= delta;
    if (blinkRef.current.next <= 0 && !blinkRef.current.active) {
      blinkRef.current.active = true;
      blinkRef.current.t = 0;
    }
    if (blinkRef.current.active) {
      blinkRef.current.t += delta * 8; // ~125ms blink
      const v = blinkRef.current.t < 1 ? Math.sin(blinkRef.current.t * Math.PI) : 0;
      setMorph('eyeBlinkLeft', v);
      setMorph('eyeBlinkRight', v);
      setMorph('BlinkLeft', v);
      setMorph('BlinkRight', v);
      if (blinkRef.current.t >= 1) {
        blinkRef.current.active = false;
        blinkRef.current.next = 2 + Math.random() * 4;
      }
    }

    // ── Mouth & expressions driven by boundary-synced currentText ──
    if (speaking) {
      // Detect new word
      if (currentText !== wordTimerRef.current.word) {
        wordTimerRef.current.word = currentText;
        wordTimerRef.current.t = 0;
      }
      wordTimerRef.current.t += delta;

      // Pick the dominant character of this word right now
      const word = wordTimerRef.current.word || '';
      if (word.length > 0) {
        const lettersPerSec = 8;
        const idx = Math.min(
          Math.floor(wordTimerRef.current.t * lettersPerSec),
          word.length - 1
        );
        visemeRef.current.target = charToViseme(word[idx]);
      } else {
        visemeRef.current.target = 'viseme_aa';
      }

      // Also scale viseme intensity by amplitude so the mouth shape only
      // fully forms when actually voicing:
      for (const v of VISEMES) {
        const target = (v === visemeRef.current.target) ? (0.5 + audioLevel * 0.4) : 0;
        setMorph(v, target, 0.85);
      }

      // Restrict the jaw opening so it doesn't look unhinged
      const jaw = audioLevel * 0.5;
      if (bones.jaw && rest.jaw) {
        const targetJaw = rest.jaw.x + jaw * 0.15;
        bones.jaw.rotation.x = MathUtils.lerp(
          bones.jaw.rotation.x,
          targetJaw,
          0.85 // super snappy
        );
      }
      setMorph('jawOpen', jaw * 0.8, 0.85);
      setMorph('mouthOpen', jaw * 0.4, 0.85);

      // Expressions (same as before)
      setMorph('mouthSmile', 0.15);
      setMorph('mouthSmileLeft', 0.18);
      setMorph('mouthSmileRight', 0.18);
      setMorph('browInnerUp', 0.12);
      setMorph('browOuterUpLeft', 0.08);
      setMorph('browOuterUpRight', 0.08);

      const nod = Math.sin(t * 3.5) * 0.04 * audioLevel;
      setBone('head', gazeRef.current.cy + headBob + nod, gazeRef.current.cx, 0);
    } else {
      // Hard reset all speaking-related morphs every frame when not speaking
      wordTimerRef.current.word = '';
      visemeRef.current.target = 'viseme_sil';
      for (const v of VISEMES) {
        const m = morphs[v];
        if (m) m.mesh.morphTargetInfluences[m.idx] = 0;
      }
      if (bones.jaw && rest.jaw) {
        bones.jaw.rotation.x = rest.jaw.x;
      }
      // Force-zero the open morphs (no lerp — instant close)
      const forceZero = (name) => {
        const m = morphs[name];
        if (m) m.mesh.morphTargetInfluences[m.idx] = 0;
      };
      forceZero('jawOpen');
      forceZero('mouthOpen');
      // Resting tiny smile
      setMorph('mouthSmile', 0.06);
      setMorph('mouthSmileLeft', 0.08);
      setMorph('mouthSmileRight', 0.08);
      setMorph('browInnerUp', 0);
      setMorph('browOuterUpLeft', 0);
      setMorph('browOuterUpRight', 0);
    }
  });

  return (
    <group ref={groupRef}>
      <primitive object={scene} />
    </group>
  );
}

useGLTF.preload(AVATAR_URL);
