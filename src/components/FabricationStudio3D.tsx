import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RectAreaLightUniformsLib } from 'three/addons/lights/RectAreaLightUniformsLib.js';
import {
  ChevronDown,
  ChevronUp,
  Maximize2,
  Minimize2,
  RotateCcw,
} from 'lucide-react';
import {
  buildFabricationModel,
  type BuiltFabricationModel,
  type FabricationModelId,
} from '../three/metalworkModels';
import {
  createContactShadowTexture,
  createWorkshopFloorTexture,
  METAL_FINISH_PRESETS,
  type MetalFinishId,
} from '../three/proceduralTextures';

const MODEL_TABS: { id: FabricationModelId; label: string; defaultFinish: MetalFinishId }[] = [
  { id: 'gate', label: 'Arched Entry Gate', defaultFinish: 'anthracite' },
  { id: 'beam', label: 'Structural I-Beam', defaultFinish: 'millsteel' },
  { id: 'pavilion', label: 'Garden Pavilion', defaultFinish: 'corten' },
];

// Pre-allocated scratch vectors for zero-GC animation updates
const _camGoalPos = new THREE.Vector3();
const _camGoalTarget = new THREE.Vector3();

function detectSoftwareGl(): boolean {
  try {
    const gl = document.createElement('canvas').getContext('webgl2');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

interface FabricationStudio3DProps {
  onEnquireFromStudy: (enquiryType: string) => void;
}

export function FabricationStudio3D({ onEnquireFromStudy }: FabricationStudio3DProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const sectionRef = useRef<HTMLDivElement | null>(null);

  const [activeModel, setActiveModel] = useState<FabricationModelId>('gate');
  const [activeFinish, setActiveFinish] = useState<MetalFinishId>('anthracite');
  const [explodeValue, setExplodeValue] = useState<number>(0);
  const [activeCameraId, setActiveCameraId] = useState<string>('hero');
  const [dockExpanded, setDockExpanded] = useState<boolean>(true);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [webglUnavailable, setWebglUnavailable] = useState<boolean>(false);
  const [cameraPresets, setCameraPresets] = useState<
    { id: string; label: string; position: [number, number, number]; target: [number, number, number] }[]
  >([
    { id: 'hero', label: '3/4 View', position: [3.2, 1.95, 3.65], target: [0, 1.02, 0] },
    { id: 'elevation', label: 'Elevation', position: [0, 1.15, 4.4], target: [0, 1.05, 0] },
    { id: 'joinery', label: 'Lock & Lattice', position: [0.95, 1.12, 1.65], target: [0.05, 1.0, 0] },
    { id: 'plan', label: 'Overhead', position: [0.2, 4.6, 2.2], target: [0, 0.9, 0] },
  ]);
  const [modelMeta, setModelMeta] = useState({
    title: 'Arched Geometric Entry Gates',
    subtitle: 'Double-leaf architectural steel gates with curved top rail, pier lanterns & heavy hinge hardware',
  });

  // Mutable bridge refs so React state never tears down WebGL context
  const apiRef = useRef<{
    setModel: (id: FabricationModelId, finishId: MetalFinishId) => void;
    setFinish: (id: MetalFinishId) => void;
    setExplodeTarget: (v: number) => void;
    moveToCamera: (pos: [number, number, number], target: [number, number, number]) => void;
    resize: () => void;
  } | null>(null);

  // Keyboard shortcut 'H' to toggle collapsible control dock (ignoring form inputs)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return;
      }
      if (e.key === 'h' || e.key === 'H') {
        setDockExpanded((prev) => !prev);
      } else if (e.key === 'Escape' && isFullscreen) {
        setIsFullscreen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isFullscreen]);

  // Lock body scroll when full-viewport inspection mode is open
  useEffect(() => {
    if (isFullscreen) {
      const prev = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
      const id = window.setTimeout(() => apiRef.current?.resize(), 40);
      return () => {
        document.body.style.overflow = prev;
        window.clearTimeout(id);
      };
    }
    const id = window.setTimeout(() => apiRef.current?.resize(), 40);
    return () => window.clearTimeout(id);
  }, [isFullscreen]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareGl();
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglUnavailable(true);
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const bgHex = 0x1b1a17;
    scene.background = new THREE.Color(bgHex);
    scene.fog = new THREE.Fog(bgHex, 9, 22);

    const camera = new THREE.PerspectiveCamera(
      38,
      Math.max(container.clientWidth, 1) / Math.max(container.clientHeight, 1),
      0.1,
      60
    );
    camera.position.set(3.2, 1.95, 3.65);

    // Mandatory studio environment reflections (RoomEnvironment + PMREMGenerator)
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmremGenerator.fromScene(roomEnv, 0.04);
    scene.environment = envTarget.texture;
    roomEnv.dispose();
    pmremGenerator.dispose();

    // Warm/cool studio 3-point lighting rig (<= 3 shadow casters)
    const hemiLight = new THREE.HemisphereLight(0xd9e3ec, 0x3b352c, 0.72);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff1dc, 2.15);
    keyLight.position.set(4.8, 7.2, 4.4);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.width = 1024;
    keyLight.shadow.mapSize.height = 1024;
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 18;
    const d = 3.6;
    keyLight.shadow.camera.left = -d;
    keyLight.shadow.camera.right = d;
    keyLight.shadow.camera.top = d;
    keyLight.shadow.camera.bottom = -d;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xc8dcf0, 0.85);
    rimLight.position.set(-4.5, 4.2, -4.8);
    scene.add(rimLight);

    // Subtle elongated studio softbox highlight on hardware GPUs
    if (!isSoftwareGl) {
      RectAreaLightUniformsLib.init();
      const softbox = new THREE.RectAreaLight(0xf6e6d0, 2.2, 4.5, 1.6);
      softbox.position.set(-3.2, 3.4, 3.8);
      softbox.lookAt(0, 1.0, 0);
      scene.add(softbox);
    }

    // Grounded workshop concrete grid floor (offset below y=0 contact plane to prevent Z-fighting)
    const maxAniso = renderer.capabilities.getMaxAnisotropy();
    const floorTex = createWorkshopFloorTexture(maxAniso);
    const floorGeo = new THREE.PlaneGeometry(34, 34);
    const floorMat = new THREE.MeshStandardMaterial({
      map: floorTex,
      roughness: 0.9,
      metalness: 0.06,
    });
    const floorMesh = new THREE.Mesh(floorGeo, floorMat);
    floorMesh.rotation.x = -Math.PI / 2;
    floorMesh.position.y = -0.022;
    floorMesh.receiveShadow = true;
    scene.add(floorMesh);

    // Soft radial contact shadow directly beneath hero assembly
    const contactTex = createContactShadowTexture();
    const contactGeo = new THREE.PlaneGeometry(5.6, 4.2);
    const contactMat = new THREE.MeshBasicMaterial({
      map: contactTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.56,
    });
    const contactPlane = new THREE.Mesh(contactGeo, contactMat);
    contactPlane.rotation.x = -Math.PI / 2;
    contactPlane.position.y = -0.002;
    scene.add(contactPlane);

    // OrbitControls with damping (disabled on software WebGL per skill guidelines)
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.065;
    controls.enablePan = false;
    controls.minDistance = 1.65;
    controls.maxDistance = 8.5;
    controls.maxPolarAngle = Math.PI / 2 - 0.03;
    controls.minPolarAngle = 0.14;
    controls.target.set(0, 1.02, 0);
    controls.update();

    // Material cache so swapping finishes is instant & cleanly disposed on unmount
    const finishMaterials = new Map<MetalFinishId, THREE.MeshPhysicalMaterial>();
    for (const preset of METAL_FINISH_PRESETS) {
      finishMaterials.set(preset.id, preset.createMaterial(maxAniso));
    }

    let currentModel: BuiltFabricationModel | null = null;
    let currentExplode = 0;
    let targetExplode = 0;
    let cameraAnimating = false;
    let lastTime = performance.now();

    // Coalesced on-demand renderer with software-WebGL fence pacing
    let frameId = 0;
    let renderBusy = false;
    let renderDirty = false;
    let disposed = false;

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) return;
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    function requestRender() {
      if (disposed) return;
      if (renderBusy) {
        renderDirty = true;
        return;
      }
      renderBusy = true;
      frameId = window.requestAnimationFrame(() => {
        if (disposed) return;
        renderDirty = false;

        const now = performance.now();
        const dt = Math.min((now - lastTime) / 1000, 0.05);
        lastTime = now;

        let needsMoreFrames = false;

        // Smooth damped exploded-view separation
        if (currentModel && Math.abs(targetExplode - currentExplode) > 0.001) {
          if (isSoftwareGl || prefersReducedMotion) {
            currentExplode = targetExplode;
          } else {
            currentExplode = THREE.MathUtils.damp(currentExplode, targetExplode, 7.5, dt);
            needsMoreFrames = true;
          }
          for (const part of currentModel.parts) {
            part.object.position.set(
              part.basePosition.x + part.explodeOffset.x * currentExplode,
              part.basePosition.y + part.explodeOffset.y * currentExplode,
              part.basePosition.z + part.explodeOffset.z * currentExplode
            );
          }
        }

        // Smooth damped camera preset transitions (cancelled on user interaction)
        if (cameraAnimating) {
          if (isSoftwareGl || prefersReducedMotion) {
            camera.position.copy(_camGoalPos);
            controls.target.copy(_camGoalTarget);
            cameraAnimating = false;
          } else {
            const alpha = 1 - Math.exp(-6.5 * dt);
            camera.position.lerp(_camGoalPos, alpha);
            controls.target.lerp(_camGoalTarget, alpha);
            if (
              camera.position.distanceToSquared(_camGoalPos) < 0.0004 &&
              controls.target.distanceToSquared(_camGoalTarget) < 0.0004
            ) {
              camera.position.copy(_camGoalPos);
              controls.target.copy(_camGoalTarget);
              cameraAnimating = false;
            } else {
              needsMoreFrames = true;
            }
          }
        }

        const controlsChanged = controls.update();
        if (controlsChanged && !isSoftwareGl) {
          needsMoreFrames = true;
        }

        renderer.render(scene, camera);

        const done = () => {
          renderBusy = false;
          if (renderDirty || needsMoreFrames) {
            requestRender();
          }
        };
        if (isSoftwareGl) afterDraw(done);
        else done();
      });
    }

    // Cancel camera glide when user grabs orbit controls
    const onControlsStart = () => {
      cameraAnimating = false;
    };
    const onControlsChange = () => {
      requestRender();
    };
    controls.addEventListener('start', onControlsStart);
    controls.addEventListener('change', onControlsChange);

    const loadModel = (id: FabricationModelId, finishId: MetalFinishId) => {
      if (currentModel) {
        scene.remove(currentModel.group);
        currentModel.dispose();
        currentModel = null;
      }
      const primaryMat = finishMaterials.get(finishId) || finishMaterials.get('anthracite')!;
      const built = buildFabricationModel(id, primaryMat);
      currentModel = built;
      currentExplode = 0;
      targetExplode = 0;
      scene.add(built.group);

      _camGoalPos.set(...built.cameraDefaults.position);
      _camGoalTarget.set(...built.cameraDefaults.target);
      cameraAnimating = true;

      setModelMeta({ title: built.title, subtitle: built.subtitle });
      setCameraPresets(built.cameraPresets);
      setActiveCameraId('hero');
      setExplodeValue(0);
      requestRender();
    };

    const applyFinish = (finishId: MetalFinishId) => {
      const mat = finishMaterials.get(finishId);
      if (!mat || !currentModel) return;
      for (const mesh of currentModel.primaryMeshes) {
        mesh.material = mat;
      }
      requestRender();
    };

    const handleResize = () => {
      if (!container || disposed) return;
      const w = Math.max(container.clientWidth, 1);
      const h = Math.max(container.clientHeight, 1);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
      requestRender();
    };

    const onContextLost = (e: Event) => {
      e.preventDefault();
      setWebglUnavailable(true);
    };
    const onContextRestored = () => {
      setWebglUnavailable(false);
      requestRender();
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', onContextRestored);

    const resizeObserver = new ResizeObserver(() => handleResize());
    resizeObserver.observe(container);

    // Build initial model
    loadModel('gate', 'anthracite');
    handleResize();

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    apiRef.current = {
      setModel: loadModel,
      setFinish: applyFinish,
      setExplodeTarget: (v: number) => {
        targetExplode = v;
        requestRender();
      },
      moveToCamera: (pos, target) => {
        _camGoalPos.set(pos[0], pos[1], pos[2]);
        _camGoalTarget.set(target[0], target[1], target[2]);
        cameraAnimating = true;
        requestRender();
      },
      resize: handleResize,
    };

    return () => {
      disposed = true;
      window.cancelAnimationFrame(frameId);
      window.clearTimeout(frameId);
      resizeObserver.disconnect();
      controls.removeEventListener('start', onControlsStart);
      controls.removeEventListener('change', onControlsChange);
      controls.dispose();
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', onContextRestored);

      if (currentModel) {
        scene.remove(currentModel.group);
        currentModel.dispose();
      }
      finishMaterials.forEach((mat) => {
        mat.map?.dispose();
        mat.bumpMap?.dispose();
        mat.roughnessMap?.dispose();
        mat.dispose();
      });
      floorGeo.dispose();
      floorMat.dispose();
      floorTex.dispose();
      contactGeo.dispose();
      contactMat.dispose();
      contactTex.dispose();
      envTarget.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
      apiRef.current = null;
    };
  }, []);

  const handleSelectModel = (id: FabricationModelId, defaultFinish: MetalFinishId) => {
    setActiveModel(id);
    setActiveFinish(defaultFinish);
    apiRef.current?.setModel(id, defaultFinish);
  };

  const handleSelectFinish = (id: MetalFinishId) => {
    setActiveFinish(id);
    apiRef.current?.setFinish(id);
  };

  const handleExplodeChange = (value: number) => {
    setExplodeValue(value);
    apiRef.current?.setExplodeTarget(value);
  };

  const handleCameraPreset = (preset: {
    id: string;
    position: [number, number, number];
    target: [number, number, number];
  }) => {
    setActiveCameraId(preset.id);
    apiRef.current?.moveToCamera(preset.position, preset.target);
  };

  const handleResetView = () => {
    const heroPreset = cameraPresets[0];
    setExplodeValue(0);
    apiRef.current?.setExplodeTarget(0);
    if (heroPreset) {
      handleCameraPreset(heroPreset);
    }
  };

  const activeFinishObj =
    METAL_FINISH_PRESETS.find((p) => p.id === activeFinish) || METAL_FINISH_PRESETS[0];

  const enquiryForActiveModel =
    activeModel === 'beam'
      ? 'Subcontract welding and fabrication'
      : 'Architectural and bespoke metalwork';

  return (
    <section
      id="workshop-3d"
      ref={sectionRef}
      aria-labelledby="studio-3d-heading"
      className={
        isFullscreen
          ? 'fixed inset-0 z-50 flex flex-col bg-htds-obsidian text-htds-alabaster'
          : 'relative bg-htds-obsidian text-htds-alabaster border-y border-htds-sand/15'
      }
    >
      {/* Compact editorial intro bar above canvas when inline */}
      {!isFullscreen && (
        <div className="mx-auto flex w-full max-w-7xl flex-col justify-between gap-6 px-6 pt-16 pb-8 lg:flex-row lg:items-end lg:px-10">
          <div className="max-w-2xl">
            <p className="text-xs font-medium tracking-wider text-htds-corten">
              Interactive Fabrication Study
            </p>
            <h2
              id="studio-3d-heading"
              className="mt-2 font-display text-3xl font-semibold tracking-tight text-htds-alabaster sm:text-4xl"
            >
              Inspect Joinery, Assembly &amp; Metal Finishes in 3D.
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-htds-sand/85 sm:text-base">
              Rotate, zoom and separate representative metalwork assemblies inspired by our architectural gates, structural steelwork and garden structures. Test real surface finishes before we discuss your brief.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => onEnquireFromStudy(enquiryForActiveModel)}
              className="whitespace-nowrap shrink-0 rounded-sm bg-htds-corten px-5 py-2.5 text-sm font-medium text-htds-obsidian transition-colors hover:bg-htds-sand"
            >
              Discuss a Custom Build
            </button>
            <button
              type="button"
              onClick={() => setIsFullscreen(true)}
              className="inline-flex items-center gap-2 whitespace-nowrap shrink-0 rounded-sm border border-htds-sand/25 bg-htds-iron px-4 py-2.5 text-sm font-medium text-htds-alabaster transition-colors hover:border-htds-corten hover:text-htds-corten"
            >
              <Maximize2 className="h-4 w-4" aria-hidden="true" />
              Full Viewport
            </button>
          </div>
        </div>
      )}

      {/* Full-bleed 3D WebGL Viewport Container */}
      <div
        className={`relative w-full overflow-hidden select-none ${
          isFullscreen ? 'flex-1 h-screen' : 'h-[76vh] min-h-[540px] max-h-[820px]'
        }`}
      >
        {/* Isolated WebGL canvas mount outside sibling HUD */}
        <div
          ref={mountRef}
          className="h-full w-full cursor-grab active:cursor-grabbing"
          aria-label={`Interactive 3D view of ${modelMeta.title}. Drag to rotate, scroll to zoom.`}
        />

        {/* WebGL fallback if unavailable */}
        {webglUnavailable && (
          <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-htds-obsidian px-6 text-center">
            <p className="font-display text-2xl text-htds-alabaster">{modelMeta.title}</p>
            <p className="mt-2 max-w-md text-sm text-htds-sand/80">
              Interactive 3D rendering is unavailable in this browser context. Explore our completed workshop and architectural photographs in the portfolio below.
            </p>
            <a
              href="#projects"
              className="mt-6 rounded-sm bg-htds-corten px-5 py-2.5 text-sm font-medium text-htds-obsidian"
            >
              Jump to Portfolio
            </a>
          </div>
        )}

        {/* Minimal Top-Left Model Title Overlay (solid/rgba surface — no backdrop-filter over WebGL) */}
        <div className="pointer-events-none absolute top-4 left-4 right-4 z-10 flex items-start justify-between gap-4 sm:top-6 sm:left-6 sm:right-6">
          <div className="pointer-events-auto max-w-md rounded-sm border border-htds-sand/15 bg-[#1B1A17]/90 px-4 py-3">
            <p className="font-display text-lg font-medium tracking-tight text-htds-alabaster sm:text-xl">
              {modelMeta.title}
            </p>
            <p className="mt-0.5 text-xs leading-relaxed text-htds-sand/80">
              {modelMeta.subtitle}
            </p>
            <p className="mt-1.5 font-mono text-[11px] text-htds-corten">
              Finish: {activeFinishObj.label} · Drag to orbit · Scroll to zoom
            </p>
          </div>

          {isFullscreen && (
            <button
              type="button"
              onClick={() => setIsFullscreen(false)}
              className="pointer-events-auto inline-flex items-center gap-2 whitespace-nowrap shrink-0 rounded-sm border border-htds-sand/25 bg-[#1B1A17]/95 px-4 py-2 text-xs font-medium text-htds-alabaster transition-colors hover:border-htds-corten hover:text-htds-corten"
            >
              <Minimize2 className="h-3.5 w-3.5" aria-hidden="true" />
              Exit Fullscreen
            </button>
          )}
        </div>

        {/* Unified Collapsible Bottom Control Dock (Zero Side-Panel Occlusion, No backdrop-filter) */}
        <div className="pointer-events-none absolute inset-x-0 bottom-4 z-10 flex flex-col items-center px-3 sm:bottom-5 sm:px-6">
          {/* Collapse / Expand toggle tab */}
          <button
            type="button"
            onClick={() => setDockExpanded((prev) => !prev)}
            aria-expanded={dockExpanded}
            className="pointer-events-auto inline-flex items-center gap-1.5 rounded-t-sm border border-b-0 border-htds-sand/20 bg-[#1B1A17]/95 px-3.5 py-1.5 text-xs font-medium text-htds-sand transition-colors hover:text-htds-alabaster"
          >
            {dockExpanded ? (
              <>
                <ChevronDown className="h-3.5 w-3.5 text-htds-corten" aria-hidden="true" />
                Hide Controls
              </>
            ) : (
              <>
                <ChevronUp className="h-3.5 w-3.5 text-htds-corten" aria-hidden="true" />
                Show Controls
              </>
            )}
          </button>

          {/* Main Compact Horizontal Control Dock */}
          <div
            className={`pointer-events-auto w-full max-w-[940px] rounded-sm border border-htds-sand/20 bg-[#1B1A17]/95 transition-all duration-200 ${
              dockExpanded
                ? 'translate-y-0 opacity-100 p-3 sm:px-4 sm:py-3.5'
                : 'pointer-events-none max-h-0 translate-y-4 overflow-hidden border-0 p-0 opacity-0'
            }`}
          >
            <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between lg:gap-4">
              {/* 1. Assembly Switcher */}
              <div className="flex flex-wrap items-center gap-1 rounded-sm bg-[#262420] p-1">
                {MODEL_TABS.map((tab) => {
                  const selected = activeModel === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => handleSelectModel(tab.id, tab.defaultFinish)}
                      className={`whitespace-nowrap shrink-0 rounded-sm px-2.5 py-1.5 text-xs font-medium transition-colors ${
                        selected
                          ? 'bg-htds-corten text-htds-obsidian'
                          : 'text-htds-sand/85 hover:text-htds-alabaster'
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>

              {/* 2. Surface Finish Swatches */}
              <div className="flex items-center gap-2">
                <span className="text-[11px] font-medium text-htds-sand/70 whitespace-nowrap">
                  Finish
                </span>
                <div className="flex items-center gap-1.5" role="radiogroup" aria-label="Surface finish">
                  {METAL_FINISH_PRESETS.map((preset) => {
                    const selected = activeFinish === preset.id;
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        role="radio"
                        aria-checked={selected}
                        title={`${preset.label} — ${preset.note}`}
                        onClick={() => handleSelectFinish(preset.id)}
                        className={`h-6 w-6 rounded-sm border transition-transform ${
                          selected
                            ? 'scale-110 border-htds-alabaster ring-1 ring-htds-corten'
                            : 'border-htds-sand/30 hover:scale-105'
                        }`}
                        style={{ backgroundColor: preset.swatch }}
                      >
                        <span className="sr-only">{preset.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 3. Exploded Assembly Slider */}
              <div className="flex items-center gap-2.5 min-w-[165px]">
                <label
                  htmlFor="explode-slider"
                  className="text-[11px] font-medium text-htds-sand/70 whitespace-nowrap"
                >
                  Explode
                </label>
                <input
                  id="explode-slider"
                  type="range"
                  min={0}
                  max={1}
                  step={0.01}
                  value={explodeValue}
                  onChange={(e) => handleExplodeChange(parseFloat(e.target.value))}
                  className="htds-slider w-full"
                />
                <span className="w-8 text-right font-mono text-[11px] tabular-nums text-htds-sand">
                  {Math.round(explodeValue * 100)}%
                </span>
              </div>

              {/* 4. Camera View Presets & Reset */}
              <div className="flex flex-wrap items-center gap-1">
                {cameraPresets.map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => handleCameraPreset(preset)}
                    className={`whitespace-nowrap shrink-0 rounded-sm border px-2 py-1 text-[11px] font-medium transition-colors ${
                      activeCameraId === preset.id
                        ? 'border-htds-corten bg-htds-corten/15 text-htds-corten'
                        : 'border-htds-sand/20 bg-transparent text-htds-sand/80 hover:border-htds-sand/45 hover:text-htds-alabaster'
                    }`}
                  >
                    {preset.label}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={handleResetView}
                  title="Reset camera and assembly"
                  className="inline-flex h-7 w-7 items-center justify-center rounded-sm border border-htds-sand/20 text-htds-sand/80 transition-colors hover:border-htds-corten hover:text-htds-corten"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span className="sr-only">Reset view</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
