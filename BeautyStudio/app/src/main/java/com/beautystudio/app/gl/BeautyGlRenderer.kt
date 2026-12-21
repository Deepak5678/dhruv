package com.beautystudio.app.gl

import android.opengl.GLES30
import com.beautystudio.app.ai.FrameFaceAnalysis
import com.beautystudio.app.model.BeautyState

class BeautyGlRenderer {
    companion object {
        const val VERTEX_SHADER = """
            #version 300 es
            layout(location = 0) in vec2 aPosition;
            layout(location = 1) in vec2 aTexCoord;
            out vec2 vTexCoord;
            void main() {
                gl_Position = vec4(aPosition, 0.0, 1.0);
                vTexCoord = aTexCoord;
            }
        """

        const val BEAUTY_FRAGMENT_SHADER = """
            #version 300 es
            precision highp float;
            in vec2 vTexCoord;
            out vec4 fragColor;

            uniform sampler2D uInputTex;
            uniform sampler2D uSkinMaskTex; // Face + Neck + Uncovered Chest
            uniform sampler2D uHairMaskTex; // Hair strands only
            uniform vec2 uTexelSize;

            uniform float uSkinSmooth;
            uniform float uSkinBright;
            uniform float uSkinWhite;
            uniform float uSkinTone;
            uniform float uFacialGlow;
            uniform float uFreckleHeal;
            uniform float uHairBlend;
            uniform vec3 uHairColor;

            vec3 rgb2hsl(vec3 c) {
                float maxC = max(c.r, max(c.g, c.b));
                float minC = min(c.r, min(c.g, c.b));
                float l = (maxC + minC) * 0.5;
                if (maxC == minC) return vec3(0.0, 0.0, l);
                float d = maxC - minC;
                float s = l > 0.5 ? d / (2.0 - maxC - minC) : d / (maxC + minC);
                float h = (maxC == c.r) ? (c.g - c.b) / d + (c.g < c.b ? 6.0 : 0.0)
                        : (maxC == c.g) ? (c.b - c.r) / d + 2.0
                        : (c.r - c.g) / d + 4.0;
                return vec3(h / 6.0, s, l);
            }

            float hue2rgb(float p, float q, float t) {
                if (t < 0.0) t += 1.0;
                if (t > 1.0) t -= 1.0;
                if (t < 1.0 / 6.0) return p + (q - p) * 6.0 * t;
                if (t < 0.5) return q;
                if (t < 2.0 / 3.0) return p + (q - p) * (2.0 / 3.0 - t) * 6.0;
                return p;
            }

            vec3 hsl2rgb(vec3 hsl) {
                if (hsl.y == 0.0) return vec3(hsl.z);
                float q = hsl.z < 0.5 ? hsl.z * (1.0 + hsl.y) : hsl.z + hsl.y - hsl.z * hsl.y;
                float p = 2.0 * hsl.z - q;
                return vec3(
                    hue2rgb(p, q, hsl.x + 1.0 / 3.0),
                    hue2rgb(p, q, hsl.x),
                    hue2rgb(p, q, hsl.x - 1.0 / 3.0)
                );
            }

            void main() {
                vec3 orig = texture(uInputTex, vTexCoord).rgb;
                float skinAlpha = texture(uSkinMaskTex, vTexCoord).r;
                float hairAlpha = texture(uHairMaskTex, vTexCoord).r;

                vec3 blurSum = vec3(0.0);
                float weightSum = 0.0;
                for (int x = -2; x <= 2; x++) {
                    for (int y = -2; y <= 2; y++) {
                        vec3 s = texture(uInputTex, vTexCoord + vec2(float(x), float(y)) * uTexelSize * 2.2).rgb;
                        float diff = length(s - orig);
                        float w = exp(-(diff * diff) / 0.028);
                        blurSum += s * w;
                        weightSum += w;
                    }
                }
                vec3 smoothSkin = blurSum / max(weightSum, 0.001);
                vec3 color = orig;

                if (skinAlpha > 0.02) {
                    vec3 s = mix(orig, smoothSkin, uSkinSmooth * 0.72);
                    float lumaDiff = dot(smoothSkin - s, vec3(0.299, 0.587, 0.114));
                    if (lumaDiff > 0.015 && uFreckleHeal > 0.0) {
                        s = mix(s, smoothSkin, clamp(lumaDiff * 6.0, 0.0, 1.0) * uFreckleHeal * 0.85);
                    }
                    float luma = dot(s, vec3(0.299, 0.587, 0.114));
                    s += vec3(uSkinBright * 0.25 + uFacialGlow * 0.22) * (1.0 - luma * 0.45);
                    s += vec3(uSkinWhite * 0.16, uSkinWhite * 0.17, uSkinWhite * 0.21);
                    s += vec3(uSkinTone * 0.1, uSkinTone * 0.02, -uSkinTone * 0.1);
                    color = mix(color, clamp(s, 0.0, 1.0), skinAlpha);
                }

                if (hairAlpha > 0.04 && uHairBlend > 0.0) {
                    vec3 origHsl = rgb2hsl(color);
                    vec3 targetHsl = rgb2hsl(uHairColor);
                    vec3 tinted = hsl2rgb(vec3(targetHsl.x, mix(origHsl.y, targetHsl.y, uHairBlend), origHsl.z));
                    color = mix(color, tinted, hairAlpha * uHairBlend);
                }

                fragColor = vec4(color, 1.0);
            }
        """
    }

