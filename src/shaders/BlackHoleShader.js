// 黑洞空间扭曲 + 吸积盘 Fragment Shader
export const blackHoleFragShader = `
precision mediump float;

uniform sampler2D uMainSampler;
uniform float time;
uniform vec2 resolution;
uniform vec2 blackHolePos;
uniform float eventHorizon;
uniform float distortionStrength;
uniform float gridEnabled;
uniform float gridDensity;
uniform vec3 gridColor;

#define PI 3.14159265359

// 噪声函数
float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
}

float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    
    float a = hash(i);
    float b = hash(i + vec2(1.0, 0.0));
    float c = hash(i + vec2(0.0, 1.0));
    float d = hash(i + vec2(1.0, 1.0));
    
    return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
}

float fbm(vec2 p) {
    float value = 0.0;
    float amplitude = 0.5;
    for (int i = 0; i < 4; i++) {
        value += amplitude * noise(p);
        p *= 2.0;
        amplitude *= 0.5;
    }
    return value;
}

void main() {
    vec2 uv = gl_FragCoord.xy / resolution;
    vec2 center = blackHolePos / resolution;
    
    // 计算到黑洞中心的距离
    vec2 delta = uv - center;
    float aspect = resolution.x / resolution.y;
    delta.x *= aspect;
    
    float dist = length(delta);
    float angle = atan(delta.y, delta.x);
    
    // 归一化的事件视界半径
    float horizonRadius = eventHorizon / resolution.y;
    float influenceRadius = horizonRadius * 6.0;
    
    // 统一的空间扭曲函数 - 使用平滑衰减（无硬边界）
    // 1/(1+x^2) 型衰减，在远处自然趋近于0
    float falloff = 1.0 / (1.0 + pow(dist / (horizonRadius * 2.0), 2.0));
    float warpAmount = falloff * distortionStrength * 0.2;
    
    // 计算扭曲后的UV - 向外偏移采样点（这样视觉上内容会向中心弯曲）
    // 这符合真实的引力透镜效应：光线被弯曲向黑洞，所以我们看到的背景是从更外侧采样的
    vec2 fromCenter = delta / (dist + 0.0001); // 从中心指向外的方向
    fromCenter.x /= aspect;
    vec2 distortedUV = uv + fromCenter * warpAmount;
    
    // 检测是否越界
    bool outOfBounds = distortedUV.x < 0.0 || distortedUV.x > 1.0 || 
                       distortedUV.y < 0.0 || distortedUV.y > 1.0;
    
    // 采样原始场景（飞船等游戏对象）- 越界时返回黑色
    vec4 sceneColor = outOfBounds ? vec4(0.0) : texture2D(uMainSampler, distortedUV);
    
    // 背景星空（只在场景透明/黑色的地方显示）
    vec3 bgColor = vec3(0.008, 0.008, 0.02);
    
    // 多层星星 - 使用扭曲UV
    for (float layer = 0.0; layer < 3.0; layer++) {
        float scale = 25.0 + layer * 20.0;
        vec2 starUV = distortedUV * scale;
        vec2 starCell = floor(starUV);
        vec2 starPos = fract(starUV);
        
        float starRand = hash(starCell + layer * 100.0);
        vec2 starOffset = vec2(
            hash(starCell + vec2(1.0, 0.0) + layer * 100.0), 
            hash(starCell + vec2(0.0, 1.0) + layer * 100.0)
        ) * 0.6 + 0.2;
        
        float starDist = length(starPos - starOffset);
        float hasStar = step(0.65 + layer * 0.1, starRand);
        float starSize = 0.1 - layer * 0.025;
        float starBrightness = 0.5 + hash(starCell + vec2(3.0, 0.0) + layer * 100.0) * 0.5;
        
        float star = smoothstep(starSize, 0.0, starDist) * hasStar * starBrightness;
        
        vec3 starColor = mix(
            vec3(0.6, 0.7, 1.0), 
            vec3(1.0, 0.85, 0.6), 
            hash(starCell + vec2(5.0, 0.0) + layer * 100.0)
        );
        bgColor += starColor * star * (0.8 - layer * 0.2);
    }
    
    // 扭曲网格 - 使用扭曲UV
    if (gridEnabled > 0.5) {
        vec2 gridUV = distortedUV * gridDensity;
        float gridX = abs(fract(gridUV.x) - 0.5);
        float gridY = abs(fract(gridUV.y) - 0.5);
        float grid = 1.0 - smoothstep(0.0, 0.02, min(gridX, gridY));
        bgColor += gridColor * grid * 0.7;
        
        // 额外的大网格
        vec2 gridUV2 = distortedUV * gridDensity * 0.25;
        float gridX2 = abs(fract(gridUV2.x) - 0.5);
        float gridY2 = abs(fract(gridUV2.y) - 0.5);
        float grid2 = 1.0 - smoothstep(0.0, 0.015, min(gridX2, gridY2));
        bgColor += gridColor * grid2 * 0.5;
    }
    
    // 合并背景和场景
    vec3 color = bgColor;
    
    // 场景对象（飞船等）覆盖在背景上 - 只在未越界时显示
    float sceneAlpha = max(sceneColor.r, max(sceneColor.g, sceneColor.b));
    sceneAlpha = smoothstep(0.02, 0.1, sceneAlpha);
    color = mix(color, sceneColor.rgb, sceneAlpha * sceneColor.a);
    
    // 计算扭曲后坐标相对于中心的delta（用于吸积盘等）
    vec2 warpedDelta = distortedUV - center;
    warpedDelta.x *= aspect;
    float warpedDist = length(warpedDelta);
    
    // 吸积盘 - 使用扭曲后的坐标
    if (warpedDist < influenceRadius && warpedDist > horizonRadius * 0.9) {
        vec2 diskDelta = warpedDelta;
        diskDelta.y *= 3.2;
        float diskDist = length(diskDelta);
        
        float innerEdge = horizonRadius * 1.2;
        float outerEdge = horizonRadius * 3.5;
        
        if (diskDist > innerEdge && diskDist < outerEdge) {
            float diskPos = (diskDist - innerEdge) / (outerEdge - innerEdge);
            float brightness = sin(diskPos * PI);
            brightness = pow(brightness, 0.7);
            
            float diskAngle = atan(diskDelta.y, diskDelta.x);
            float rotSpeed = 1.5 / (diskDist * 8.0 + 0.5);
            float rotatedAngle = diskAngle + time * rotSpeed;
            
            float spiral = sin(rotatedAngle * 4.0 - diskDist * 25.0 + time * 0.3);
            spiral = spiral * 0.5 + 0.5;
            
            vec2 noiseCoord = vec2(rotatedAngle * 2.0, diskDist * 8.0);
            float diskNoise = fbm(noiseCoord + time * 0.08);
            
            vec3 innerColor = vec3(1.0, 0.95, 0.85);
            vec3 midColor = vec3(1.0, 0.55, 0.15);
            vec3 outerColor = vec3(0.7, 0.15, 0.02);
            
            vec3 diskColor;
            if (diskPos < 0.25) {
                diskColor = mix(innerColor, midColor, diskPos / 0.25);
            } else {
                diskColor = mix(midColor, outerColor, (diskPos - 0.25) / 0.75);
            }
            
            float doppler = cos(diskAngle) * 0.35 + 0.65;
            float diskAlpha = brightness * (0.6 + spiral * 0.25 + diskNoise * 0.15) * doppler;
            diskAlpha *= smoothstep(outerEdge, outerEdge * 0.85, diskDist);
            diskAlpha *= smoothstep(innerEdge, innerEdge * 1.15, diskDist);
            
            color = mix(color, diskColor, diskAlpha * 0.85);
            color += diskColor * diskAlpha * 0.25;
        }
    }
    
    // 光子球 - 使用原始距离（黑洞本身不扭曲）
    float photonRing = smoothstep(horizonRadius * 1.12, horizonRadius * 1.02, dist) 
                     * smoothstep(horizonRadius * 0.92, horizonRadius * 1.02, dist);
    color += vec3(0.5, 0.7, 1.0) * photonRing * 1.2;
    
    // 黑洞核心 - 使用原始距离（黑洞本身不扭曲）
    float coreMask = smoothstep(horizonRadius * 1.02, horizonRadius * 0.92, dist);
    color = mix(color, vec3(0.0), coreMask);
    
    // 引力红移 - 使用原始距离
    if (dist < influenceRadius * 0.6 && dist > horizonRadius) {
        float redshift = 1.0 - (dist - horizonRadius) / (influenceRadius * 0.6 - horizonRadius);
        redshift = pow(redshift, 2.5) * 0.25;
        color.r += redshift * 0.15;
        color.gb -= redshift * 0.08;
    }
    
    gl_FragColor = vec4(color, 1.0);
}
`;

export const blackHoleVertShader = `
precision mediump float;

attribute vec2 inPosition;

void main() {
    gl_Position = vec4(inPosition, 0.0, 1.0);
}
`;
