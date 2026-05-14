varying vec2 vUv;
varying vec3 vPosition;
varying float vFace;
varying vec2 vLocalUv;

void main() {
    vPosition = position;

    // Determine face from position
    vec3 absPos = abs(position);
    float maxVal = max(absPos.x, max(absPos.y, absPos.z));
    vec3 cubePos = position / maxVal;

    float face;
    vec2 uv;

    if (absPos.x >= absPos.y && absPos.x >= absPos.z) {
        if (position.x > 0.0) { face = 0.0; uv = vec2(-cubePos.z, cubePos.y); }
        else { face = 1.0; uv = vec2(cubePos.z, cubePos.y); }
    } else if (absPos.y >= absPos.x && absPos.y >= absPos.z) {
        if (position.y > 0.0) { face = 2.0; uv = vec2(cubePos.x, -cubePos.z); }
        else { face = 3.0; uv = vec2(cubePos.x, cubePos.z); }
    } else {
        if (position.z > 0.0) { face = 4.0; uv = vec2(cubePos.x, cubePos.y); }
        else { face = 5.0; uv = vec2(-cubePos.x, cubePos.y); }
    }

    vFace = face;
    vLocalUv = (uv + 1.0) / 2.0;

    // Pack into 3x2 grid
    float col = mod(face, 3.0);
    float row = floor(face / 3.0);
    vUv = (vec2(col, row) + vLocalUv) / vec2(3.0, 2.0);

    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