    private var programId: Int = 0

    private fun compileShader(type: Int, source: String): Int {
        val shader = GLES30.glCreateShader(type)
        GLES30.glShaderSource(shader, source)
        GLES30.glCompileShader(shader)
        return shader
    }

    fun initialize() {
        val vertexShader = compileShader(GLES30.GL_VERTEX_SHADER, VERTEX_SHADER)
        val fragmentShader = compileShader(GLES30.GL_FRAGMENT_SHADER, BEAUTY_FRAGMENT_SHADER)
        programId = GLES30.glCreateProgram().also { program ->
            GLES30.glAttachShader(program, vertexShader)
            GLES30.glAttachShader(program, fragmentShader)
            GLES30.glLinkProgram(program)
        }
        GLES30.glDeleteShader(vertexShader)
        GLES30.glDeleteShader(fragmentShader)
    }

    fun uploadUniforms(state: BeautyState, analysis: FrameFaceAnalysis) {
        if (programId == 0) return
        GLES30.glUseProgram(programId)
        val smooth = if (state.skinSmoothness.enabled) state.skinSmoothness.value / 100f else 0f
        val bright = if (state.skinBrightness.enabled) state.skinBrightness.value / 100f else 0f
        val white = if (state.skinWhitening.enabled) state.skinWhitening.value / 100f else 0f
        val glow = if (state.facialGlow.enabled) state.facialGlow.value / 100f else 0f
        val freckle = if (state.frecklesRemoval.enabled) state.frecklesRemoval.value / 100f else 0f
        val tone = if (state.skinTone.enabled) (state.skinTone.value - 50) / 50f else 0f
        val hairBlend = if (state.hairColourEnabled) state.hairColourIntensity / 100f else 0f

        GLES30.glUniform1f(GLES30.glGetUniformLocation(programId, "uSkinSmooth"), smooth)
        GLES30.glUniform1f(GLES30.glGetUniformLocation(programId, "uSkinBright"), bright)
        GLES30.glUniform1f(GLES30.glGetUniformLocation(programId, "uSkinWhite"), white)
        GLES30.glUniform1f(GLES30.glGetUniformLocation(programId, "uFacialGlow"), glow)
        GLES30.glUniform1f(GLES30.glGetUniformLocation(programId, "uFreckleHeal"), freckle)
        GLES30.glUniform1f(GLES30.glGetUniformLocation(programId, "uSkinTone"), tone)
        GLES30.glUniform1f(GLES30.glGetUniformLocation(programId, "uHairBlend"), hairBlend)
        GLES30.glUniform3f(
            GLES30.glGetUniformLocation(programId, "uHairColor"),
            state.hairColour.red,
            state.hairColour.green,
            state.hairColour.blue
        )
        val _unused = analysis.maskWidth
    }
}
