uniform float resolution;
uniform sampler2D state;
uniform vec3 brushPos;
uniform float brushRadius;

// Helper to get neighbor state
float getCell(vec3 pos) {
    // Convert 3D position back to face and UV
    vec3 absPos = abs(pos);
    float maxVal = max(absPos.x, max(absPos.y, absPos.z));
    vec3 cubePos = pos / maxVal;

    float face;
    vec2 uv;

    if (absPos.x >= absPos.y && absPos.x >= absPos.z) {
        if (pos.x > 0.0) { face = 0.0; uv = vec2(-cubePos.z, cubePos.y); }
        else { face = 1.0; uv = vec2(cubePos.z, cubePos.y); }
    } else if (absPos.y >= absPos.x && absPos.y >= absPos.z) {
        if (pos.y > 0.0) { face = 2.0; uv = vec2(cubePos.x, -cubePos.z); }
        else { face = 3.0; uv = vec2(cubePos.x, cubePos.z); }
    } else {
        if (pos.z > 0.0) { face = 4.0; uv = vec2(cubePos.x, cubePos.y); }
        else { face = 5.0; uv = vec2(-cubePos.x, cubePos.y); }
    }

    uv = (uv + 1.0) / 2.0;

    // Pack face into 3x2 grid
    float col = mod(face, 3.0);
    float row = floor(face / 3.0);
    vec2 packedUV = (vec2(col, row) + uv) / vec2(3.0, 2.0);

    return texture2D(state, packedUV).r > 0.5 ? 1.0 : 0.0;
}

vec3 uvToXYZ(float face, vec2 uv) {
    vec2 uc = 2.0 * uv - 1.0;
    if (face == 0.0) return vec3(1.0, uc.y, -uc.x);
    if (face == 1.0) return vec3(-1.0, uc.y, uc.x);
    if (face == 2.0) return vec3(uc.x, 1.0, -uc.y);
    if (face == 3.0) return vec3(uc.x, -1.0, uc.y);
    if (face == 4.0) return vec3(uc.x, uc.y, 1.0);
    if (face == 5.0) return vec3(-uc.x, uc.y, -1.0);
    return vec3(0.0);
}

void main() {
    vec2 uv = gl_FragCoord.xy / vec2(resolution * 3.0, resolution * 2.0);

    // Determine which face we are on
    vec2 faceCoords = uv * vec2(3.0, 2.0);
    float face = floor(faceCoords.x) + floor(faceCoords.y) * 3.0;
    vec2 localUV = fract(faceCoords);

    vec4 self = texture2D(state, uv);
    float isAlive = self.r > 0.5 ? 1.0 : 0.0;
    float age = self.g;

    // Current XYZ
    vec3 pos = uvToXYZ(face, localUV);

    // Neighbors in 3D (tangent space approx)
    float neighbors = 0.0;
    float step = 1.1 / resolution; // slightly more than 1 pixel to ensure we hit neighbor

    // This is a simplified neighbor lookup. In a real cubed sphere,
    // we should use the actual neighbor logic.
    // For efficiency, we use 8 directions around the center in 3D.

    // Calculate tangents for the face
    vec3 tangentX, tangentY;
    if (face == 0.0) { tangentX = vec3(0, 0, -1); tangentY = vec3(0, 1, 0); }
    else if (face == 1.0) { tangentX = vec3(0, 0, 1); tangentY = vec3(0, 1, 0); }
    else if (face == 2.0) { tangentX = vec3(1, 0, 0); tangentY = vec3(0, 0, -1); }
    else if (face == 3.0) { tangentX = vec3(1, 0, 0); tangentY = vec3(0, 0, 1); }
    else if (face == 4.0) { tangentX = vec3(1, 0, 0); tangentY = vec3(0, 1, 0); }
    else { tangentX = vec3(-1, 0, 0); tangentY = vec3(0, 1, 0); }

    for(int i = -1; i <= 1; i++) {
        for(int j = -1; j <= 1; j++) {
            if(i == 0 && j == 0) continue;
            vec3 neighborPos = pos + tangentX * (float(i) * step) + tangentY * (float(j) * step);
            neighbors += getCell(neighborPos);
        }
    }

    float nextAlive = isAlive;
    if (isAlive > 0.5) {
        if (neighbors < 1.5 || neighbors > 3.5) nextAlive = 0.0;
    } else {
        if (neighbors > 2.5 && neighbors < 3.5) nextAlive = 1.0;
    }

    float nextAge = 0.0;
    if (nextAlive > 0.5) {
        nextAge = min(age + 0.01, 1.0);
    }

    // Brush tool
    if (brushRadius > 0.0) {
        float dist = distance(pos, brushPos);
        if (dist < brushRadius) {
            nextAlive = 1.0;
            nextAge = 0.0;
        }
    }

    gl_FragColor = vec4(nextAlive, nextAge, 0.0, 1.0);
}
