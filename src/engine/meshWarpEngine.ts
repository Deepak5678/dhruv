import { LANDMARKS } from '../data/beautyCatalog';
import { BeautySettings } from '../types/beauty';
import { NormalizedPoint } from './faceAiEngine';

interface WarpForce {
  x: number; // normalized [0..1]
  y: number; // normalized [0..1]
  dx: number; // normalized displacement
  dy: number; // normalized displacement
  radius: number; // normalized radius
}

const GRID_X = 44;
const GRID_Y = 56;

class MeshWarpEngine {
  private glCanvas: HTMLCanvasElement;
  private gl: WebGLRenderingContext | null = null;
  private program: WebGLProgram | null = null;
  private texture: WebGLTexture | null = null;
  private posBuffer: WebGLBuffer | null = null;
  private uvBuffer: WebGLBuffer | null = null;
  private idxBuffer: WebGLBuffer | null = null;

  private positions: Float32Array;
  private uvs: Float32Array;
  private indexCount = 0;

  constructor() {
    this.glCanvas = document.createElement('canvas');
    const vertexCount = (GRID_X + 1) * (GRID_Y + 1);
    this.positions = new Float32Array(vertexCount * 2);
    this.uvs = new Float32Array(vertexCount * 2);
    this.initWebGL();
  }

