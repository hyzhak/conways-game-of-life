uniform sampler2D state;
uniform vec3 colorYoung;
uniform vec3 colorOld;
varying vec2 vUv;
varying float vFace;

vec3 getPaletteColor(float t) {
    return mix(colorYoung, colorOld, t);
}

void main() {
    vec4 data = texture2D(state, vUv);
    float alive = data.r;
    float age = data.g;

    if (alive < 0.5) {
        // Space Sheep style: dark grid or background
        // Adding a slight grid effect based on local UV
        gl_FragColor = vec4(0.1, 0.12, 0.15, 1.0);
    } else {
        vec3 color = getPaletteColor(age);
        gl_FragColor = vec4(color, 1.0);
    }
}
