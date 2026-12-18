/**
 * ReShade benzeri son işlem (tek geçiş, ton eşlemeden sonra):
 *   LumaSharpen  — yalnız parlaklık kanalında, sınırlı keskinleştirme (taş derzleri ve basamak çizgileri belirginleşir)
 *   Vibrance     — doygunluğu düşük renkleri daha çok canlandırır (traverten ve çimen), doymuş renklere dokunmaz
 *   Eğri         — hafif S eğrisi (kontrast) ve gölgelerde serin / ışıklarda sıcak ayrık ton
 * ReShade masaüstü oyunlara enjekte edilen bir araçtır; tarayıcıda çalışmaz. Bu, aynı filtrelerin WebGL karşılığıdır.
 */
import { forwardRef, useMemo } from 'react';
import { Effect } from 'postprocessing';
import { Uniform } from 'three';

const frag = /* glsl */ `
uniform float sharp;
uniform float vibrance;
uniform float contrast;
uniform float split;
const vec3 LUMA = vec3(0.2126, 0.7152, 0.0722);
void mainImage(const in vec4 inputColor, const in vec2 uv, out vec4 outputColor) {
  // keskinleştirme: girişteki (ton eşleme öncesi) ayrıntı oranı, çıkış rengine çarpan olarak uygulanır
  vec3 o = texture2D(inputBuffer, uv).rgb;
  vec3 bl = texture2D(inputBuffer, uv + texelSize * vec2(0.6, -0.6)).rgb + texture2D(inputBuffer, uv + texelSize * vec2(-0.6, 0.6)).rgb
          + texture2D(inputBuffer, uv + texelSize * vec2(0.6, 0.6)).rgb + texture2D(inputBuffer, uv + texelSize * vec2(-0.6, -0.6)).rgb;
  float lo = dot(o, LUMA), lb = dot(bl * 0.25, LUMA);
  float k = clamp((lo - lb) / max(lb, 0.2) * sharp, -0.12, 0.12);   // karanlıkta abartmasın
  vec3 c = clamp(inputColor.rgb * (1.0 + k), 0.0, 1.0);
  // vibrance
  float mx = max(c.r, max(c.g, c.b)), mn = min(c.r, min(c.g, c.b)), l = dot(c, LUMA);
  c = mix(vec3(l), c, 1.0 + vibrance * (1.0 - (mx - mn)));
  // S eğrisi ve ayrık ton
  c = clamp(c, 0.0, 1.0);
  c = mix(c, c * c * (3.0 - 2.0 * c), contrast);
  // ayrık ton çarpanla: koyu gölgelerde kırmızı/yeşil sıfıra inip yalnız mavi kalmasın (eskiden toplama idi, gölgeler laciverde dönüyordu)
  c *= 1.0 + (l - 0.45) * vec3(0.1, 0.03, -0.1) * split;
  c = max(c, vec3(l * 0.06));
  outputColor = vec4(clamp(c, 0.0, 1.0), inputColor.a);
}`;

class GradeEffect extends Effect {
  constructor({ sharp = 0.9, vibrance = 0.15, contrast = 0.18, split = 1 } = {}) {
    super('GradeEffect', frag, {
      uniforms: new Map([['sharp', new Uniform(sharp)], ['vibrance', new Uniform(vibrance)], ['contrast', new Uniform(contrast)], ['split', new Uniform(split)]]),
    });
  }
}

export interface GradeProps { sharp?: number; vibrance?: number; contrast?: number; split?: number }
export const Grade = forwardRef<GradeEffect, GradeProps>(function Grade({ sharp, vibrance, contrast, split }, ref) {
  const effect = useMemo(() => new GradeEffect({ sharp, vibrance, contrast, split }), [sharp, vibrance, contrast, split]);
  return <primitive ref={ref} object={effect} dispose={null} />;
});
