// Shader toàn màn hình: nền sao nhiều lớp + tinh vân + lỗ đen có đĩa bồi tụ.
// Tia sáng được bẻ cong bằng phép xấp xỉ quỹ đạo photon quanh lỗ đen
// Schwarzschild (đơn vị: bán kính chân trời = 1), nên đĩa phía sau
// lỗ đen hiện thành vòng sáng uốn qua đỉnh và đáy.

export const vertexSrc = /* glsl */ `#version 300 es
in vec2 aPos;
void main() { gl_Position = vec4(aPos, 0.0, 1.0); }
`;

export const fragmentSrc = /* glsl */ `#version 300 es
precision highp float;

uniform vec2  uRes;     // kích thước canvas (px)
uniform float uTime;    // giây
uniform vec2  uMouse;   // -1..1, đã làm mượt
uniform vec2  uCenter;  // tâm lỗ đen theo tỉ lệ màn hình (0..1)
uniform float uScroll;  // 0 ở đầu trang -> 1 khi đã cuộn qua Hero
uniform float uQuality; // 1 = đầy đủ, nhỏ hơn = ít bước tích phân hơn
uniform float uZoom;    // >1 = lỗ đen nhỏ lại (dùng cho màn hình dọc)

out vec4 fragColor;

#define PI 3.14159265

// ---------- noise ----------
float hash12(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}
vec2 hash22(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * vec3(0.1031, 0.1030, 0.0973));
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.xx + p3.yz) * p3.zy);
}
float vnoise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash12(i), hash12(i + vec2(1, 0)), u.x),
             mix(hash12(i + vec2(0, 1)), hash12(i + vec2(1, 1)), u.x), u.y);
}
float fbm(vec2 p) {
  float s = 0.0, a = 0.5;
  for (int i = 0; i < 5; i++) { s += a * vnoise(p); p = p * 2.03 + 17.1; a *= 0.5; }
  return s;
}

// ---------- nền sao ----------
// Một lớp sao trên lưới 2D; depth càng lớn thì lớp càng "gần" và
// dịch nhiều hơn theo chuột (parallax).
vec3 starLayer(vec2 uv, float scale, float density, float depth, float seed) {
  uv += uMouse * depth * 0.035;
  uv.x += uTime * 0.0015 * depth;           // trôi rất chậm
  vec2 g = uv * scale;
  vec2 id = floor(g);
  vec2 f = fract(g) - 0.5;
  float h = hash12(id + seed);
  if (h > density) return vec3(0.0);
  vec2 off = (hash22(id + seed * 1.7) - 0.5) * 0.7;
  float d = length(f - off);
  float size = mix(0.015, 0.06, pow(hash12(id + seed * 3.1), 6.0)) * (0.6 + depth * 0.5);
  float tw = 0.65 + 0.35 * sin(uTime * (0.6 + 2.5 * h / density) + h * 60.0);
  float core = smoothstep(size, 0.0, d);
  float glow = size * 0.6 / (d * d * 40.0 + 0.02);
  // tia chữ thập nhẹ cho những ngôi sao lớn nhất
  vec2 q = abs(f - off);
  float spike = size > 0.04 ? max(0.0, 1.0 - q.x * 30.0) * max(0.0, 1.0 - q.y * 2.5)
                            + max(0.0, 1.0 - q.y * 30.0) * max(0.0, 1.0 - q.x * 2.5) : 0.0;
  float temp = hash12(id + seed * 5.3);
  vec3 tint = temp < 0.33 ? vec3(0.75, 0.85, 1.0) : temp < 0.85 ? vec3(1.0) : vec3(1.0, 0.85, 0.65);
  return tint * (core + glow * 0.5 + spike * 0.25) * tw;
}

vec3 background(vec3 d) {
  // tọa độ cầu của hướng tia
  vec2 uv = vec2(atan(d.x, -d.z), asin(clamp(d.y, -1.0, 1.0)));
  vec3 col = vec3(0.0);
  col += starLayer(uv, 90.0,  0.22, 0.2, 1.0) * 0.45;
  col += starLayer(uv, 45.0,  0.12, 0.6, 7.0) * 0.8;
  col += starLayer(uv, 20.0,  0.06, 1.2, 13.0) * 1.1;

  // tinh vân: tím sẫm + xanh lam, rất mờ để không lấn chữ
  vec2 nuv = uv * 1.6 + uMouse * 0.02;
  float n1 = fbm(nuv * 1.3 + vec2(3.0, 1.0));
  float n2 = fbm(nuv * 2.4 - vec2(1.0, 5.0) + n1);
  vec3 neb = vec3(0.22, 0.08, 0.35) * smoothstep(0.45, 0.85, n2)
           + vec3(0.03, 0.14, 0.28) * smoothstep(0.5, 0.9, n1);
  col += neb * 0.32;
  return col;
}

// ---------- đĩa bồi tụ ----------
const float DISK_IN  = 2.6;
const float DISK_OUT = 9.5;

vec4 diskSample(vec3 p, vec3 rayDir) {
  float r = length(p.xz);
  if (r < DISK_IN || r > DISK_OUT) return vec4(0.0);
  float t = (r - DISK_IN) / (DISK_OUT - DISK_IN);

  // quay vi sai: vùng trong quay nhanh hơn (~ r^-1.5)
  float ang = -uTime * 1.6 / pow(r, 1.5);
  float c = cos(ang), s = sin(ang);
  vec2 q = mat2(c, -s, s, c) * p.xz;
  float a = atan(q.y, q.x);
  float streaks = fbm(vec2(r * 2.2, a * 2.0) + fbm(q * 0.6) * 1.5);
  float clumps  = fbm(q * 1.1 + 4.0);
  float dens = mix(0.35, 1.15, streaks) * mix(0.7, 1.2, clumps);

  // mép trong sáng gắt, nhạt dần ra ngoài
  float fall = pow(1.0 - t, 2.2) * smoothstep(0.0, 0.04, t) + 0.04 * (1.0 - t);
  // màu theo "nhiệt độ": trắng nóng -> vàng -> cam -> đỏ sẫm
  vec3 hot  = vec3(1.0, 0.95, 0.85);
  vec3 warm = vec3(1.0, 0.62, 0.22);
  vec3 cool = vec3(0.55, 0.12, 0.05);
  vec3 col = mix(hot, warm, smoothstep(0.0, 0.3, t));
  col = mix(col, cool, smoothstep(0.3, 1.0, t));

  // hiệu ứng Doppler: phía quay về phía người nhìn sáng hơn và ngả lạnh
  vec3 vel = normalize(vec3(-p.z, 0.0, p.x)) * sqrt(0.5 / r);
  float dop = 1.0 / max(0.25, 1.0 + dot(vel, rayDir) * 1.4);
  col *= pow(dop, 3.0);
  col = mix(col, col * vec3(0.8, 0.95, 1.25), clamp(dop - 1.0, 0.0, 1.0));

  float alpha = clamp(dens * fall * 1.6, 0.0, 1.0);
  return vec4(col * dens * fall * 2.6, alpha);
}

void main() {
  vec2 frag = gl_FragCoord.xy;
  vec2 uv = (frag - uCenter * uRes) / min(uRes.x, uRes.y) * uZoom;

  // camera quay quanh lỗ đen theo chuột; lùi ra xa khi cuộn
  float dist = mix(24.0, 46.0, uScroll);
  float yaw   = uMouse.x * 0.10;
  float pitch = 0.11 + uMouse.y * 0.05 + uScroll * 0.08;
  vec3 ro = dist * vec3(sin(yaw) * cos(pitch), sin(pitch), cos(yaw) * cos(pitch));
  vec3 fw = normalize(-ro);
  vec3 rt = normalize(cross(fw, vec3(0.0, 1.0, 0.0)));
  // nghiêng nhẹ trục ngang để đĩa không nằm thẳng tắp (bớt giống poster phim)
  vec3 up = cross(rt, fw);
  float roll = -0.18;
  vec3 rt2 = rt * cos(roll) + up * sin(roll);
  vec3 up2 = up * cos(roll) - rt * sin(roll);
  vec3 rd = normalize(fw * 1.55 + uv.x * rt2 + uv.y * up2);

  // ---- tích phân tia ----
  vec3 pos = ro;
  vec3 vel = rd;
  vec3 hcross = cross(pos, vel);
  float h2 = dot(hcross, hcross);

  vec3 col = vec3(0.0);
  float trans = 1.0;       // độ trong suốt còn lại (front-to-back)
  bool captured = false;
  float minR = 1e9;

  int steps = int(mix(110.0, 220.0, uQuality));
  for (int i = 0; i < 220; i++) {
    if (i >= steps) break;
    float r2 = dot(pos, pos);
    float r = sqrt(r2);
    minR = min(minR, r);
    if (r < 1.0) { captured = true; break; }
    if (r > dist * 1.6 && dot(pos, vel) > 0.0) break;

    // bước nhỏ khi gần chân trời, lớn khi ở xa
    float dt = clamp(0.035 * r2, 0.03, 0.12 * r);
    vec3 acc = -1.5 * h2 * pos / (r2 * r2 * r);
    vec3 prev = pos;
    vel += acc * dt;
    pos += vel * dt;

    // cắt qua mặt phẳng đĩa (y = 0)
    if (prev.y * pos.y < 0.0) {
      float k = prev.y / (prev.y - pos.y);
      vec3 hit = mix(prev, pos, k);
      vec4 d = diskSample(hit, normalize(vel));
      col += trans * d.rgb;
      trans *= 1.0 - d.a;
      if (trans < 0.02) break;
    }
  }

  if (!captured) {
    col += trans * background(normalize(vel));
  }
  // quầng sáng mỏng quanh vòng photon (~1.5 bán kính)
  float ring = exp(-max(minR - 1.45, 0.0) * 3.2);
  col += trans * vec3(1.0, 0.7, 0.4) * ring * (captured ? 0.0 : 0.35);

  // làm tối dần khi cuộn xuống để chữ ở các section dễ đọc
  col *= mix(1.0, 0.45, uScroll);

  // tone map (ACES xấp xỉ) + vignette + hạt nhiễu
  col = (col * (2.51 * col + 0.03)) / (col * (2.43 * col + 0.59) + 0.14);
  vec2 sv = frag / uRes - 0.5;
  col *= 1.0 - dot(sv, sv) * 0.9;
  col += (hash12(frag + fract(uTime) * 100.0) - 0.5) * 0.010;
  col = pow(clamp(col, 0.0, 1.0), vec3(0.4545));
  fragColor = vec4(col, 1.0);
}
`;