  private initWebGL(): void {
    const gl = this.glCanvas.getContext('webgl', {
      preserveDrawingBuffer: true,
      premultipliedAlpha: false,
      antialias: true,
    });
    if (!gl) return;
    this.gl = gl;

    const vsSrc = `
      attribute vec2 a_position;
      attribute vec2 a_texCoord;
      varying vec2 v_texCoord;
      void main() {
        gl_Position = vec4(a_position, 0.0, 1.0);
        v_texCoord = a_texCoord;
      }
    `;

    const fsSrc = `
      precision mediump float;
      uniform sampler2D u_image;
      varying vec2 v_texCoord;
      void main() {
        gl_FragColor = texture2D(u_image, clamp(v_texCoord, 0.0, 1.0));
      }
    `;

    const vs = this.compileShader(gl, gl.VERTEX_SHADER, vsSrc);
    const fs = this.compileShader(gl, gl.FRAGMENT_SHADER, fsSrc);
    if (!vs || !fs) return;

    const prog = gl.createProgram();
    if (!prog) return;
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;

    this.program = prog;
    gl.useProgram(prog);

    // Build static UVs & triangle indices
    let ptr = 0;
    for (let y = 0; y <= GRID_Y; y++) {
      for (let x = 0; x <= GRID_X; x++) {
        const u = x / GRID_X;
        const v = y / GRID_Y;
        this.uvs[ptr] = u;
        this.uvs[ptr + 1] = v;
        ptr += 2;
      }
    }

    const indices: number[] = [];
    for (let y = 0; y < GRID_Y; y++) {
      for (let x = 0; x < GRID_X; x++) {
        const i0 = y * (GRID_X + 1) + x;
        const i1 = i0 + 1;
        const i2 = i0 + (GRID_X + 1);
        const i3 = i2 + 1;
        indices.push(i0, i2, i1, i1, i2, i3);
      }
    }
    this.indexCount = indices.length;

    this.posBuffer = gl.createBuffer();
    this.uvBuffer = gl.createBuffer();
    this.idxBuffer = gl.createBuffer();

    gl.bindBuffer(gl.ARRAY_BUFFER, this.uvBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, this.uvs, gl.STATIC_DRAW);
    const texLoc = gl.getAttribLocation(prog, 'a_texCoord');
    gl.enableVertexAttribArray(texLoc);
    gl.vertexAttribPointer(texLoc, 2, gl.FLOAT, false, 0, 0);

    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, this.idxBuffer);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(indices), gl.STATIC_DRAW);

    this.texture = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, this.texture);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  }

  private compileShader(
    gl: WebGLRenderingContext,
    type: number,
    src: string
  ): WebGLShader | null {
    const shader = gl.createShader(type);
    if (!shader) return null;
    gl.shaderSource(shader, src);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) return null;
    return shader;
  }

  public computeForces(
    landmarks: NormalizedPoint[] | null,
    settings: BeautySettings
  ): WarpForce[] {
    if (!landmarks || landmarks.length < 468) return [];

    const forces: WarpForce[] = [];
    const noseTip = landmarks[LANDMARKS.NOSE_TIP];
    const forehead = landmarks[LANDMARKS.FOREHEAD_TOP];
    const chin = landmarks[LANDMARKS.CHIN_TIP];
    const leftCheek = landmarks[234];
    const rightCheek = landmarks[454];
    const faceWidth = Math.hypot(rightCheek.x - leftCheek.x, rightCheek.y - leftCheek.y);
    const faceHeight = Math.hypot(chin.x - forehead.x, chin.y - forehead.y);
    const centerX = (leftCheek.x + rightCheek.x) * 0.5;
    const centerY = (forehead.y + chin.y) * 0.5;

    const fs = settings.faceShape;
    const ls = settings.lipSize;

    // 1. Face Slimming (jaw + lower cheek inward pull)
    if (fs.faceSlimming.enabled && fs.faceSlimming.value > 0) {
      const amt = (fs.faceSlimming.value / 100) * 0.042 * (faceWidth / 0.35);
      for (const idx of [172, 136, 150, 58, 132]) {
        const pt = landmarks[idx];
        forces.push({
          x: pt.x,
          y: pt.y,
          dx: (centerX - pt.x) * amt * 2.2,
          dy: -amt * 0.15,
          radius: faceWidth * 0.38,
        });
      }
      for (const idx of [397, 365, 379, 288, 361]) {
        const pt = landmarks[idx];
        forces.push({
          x: pt.x,
          y: pt.y,
          dx: (centerX - pt.x) * amt * 2.2,
          dy: -amt * 0.15,
          radius: faceWidth * 0.38,
        });
      }
    }

    // 2. Jawline Enhancement (sculpts angular jaw taper)
    if (fs.jawline.enabled && fs.jawline.value > 0) {
      const amt = (fs.jawline.value / 100) * 0.036;
      for (const idx of [149, 176, 148, 378, 400, 377]) {
        const pt = landmarks[idx];
        forces.push({
          x: pt.x,
          y: pt.y,
          dx: (centerX - pt.x) * amt * 1.9,
          dy: (chin.y - pt.y) * amt * 0.7 - amt * 0.25,
          radius: faceWidth * 0.28,
        });
      }
    }

    // 3. Cheekbone Enhancement
    if (fs.cheekbone.enabled && fs.cheekbone.value > 0) {
      const amt = (fs.cheekbone.value / 100) * 0.018;
      const lCb = landmarks[LANDMARKS.LEFT_CHEEKBONE];
      const rCb = landmarks[LANDMARKS.RIGHT_CHEEKBONE];
      forces.push({
        x: lCb.x,
        y: lCb.y,
        dx: -amt * 0.9,
        dy: -amt * 0.8,
        radius: faceWidth * 0.26,
      });
      forces.push({
        x: rCb.x,
        y: rCb.y,
        dx: amt * 0.9,
        dy: -amt * 0.8,
        radius: faceWidth * 0.26,
      });
    }

    // 4. Chin Adjustment (50 = neutral)
    if (fs.chin.enabled && fs.chin.value !== 50) {
      const delta = ((fs.chin.value - 50) / 50) * 0.028 * (faceHeight / 0.45);
      forces.push({
        x: chin.x,
        y: chin.y,
        dx: 0,
        dy: delta,
        radius: faceWidth * 0.34,
      });
    }

    // 5. Nose Width (50 = neutral; <50 slims, >50 widens)
    if (fs.noseWidth.enabled && fs.noseWidth.value !== 50) {
      const delta = ((50 - fs.noseWidth.value) / 50) * 0.018 * (faceWidth / 0.35);
      const lWing = landmarks[LANDMARKS.LEFT_NOSE_WING];
      const rWing = landmarks[LANDMARKS.RIGHT_NOSE_WING];
      forces.push({
        x: lWing.x,
        y: lWing.y,
        dx: (noseTip.x - lWing.x) * (delta / 0.04),
        dy: 0,
        radius: faceWidth * 0.16,
      });
      forces.push({
        x: rWing.x,
        y: rWing.y,
        dx: (noseTip.x - rWing.x) * (delta / 0.04),
        dy: 0,
        radius: faceWidth * 0.16,
      });
    }

    // 6. Nose Tip (50 = neutral)
    if (fs.noseTip.enabled && fs.noseTip.value !== 50) {
      const delta = ((50 - fs.noseTip.value) / 50) * 0.014;
      forces.push({
        x: noseTip.x,
        y: noseTip.y,
        dx: 0,
        dy: delta,
        radius: faceWidth * 0.15,
      });
    }

    // 7. Forehead Adjustment (50 = neutral)
    if (fs.forehead.enabled && fs.forehead.value !== 50) {
      const delta = ((50 - fs.forehead.value) / 50) * 0.025;
      forces.push({
        x: forehead.x,
        y: forehead.y,
        dx: 0,
        dy: delta,
        radius: faceWidth * 0.45,
      });
    }

    // 8. Face Symmetry
    if (fs.symmetry.enabled && fs.symmetry.value > 0) {
      const strength = (fs.symmetry.value / 100) * 0.35;
      const pairs: [number, number][] = [
        [234, 454],
        [172, 397],
        [136, 365],
        [61, 291],
      ];
      for (const [lIdx, rIdx] of pairs) {
        const l = landmarks[lIdx];
        const r = landmarks[rIdx];
        const avgDistX = ((centerX - l.x) + (r.x - centerX)) * 0.5;
        const avgY = (l.y + r.y) * 0.5;
        forces.push({
          x: l.x,
          y: l.y,
          dx: (centerX - avgDistX - l.x) * strength,
          dy: (avgY - l.y) * strength,
          radius: faceWidth * 0.25,
        });
        forces.push({
          x: r.x,
          y: r.y,
          dx: (centerX + avgDistX - r.x) * strength,
          dy: (avgY - r.y) * strength,
          radius: faceWidth * 0.25,
        });
      }
    }

    // 9. Smile Enhancement (lifts mouth corners upward & slightly outward)
    if (fs.smileEnhancement.enabled && fs.smileEnhancement.value > 0) {
      const amt = (fs.smileEnhancement.value / 100) * 0.015;
      const lMouth = landmarks[LANDMARKS.LEFT_MOUTH_CORNER];
      const rMouth = landmarks[LANDMARKS.RIGHT_MOUTH_CORNER];
      forces.push({
        x: lMouth.x,
        y: lMouth.y,
        dx: -amt * 0.5,
        dy: -amt * 1.1,
        radius: faceWidth * 0.17,
      });
      forces.push({
        x: rMouth.x,
        y: rMouth.y,
        dx: amt * 0.5,
        dy: -amt * 1.1,
        radius: faceWidth * 0.17,
      });
    }

    // 10. Eye Shape / Enlarge
    if (settings.eyeshadow.eyeShape.enabled && settings.eyeshadow.eyeShape.value > 0 && landmarks.length > 475) {
      const amt = (settings.eyeshadow.eyeShape.value / 100) * 0.012;
      const lEye = landmarks[LANDMARKS.LEFT_IRIS_CENTER];
      const rEye = landmarks[LANDMARKS.RIGHT_IRIS_CENTER];
      // Expand vertical lid opening subtly
      forces.push(
        { x: lEye.x, y: lEye.y - faceWidth * 0.04, dx: 0, dy: -amt, radius: faceWidth * 0.15 },
        { x: lEye.x, y: lEye.y + faceWidth * 0.04, dx: 0, dy: amt * 0.65, radius: faceWidth * 0.15 },
        { x: rEye.x, y: rEye.y - faceWidth * 0.04, dx: 0, dy: -amt, radius: faceWidth * 0.15 },
        { x: rEye.x, y: rEye.y + faceWidth * 0.04, dx: 0, dy: amt * 0.65, radius: faceWidth * 0.15 }
      );
    }

    // 11. Lip Size, Upper Lip, Lower Lip, Fullness, Lip Shape
    const upperCenter = landmarks[0];
    const lowerCenter = landmarks[17];
    const mouthCenter = {
      x: (landmarks[13].x + landmarks[14].x) * 0.5,
      y: (landmarks[13].y + landmarks[14].y) * 0.5,
    };

    if (ls.overallSize.enabled && ls.overallSize.value !== 50) {
      const scale = ((ls.overallSize.value - 50) / 50) * 0.016;
      forces.push(
        { x: upperCenter.x, y: upperCenter.y, dx: 0, dy: -scale * 0.85, radius: faceWidth * 0.2 },
        { x: lowerCenter.x, y: lowerCenter.y, dx: 0, dy: scale * 0.95, radius: faceWidth * 0.2 },
        { x: landmarks[61].x, y: landmarks[61].y, dx: -scale * 0.7, dy: 0, radius: faceWidth * 0.16 },
        { x: landmarks[291].x, y: landmarks[291].y, dx: scale * 0.7, dy: 0, radius: faceWidth * 0.16 }
      );
    }

    if (ls.upperLip.enabled && ls.upperLip.value !== 50) {
      const delta = ((ls.upperLip.value - 50) / 50) * 0.014;
      forces.push({
        x: upperCenter.x,
        y: upperCenter.y,
        dx: 0,
        dy: -delta,
        radius: faceWidth * 0.18,
      });
    }

    if (ls.lowerLip.enabled && ls.lowerLip.value !== 50) {
      const delta = ((ls.lowerLip.value - 50) / 50) * 0.016;
      forces.push({
        x: lowerCenter.x,
        y: lowerCenter.y,
        dx: 0,
        dy: delta,
        radius: faceWidth * 0.18,
      });
    }

    if (ls.fullness.enabled && ls.fullness.value > 0) {
      const amt = (ls.fullness.value / 100) * 0.012;
      forces.push(
        { x: landmarks[37].x, y: landmarks[37].y, dx: -amt * 0.3, dy: -amt * 0.85, radius: faceWidth * 0.15 },
        { x: landmarks[267].x, y: landmarks[267].y, dx: amt * 0.3, dy: -amt * 0.85, radius: faceWidth * 0.15 },
        { x: landmarks[84].x, y: landmarks[84].y, dx: -amt * 0.3, dy: amt * 0.9, radius: faceWidth * 0.15 },
        { x: landmarks[314].x, y: landmarks[314].y, dx: amt * 0.3, dy: amt * 0.9, radius: faceWidth * 0.15 }
      );
    }

    if (ls.shape.enabled && ls.shape.value !== 50) {
      const cupid = ((ls.shape.value - 50) / 50) * 0.01;
      forces.push(
        { x: landmarks[37].x, y: landmarks[37].y, dx: 0, dy: -cupid, radius: faceWidth * 0.11 },
        { x: landmarks[267].x, y: landmarks[267].y, dx: 0, dy: -cupid, radius: faceWidth * 0.11 },
        { x: mouthCenter.x, y: upperCenter.y, dx: 0, dy: cupid * 0.45, radius: faceWidth * 0.08 }
      );
    }

    // Clamp forces slightly relative to centerY so we don't accidentally read unused vars
    void centerY;

    return forces;
  }

  public displacePoint(
    nx: number,
    ny: number,
    forces: WarpForce[]
  ): { x: number; y: number } {
    let x = nx;
    let y = ny;
    for (let i = 0; i < forces.length; i++) {
      const f = forces[i];
      const vx = nx - f.x;
      const vy = ny - f.y;
      const distSq = vx * vx + vy * vy;
      const rSq = f.radius * f.radius;
      if (distSq < rSq) {
        const w = 1 - distSq / rSq;
        const smoothW = w * w;
        x += f.dx * smoothW;
        y += f.dy * smoothW;
      }
    }
    return { x, y };
  }

  public warpLandmarks(
    landmarks: NormalizedPoint[] | null,
    forces: WarpForce[]
  ): NormalizedPoint[] | null {
    if (!landmarks || forces.length === 0) return landmarks;
    return landmarks.map((pt) => {
      const d = this.displacePoint(pt.x, pt.y, forces);
      return { x: d.x, y: d.y, z: pt.z };
    });
  }

  public renderWarped(
    source: HTMLCanvasElement | HTMLImageElement | HTMLVideoElement,
    width: number,
    height: number,
    forces: WarpForce[]
  ): HTMLCanvasElement | null {
    if (!this.gl || !this.program || forces.length === 0) {
      return null;
    }

    const gl = this.gl;
    if (this.glCanvas.width !== width || this.glCanvas.height !== height) {
      this.glCanvas.width = width;
      this.glCanvas.height = height;
    }

    // Update vertex positions in clip-space [-1..1] (with Y flipped for WebGL)
    let ptr = 0;
    for (let gy = 0; gy <= GRID_Y; gy++) {
      const ny = gy / GRID_Y;
      for (let gx = 0; gx <= GRID_X; gx++) {
        const nx = gx / GRID_X;
        const d = this.displacePoint(nx, ny, forces);
        this.positions[ptr] = d.x * 2 - 1;
        this.positions[ptr + 1] = -(d.y * 2 - 1);
        ptr += 2;
      }
    }

    gl.viewport(0, 0, width, height);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);

    gl.bindTexture(gl.TEXTURE_2D, this.texture);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);

    gl.bindBuffer(gl.ARRAY_BUFFER, this.posBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, this.positions, gl.DYNAMIC_DRAW);
    const posLoc = gl.getAttribLocation(this.program, 'a_position');
    gl.enableVertexAttribArray(posLoc);
    gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

    gl.drawElements(gl.TRIANGLES, this.indexCount, gl.UNSIGNED_SHORT, 0);
    return this.glCanvas;
  }
}

export const meshWarpEngine = new MeshWarpEngine();
