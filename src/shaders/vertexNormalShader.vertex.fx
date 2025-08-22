precision highp float;

attribute vec3 position;
attribute vec3 normal;

uniform mat4 worldViewProjection;
uniform float normalScale;

void main(void) {
    vec3 pos = position + normal * normalScale; // push vertex along normal
    gl_Position = worldViewProjection * vec4(pos, 1.0);
}
