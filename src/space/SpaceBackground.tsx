import { useEffect, useRef, useState } from 'react';
import { fragmentSrc, vertexSrc } from './shaders';
import './space.css';

/**
 * Nền vũ trụ cố định (position: fixed) phía sau toàn bộ trang:
 * sao nhiều lớp có parallax theo chuột + lỗ đen render bằng shader WebGL2.
 *
 * - Tự giảm độ phân giải khi máy chậm (đo thời gian khung hình).
 * - prefers-reduced-motion: vẽ một khung tĩnh, không chạy vòng lặp.
 * - Không có WebGL2: rơi về nền gradient CSS.
 */
export default function SpaceBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [fallback, setFallback] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current!;
    const gl = canvas.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'high-performance' });
    if (!gl) {
      setFallback(true);
      return;
    }

    const program = createProgram(gl, vertexSrc, fragmentSrc);
    if (!program) {
      setFallback(true);
      return;
    }

    // một tam giác phủ kín màn hình
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(program, 'aPos');
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    gl.useProgram(program);

    const u = {
      res: gl.getUniformLocation(program, 'uRes'),
      time: gl.getUniformLocation(program, 'uTime'),
      mouse: gl.getUniformLocation(program, 'uMouse'),
      center: gl.getUniformLocation(program, 'uCenter'),
      scroll: gl.getUniformLocation(program, 'uScroll'),
      quality: gl.getUniformLocation(program, 'uQuality'),
      zoom: gl.getUniformLocation(program, 'uZoom'),
    };

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isTouch = window.matchMedia('(pointer: coarse)').matches;

    // độ phân giải render = DPR (tối đa 1.5) * scale; scale tự điều chỉnh
    let scale = isTouch ? 0.6 : 0.85;
    let quality = isTouch ? 0.4 : 1;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      const w = Math.max(1, Math.round(window.innerWidth * dpr * scale));
      const h = Math.max(1, Math.round(window.innerHeight * dpr * scale));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
        gl.viewport(0, 0, w, h);
      }
    };

    // Vị trí lỗ đen: màn hình ngang -> lệch phải để chừa chỗ cho chữ;
    // màn hình dọc -> ở nửa trên.
    const layoutFor = (): [number, number, number] => {
      const aspect = window.innerWidth / window.innerHeight;
      return aspect > 1.1 ? [0.7, 0.52, 1.2] : [0.5, 0.7, 1.3];
    };

    const target = { x: 0, y: 0 };
    const mouse = { x: 0, y: 0 };
    const onPointer = (e: PointerEvent) => {
      target.x = (e.clientX / window.innerWidth) * 2 - 1;
      target.y = -((e.clientY / window.innerHeight) * 2 - 1);
    };
    const onLeave = () => {
      target.x = 0;
      target.y = 0;
    };

    const scrollProgress = () => Math.min(1, Math.max(0, window.scrollY / window.innerHeight));

    const draw = (t: number) => {
      resize();
      const [cx, cy, zoom] = layoutFor();
      gl.uniform2f(u.res, canvas.width, canvas.height);
      gl.uniform1f(u.time, t);
      gl.uniform2f(u.mouse, mouse.x, mouse.y);
      gl.uniform2f(u.center, cx, cy);
      gl.uniform1f(u.scroll, scrollProgress());
      gl.uniform1f(u.quality, quality);
      gl.uniform1f(u.zoom, zoom);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };

    if (reduced) {
      const still = () => draw(12);
      still();
      window.addEventListener('resize', still);
      window.addEventListener('scroll', still, { passive: true });
      return () => {
        window.removeEventListener('resize', still);
        window.removeEventListener('scroll', still);
        gl.deleteProgram(program);
      };
    }

    window.addEventListener('pointermove', onPointer, { passive: true });
    document.addEventListener('pointerleave', onLeave);

    let raf = 0;
    let last = performance.now();
    let avg = 16;
    let settle = 0; // bỏ qua vài giây đầu khi trang còn đang tải
    const start = last;

    const loop = (now: number) => {
      const dt = now - last;
      last = now;
      // làm mượt chuột (lerp độc lập với tốc độ khung hình)
      const k = 1 - Math.pow(0.0025, dt / 1000);
      mouse.x += (target.x - mouse.x) * k;
      mouse.y += (target.y - mouse.y) * k;

      if (!document.hidden) {
        draw((now - start) / 1000);
        avg = avg * 0.95 + dt * 0.05;
        settle += dt;
        if (settle > 2000) {
          if (avg > 24 && scale > 0.4) {
            scale = Math.max(0.4, scale - 0.1);
            quality = Math.max(0.2, quality - 0.2);
            settle = 1000;
          } else if (avg < 13 && scale < 1) {
            scale = Math.min(1, scale + 0.05);
            quality = Math.min(1, quality + 0.1);
            settle = 0;
          }
        }
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('pointermove', onPointer);
      document.removeEventListener('pointerleave', onLeave);
      gl.deleteBuffer(buf);
      gl.deleteProgram(program);
    };
  }, []);

  return (
    <div className={`space-bg${fallback ? ' space-bg--fallback' : ''}`} aria-hidden="true">
      <canvas ref={canvasRef} />
    </div>
  );
}

function createProgram(gl: WebGL2RenderingContext, vs: string, fs: string) {
  const compile = (type: number, src: string) => {
    const s = gl.createShader(type)!;
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
      console.error('[space] shader error:', gl.getShaderInfoLog(s));
      return null;
    }
    return s;
  };
  const v = compile(gl.VERTEX_SHADER, vs);
  const f = compile(gl.FRAGMENT_SHADER, fs);
  if (!v || !f) return null;
  const p = gl.createProgram()!;
  gl.attachShader(p, v);
  gl.attachShader(p, f);
  gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) {
    console.error('[space] link error:', gl.getProgramInfoLog(p));
    return null;
  }
  return p;
}
