import * as THREE from 'three';
import { MeshoptDecoder } from
'three/addons/libs/meshopt_decoder.module.js';
import { OrbitControls } from
'three/addons/controls/OrbitControls.js';

import { GLTFLoader } from
'three/addons/loaders/GLTFLoader.js';

// ==========================================
// ERROR HANDLER
// ==========================================

window.addEventListener('error', function (event) {
    console.error('GAME ERROR:', event.error || event.message);
});

window.addEventListener('unhandledrejection', function (event) {
    console.error('PROMISE ERROR:', event.reason);
});

// ==========================================
// RIMBA KALIMANTAN
// ECHOES OF THE ANCIENT FOREST
// ==========================================

const container = document.getElementById('game-container');
const loading = document.getElementById('loading');

if (!container) {
    throw new Error('game-container tidak ditemukan');
}

// ==========================================
// 1. CORE
// ==========================================

const scene = new THREE.Scene();

scene.background = new THREE.Color(0x9aaf9c);

scene.fog = new THREE.FogExp2(
    0xa5b9a0,
    0.006
);

const camera = new THREE.PerspectiveCamera(
    60,
    window.innerWidth / window.innerHeight,
    0.1,
    500
);


const renderer = new THREE.WebGLRenderer({
    antialias: true,
    powerPreference: 'high-performance'
});

// Resolusi layar
renderer.setSize(
    window.innerWidth,
    window.innerHeight
);

// Optimasi Android
renderer.setPixelRatio(
    Math.min(window.devicePixelRatio, 1.5)
);

// Shadow
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

// Color management
renderer.outputColorSpace = THREE.SRGBColorSpace;

// Cinematic tone mapping
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.15;

// Tambahan kualitas visual
renderer.setClearColor(0x9bb7bd);

container.appendChild(renderer.domElement);



// ==========================================
// 2. CINEMATIC FOREST LIGHTING
// ==========================================

// Cahaya langit dan pantulan lingkungan
const hemisphere = new THREE.HemisphereLight(
    0xc9e4ff,
    0x34432a,
    1.8
);

scene.add(hemisphere);

// Matahari utama
const sunlight = new THREE.DirectionalLight(
    0xffe5bd,
    3.0
);

sunlight.position.set(-45, 75, 35);

sunlight.castShadow = true;

sunlight.shadow.mapSize.set(1536, 1536);

sunlight.shadow.camera.left = -85;
sunlight.shadow.camera.right = 85;
sunlight.shadow.camera.top = 85;
sunlight.shadow.camera.bottom = -85;

sunlight.shadow.camera.near = 1;
sunlight.shadow.camera.far = 180;

sunlight.shadow.bias = -0.00015;
sunlight.shadow.normalBias = 0.035;

scene.add(sunlight);

// Cahaya pantulan hutan
const forestGlow = new THREE.DirectionalLight(
    0xc5dfad,
    0.7
);

forestGlow.position.set(35, 30, -40);

scene.add(forestGlow);

// Cahaya lembut tambahan
const ambientForest = new THREE.AmbientLight(
    0x829b75,
    0.35
);

scene.add(ambientForest);


// ==========================================
// 3. RANDOM
// ==========================================

let seed = 12345;

function random() {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
}

// ==========================================
// 4. TERRAIN
// ==========================================

function terrainHeight(x, z) {
    return (
        Math.sin(x * 0.045) * 1.5 +
        Math.cos(z * 0.055) * 1.6 +
        Math.sin((x + z) * 0.025) * 2.1 +
        Math.sin(x * 0.12 + z * 0.08) * 0.35
    );
}

 // ==========================================
 // CUSTOM TREE - PINE GLB
 // ==========================================

const treeLoader = new GLTFLoader();

treeLoader.setMeshoptDecoder(MeshoptDecoder);


async function addTestPine() {

    try {

        console.log('1. Menyiapkan Meshopt...');

        await MeshoptDecoder.ready;

        console.log('2. Membaca file pine.glb...');

        const gltf = await treeLoader.loadAsync(
            './assets/models/trees/pine.glb'
        );

        console.log('3. GLB berhasil dimuat!');

        const pine = gltf.scene;

        pine.scale.setScalar(15);

        pine.traverse((child) => {

            if (child.isMesh) {
                child.visible = true;
                child.castShadow = true;
                child.receiveShadow = true;
            }

        });

        // Hitung ukuran model
        const box = new THREE.Box3().setFromObject(pine);

        const center = new THREE.Vector3();
        box.getCenter(center);

        // Posisi percobaan
        const treeX = player.position.x + 5;
        const treeZ = player.position.z;

        pine.position.set(
            treeX - center.x,
            terrainHeight(treeX, treeZ) - box.min.y,
            treeZ - center.z
        );

        scene.add(pine);

        // Penanda lokasi
        const marker = new THREE.Mesh(
            new THREE.SphereGeometry(0.7, 12, 12),
            new THREE.MeshBasicMaterial({
                color: 0xff0000
            })
        );

        marker.position.set(
            treeX,
            terrainHeight(treeX, treeZ) + 1,
            treeZ
        );

        scene.add(marker);

        console.log('4. POHON BERHASIL MASUK SCENE!');
        console.log('Jumlah mesh:', pine.children.length);

        alert('POHON BERHASIL DIMUAT!');

    } catch (error) {

        console.error('GAGAL MEMUAT POHON:', error);

        alert(
            'Gagal memuat pohon: ' + error.message
        );
    }
}

// Jalankan pemuatan
addTestPine();

const terrainGeometry = new THREE.PlaneGeometry(
    220, 220, 140, 140
);

const positions = terrainGeometry.attributes.position;

for (let i = 0; i < positions.count; i++) {
    const x = positions.getX(i);
    const z = positions.getY(i);

    positions.setZ(i, terrainHeight(x, -z));
}

terrainGeometry.computeVertexNormals();
terrainGeometry.rotateX(-Math.PI / 2);

// ==========================================
// GROUND TEXTURE
// ==========================================

function createGroundTexture() {

    const canvas = document.createElement('canvas');

    canvas.width = 512;
    canvas.height = 512;

    const ctx = canvas.getContext('2d');

    ctx.fillStyle = '#52613c';
    ctx.fillRect(0, 0, 512, 512);

    const colors = [
        '#667348',
        '#394c30',
        '#756b48',
        '#465a35',
        '#80775a'
    ];

    for (let i = 0; i < 1800; i++) {

        ctx.globalAlpha = 0.12 + random() * 0.25;

        ctx.fillStyle = colors[
            Math.floor(random() * colors.length)
        ];

        ctx.beginPath();

        ctx.arc(
            random() * 512,
            random() * 512,
            2 + random() * 12,
            0,
            Math.PI * 2
        );

        ctx.fill();
    }

    ctx.globalAlpha = 1;

    const texture = new THREE.CanvasTexture(canvas);

    texture.colorSpace = THREE.SRGBColorSpace;

    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;

    texture.repeat.set(5, 5);

    texture.anisotropy = Math.min(
        renderer.capabilities.getMaxAnisotropy(),
        4
    );

    return texture;
}

const groundTexture = createGroundTexture();

// ==========================================
// TERRAIN MATERIAL
// ==========================================

const terrainMaterial = new THREE.MeshStandardMaterial({
    map: groundTexture,
    color: 0xffffff,
    roughness: 1
});

const terrain = new THREE.Mesh(
    terrainGeometry,
    terrainMaterial
);

terrain.receiveShadow = true;

scene.add(terrain);

// ==========================================
// 5. RIVER
// ==========================================

const riverPoints = [];

for (let i = 0; i <= 50; i++) {

    const z = -105 + i * 4.2;
    const x = Math.sin(z * 0.035) * 13;

    riverPoints.push(
        new THREE.Vector3(
            x,
            terrainHeight(x, z) + 0.18,
            z
        )
    );
}

const riverCurve = new THREE.CatmullRomCurve3(
    riverPoints
);

const riverVertices = [];
const riverIndices = [];

const riverSegments = 250;
const riverWidth = 9;

for (let i = 0; i <= riverSegments; i++) {

    const t = i / riverSegments;

    const point = riverCurve.getPoint(t);
    const tangent = riverCurve.getTangent(t);

    const side = new THREE.Vector3(
        -tangent.z,
        0,
        tangent.x
    ).normalize();

    const left = point.clone().addScaledVector(
        side,
        riverWidth / 2
    );

    const right = point.clone().addScaledVector(
        side,
        -riverWidth / 2
    );

    riverVertices.push(
        left.x, left.y, left.z,
        right.x, right.y, right.z
    );

    if (i < riverSegments) {

        const a = i * 2;

        riverIndices.push(
            a, a + 1, a + 2,
            a + 1, a + 3, a + 2
        );
    }
}

const riverGeometry = new THREE.BufferGeometry();

riverGeometry.setAttribute(
    'position',
    new THREE.Float32BufferAttribute(
        riverVertices,
        3
    )
);

riverGeometry.setIndex(riverIndices);

riverGeometry.computeVertexNormals();

const riverMaterial = new THREE.MeshStandardMaterial({
    color: 0x347d83,
    roughness: 0.2,
    metalness: 0.15,
    side: THREE.DoubleSide
});

const river = new THREE.Mesh(
    riverGeometry,
    riverMaterial
);

river.receiveShadow = true;

scene.add(river);

// ==========================================
// 6. FOREST
// ==========================================

const obstacles = [];

const treeCount = 550;

const trunkGeometry = new THREE.CylinderGeometry(
    0.25, 0.48, 7, 7
);

const crownGeometry = new THREE.ConeGeometry(
    3.2, 8, 8
);

const trunkMaterial = new THREE.MeshStandardMaterial({
    color: 0x57402b,
    roughness: 1
});

const leafMaterial = new THREE.MeshStandardMaterial({
    color: 0x28512d,
    roughness: 0.95
});

const trunks = new THREE.InstancedMesh(
    trunkGeometry,
    trunkMaterial,
    treeCount
);

const crowns = new THREE.InstancedMesh(
    crownGeometry,
    leafMaterial,
    treeCount
);

const dummy = new THREE.Object3D();

let actualTrees = 0;

for (let i = 0; i < treeCount; i++) {

    const x = (random() - 0.5) * 205;
    const z = (random() - 0.5) * 205;

    const riverX = Math.sin(z * 0.035) * 13;

    if (Math.abs(x - riverX) < 8) continue;

    const scale = 0.8 + random() * 0.7;
    const y = terrainHeight(x, z);

    dummy.position.set(
        x,
        y + 3.5 * scale,
        z
    );

    dummy.scale.setScalar(scale);

    dummy.rotation.y = random() * Math.PI * 2;

    dummy.updateMatrix();

    trunks.setMatrixAt(
        actualTrees,
        dummy.matrix
    );
    obstacles.push({
    x: x,
    z: z,
    radius: 0.48 * scale
});

    dummy.position.set(
        x,
        y + 8.5 * scale,
        z
    );

    dummy.scale.set(
        0.8 + random() * 0.4,
        scale,
        0.8 + random() * 0.4
    );

    dummy.updateMatrix();

    crowns.setMatrixAt(
        actualTrees,
        dummy.matrix
    );

    actualTrees++;
}

trunks.count = actualTrees;
crowns.count = actualTrees;

trunks.castShadow = true;
crowns.castShadow = true;

scene.add(trunks);
scene.add(crowns);


// ==========================================
// 7. ROCKS
// ==========================================
const rockGeometry = new THREE.DodecahedronGeometry(
    1, 1
);

const rockMaterial = new THREE.MeshStandardMaterial({
    color: 0x74776a,
    roughness: 1
});

const rocks = new THREE.InstancedMesh(
    rockGeometry,
    rockMaterial,
    130
);

for (let i = 0; i < 130; i++) {

    const z = (random() - 0.5) * 190;

    const riverX = Math.sin(z * 0.035) * 13;

    const x = riverX +
        (random() > 0.5 ? 1 : -1) *
        (5.5 + random() * 3);

    const y = terrainHeight(x, z);

    dummy.position.set(x, y + 0.5, z);

    dummy.scale.set(
        0.5 + random(),
        0.4 + random() * 0.7,
        0.5 + random()
    );

    dummy.rotation.set(
        random(),
        random() * 3,
        random()
    );

    dummy.updateMatrix();

    rocks.setMatrixAt(i, dummy.matrix);
    obstacles.push({
    x: x,
    z: z,
    radius: 0.25
});
}

rocks.castShadow = true;

scene.add(rocks);
// ==========================================
// 8. GRASS
// ==========================================

const grassGeometry = new THREE.ConeGeometry(
    0.12, 0.8, 4
);

const grassMaterial = new THREE.MeshStandardMaterial({
    color: 0x668344,
    roughness: 1
});

const grass = new THREE.InstancedMesh(
    grassGeometry,
    grassMaterial,
    1400
);

let grassCount = 0;

for (let i = 0; i < 1400; i++) {

    const x = (random() - 0.5) * 190;
    const z = (random() - 0.5) * 190;

    const riverX = Math.sin(z * 0.035) * 13;

    if (Math.abs(x - riverX) < 6) continue;

    const y = terrainHeight(x, z);

    dummy.position.set(
        x,
        y + 0.35,
        z
    );

    const scale = 0.5 + random() * 1.2;

    dummy.scale.setScalar(scale);

    dummy.rotation.y = random() * Math.PI * 2;

    dummy.updateMatrix();

    grass.setMatrixAt(
        grassCount++,
        dummy.matrix
    );
}

grass.count = grassCount;

scene.add(grass);

// ==========================================
// FOREST SHRUBS
// ==========================================

const shrubs = new THREE.InstancedMesh(
    new THREE.DodecahedronGeometry(1, 1),
    new THREE.MeshStandardMaterial({
        color: 0x31552b,
        roughness: 1
    }),
    280
);

const shrubDummy = new THREE.Object3D();

let shrubCount = 0;

for (let i = 0; i < 280; i++) {

    const x = (random() - 0.5) * 200;
    const z = (random() - 0.5) * 200;

    if (Math.abs(x) < 10) continue;

    shrubDummy.position.set(
        x,
        terrainHeight(x, z) + 0.5,
        z
    );

    const scale = 0.5 + random() * 1.2;

    shrubDummy.scale.setScalar(scale);

    shrubDummy.rotation.y = random() * Math.PI;

    shrubDummy.updateMatrix();

    shrubs.setMatrixAt(
        shrubCount++,
        shrubDummy.matrix
    );
}

shrubs.count = shrubCount;

scene.add(shrubs);


// ==========================================
// 9. CHARACTER
// ==========================================

const player = new THREE.Group();

scene.add(player);

const character = new THREE.Group();

player.add(character);

const skinMaterial = new THREE.MeshStandardMaterial({
    color: 0xb87951,
    roughness: 0.85
});

const shirtMaterial = new THREE.MeshStandardMaterial({
    color: 0x65764a,
    roughness: 0.9
});

const pantsMaterial = new THREE.MeshStandardMaterial({
    color: 0x343e38,
    roughness: 0.9
});

const bootMaterial = new THREE.MeshStandardMaterial({
    color: 0x30271f
});

const backpackMaterial = new THREE.MeshStandardMaterial({
    color: 0x60462d
});

function makePart(parent, geometry, material, position) {

    const mesh = new THREE.Mesh(
        geometry,
        material
    );

    mesh.position.set(...position);

    mesh.castShadow = true;

    parent.add(mesh);

    return mesh;
}

// Body

makePart(
    character,
    new THREE.CapsuleGeometry(0.48, 0.85, 5, 10),
    shirtMaterial,
    [0, 1.65, 0]
);

// Head

makePart(
    character,
    new THREE.SphereGeometry(0.36, 16, 12),
    skinMaterial,
    [0, 2.65, 0]
);

// Hair

makePart(
    character,
    new THREE.SphereGeometry(0.37, 16, 10),
    new THREE.MeshStandardMaterial({
        color: 0x211c17
    }),
    [0, 2.88, 0]
);

// Backpack

makePart(
    character,
    new THREE.BoxGeometry(0.65, 0.8, 0.32),
    backpackMaterial,
    [0, 1.8, 0.48]
);

// Arms

const leftArm = new THREE.Group();
const rightArm = new THREE.Group();

leftArm.position.set(-0.55, 2.0, 0);
rightArm.position.set(0.55, 2.0, 0);

character.add(leftArm, rightArm);

makePart(
    leftArm,
    new THREE.CapsuleGeometry(0.15, 0.7, 4, 8),
    shirtMaterial,
    [0, -0.4, 0]
);

makePart(
    rightArm,
    new THREE.CapsuleGeometry(0.15, 0.7, 4, 8),
    shirtMaterial,
    [0, -0.4, 0]
);

// Legs

const leftLeg = new THREE.Group();
const rightLeg = new THREE.Group();

leftLeg.position.set(-0.23, 1.0, 0);
rightLeg.position.set(0.23, 1.0, 0);

character.add(leftLeg, rightLeg);

makePart(
    leftLeg,
    new THREE.CapsuleGeometry(0.19, 0.65, 4, 8),
    pantsMaterial,
    [0, -0.4, 0]
);

makePart(
    rightLeg,
    new THREE.CapsuleGeometry(0.19, 0.65, 4, 8),
    pantsMaterial,
    [0, -0.4, 0]
);

// Boots

makePart(
    leftLeg,
    new THREE.BoxGeometry(0.36, 0.2, 0.55),
    bootMaterial,
    [0, -0.83, -0.1]
);

makePart(
    rightLeg,
    new THREE.BoxGeometry(0.36, 0.2, 0.55),
    bootMaterial,
    [0, -0.83, -0.1]
);

// Initial player position

player.position.set(
    0,
    terrainHeight(0, 0),
    15
);

/* ==========================================
   GLB ANIMATION SYSTEM
========================================== */

let modelMixer = null;

let glbCharacterLoaded = false;

let modelActions = {};

let activeAction = null;

function playModelAnimation(animationName) {

    if (!modelMixer) return;

    const key = Object.keys(modelActions).find(
        name => name.includes(animationName.toLowerCase())
    );

    if (!key) return;

    const nextAction = modelActions[key];

    if (activeAction === nextAction) return;

    if (activeAction) {
        activeAction.fadeOut(0.2);
    }

    nextAction.reset();
    nextAction.fadeIn(0.2);
    nextAction.play();

    activeAction = nextAction;
}

/* ==========================================
   10. GLB CHARACTER LOADER
========================================== */

const characterLoader = new GLTFLoader();

characterLoader.load(

    './assets/models/character/explorer.glb',

    function (gltf) {

        console.log('GLB BERHASIL DIMUAT');

        
const model = gltf.scene;

// Buat wadah khusus untuk orientasi karakter
const modelWrapper = new THREE.Group();

// Koreksi arah depan model
model.rotation.y = 0;

// Masukkan model ke wrapper
modelWrapper.add(model);

// Hitung ukuran model
model.updateMatrixWorld(true);

const box = new THREE.Box3().setFromObject(model);

const size = box.getSize(new THREE.Vector3());

// Sesuaikan tinggi karakter menjadi 3 unit
const targetHeight = 3;

const scaleFactor = targetHeight / size.y;

model.scale.setScalar(scaleFactor);

model.updateMatrixWorld(true);

// Hitung ulang posisi kaki
const scaledBox = new THREE.Box3().setFromObject(model);

// Posisikan model di atas tanah
model.position.x -= scaledBox.getCenter(new THREE.Vector3()).x;
model.position.y -= scaledBox.min.y;
model.position.z -= scaledBox.getCenter(new THREE.Vector3()).z;

// Aktifkan bayangan
model.traverse(function (child) {
    if (child.isMesh) {
        child.castShadow = true;
        child.receiveShadow = true;
    }
});

// Hapus karakter procedural
player.remove(character);

// Masukkan wrapper ke player
player.add(modelWrapper);


        // Reset sistem animasi
        modelActions = {};

        modelMixer = null;

        activeAction = null;

        // Baca animasi GLB
        if (gltf.animations.length > 0) {

            modelMixer = new THREE.AnimationMixer(model);

            gltf.animations.forEach(function (clip) {

                const key = clip.name.toLowerCase();

                modelActions[key] =
                    modelMixer.clipAction(clip);

                console.log('Animasi tersedia:', clip.name);

            });

            // Mulai animasi Idle
            playModelAnimation('idle');

        } else {

            console.warn(
                'GLB tidak memiliki animasi.'
            );

        }

        console.log('KARAKTER GLB AKTIF');

    },

    function (progress) {

        if (progress.total > 0) {

            console.log(
                'Loading GLB:',
                Math.round(
                    progress.loaded / progress.total * 100
                ) + '%'
            );

        }

    },

    function (error) {

        console.error(
            'GAGAL MEMUAT GLB:',
            error
        );

        glbCharacterLoaded = false;

    }

);


// ==========================================
// 11. THIRD PERSON CAMERA
// ==========================================

const controls = new OrbitControls(
    camera,
    renderer.domElement
);

controls.enableDamping = true;

controls.dampingFactor = 0.07;

controls.enablePan = false;

controls.minDistance = 5;
controls.maxDistance = 16;

controls.minPolarAngle = 0.35;
controls.maxPolarAngle = 1.4;

controls.target.set(0, 2, 15);

camera.position.set(0, 6, 24);

controls.update();

// ==========================================
// 12. MOBILE CONTROLS
// ==========================================

const mobileUI = document.createElement('div');

mobileUI.innerHTML = `
<style>

#mobile-ui {
 position:absolute;
 inset:0;
 pointer-events:none;
 z-index:20;
 font-family:Arial,sans-serif;
}

#joystick-base {
 position:absolute;
 bottom:35px;
 left:25px;
 width:120px;
 height:120px;
 border-radius:50%;
 background:rgba(255,255,255,.16);
 border:2px solid rgba(255,255,255,.35);
 pointer-events:auto;
 touch-action:none;
}

#joystick-knob {
 position:absolute;
 width:48px;
 height:48px;
 left:34px;
 top:34px;
 border-radius:50%;
 background:rgba(255,255,255,.75);
}

#run-button {
 position:absolute;
 bottom:55px;
 right:30px;
 width:72px;
 height:72px;
 border-radius:50%;
 border:2px solid white;
 background:rgba(80,110,60,.75);
 color:white;
 font-weight:bold;
 pointer-events:auto;
 touch-action:none;
}

#game-label {
 position:absolute;
 top:18px;
 left:16px;
 color:white;
 text-shadow:0 2px 5px black;
 font-size:12px;
 letter-spacing:2px;
}

</style>

<div id="mobile-ui">

 <div id="game-label">
 RIMBA KALIMANTAN
 </div>

 <div id="joystick-base">
  <div id="joystick-knob"></div>
 </div>

 <button id="run-button">
 RUN
 </button>

</div>
`;

container.appendChild(mobileUI);

const base = document.getElementById('joystick-base');

const knob = document.getElementById('joystick-knob');

const runButton = document.getElementById('run-button');

let joyX = 0;
let joyY = 0;

let running = false;

let activePointer = null;

base.addEventListener('pointerdown', e => {

    activePointer = e.pointerId;

    base.setPointerCapture(e.pointerId);

    updateJoystick(e);

});

base.addEventListener('pointermove', e => {

    if (e.pointerId === activePointer) {
        updateJoystick(e);
    }

});

function updateJoystick(e) {

    const rect = base.getBoundingClientRect();

    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;

    let dx = e.clientX - cx;
    let dy = e.clientY - cy;

    const max = 38;

    const distance = Math.hypot(dx, dy);

    if (distance > max) {

        dx = dx / distance * max;
        dy = dy / distance * max;

    }

    joyX = dx / max;
    joyY = dy / max;

    knob.style.transform =
        `translate(${dx}px, ${dy}px)`;

}

function releaseJoystick(e) {

    if (e.pointerId !== activePointer) return;

    activePointer = null;

    joyX = 0;
    joyY = 0;

    knob.style.transform = 'translate(0,0)';

}

base.addEventListener('pointerup', releaseJoystick);

base.addEventListener('pointercancel', releaseJoystick);

runButton.addEventListener('pointerdown', e => {

    e.preventDefault();

    running = true;

});

runButton.addEventListener('pointerup', () => {

    running = false;

});

runButton.addEventListener('pointercancel', () => {

    running = false;

});

runButton.addEventListener('pointerleave', () => {

    running = false;

});

// ==========================================
// 13. KEYBOARD
// ==========================================

const keys = {};

window.addEventListener('keydown', e => {

    keys[e.key.toLowerCase()] = true;

});

window.addEventListener('keyup', e => {

    keys[e.key.toLowerCase()] = false;

});

// ==========================================
// 14. PLAYER MOVEMENT
// ==========================================

const clock = new THREE.Clock();

const direction = new THREE.Vector3();

const forward = new THREE.Vector3();

const right = new THREE.Vector3();

const speedWalk = 4;

const speedRun = 8;

let walkCycle = 0;

function updatePlayer(delta) {

    let x = joyX;
    let z = joyY;

    if (keys['w'] || keys['arrowup']) z -= 1;

    if (keys['s'] || keys['arrowdown']) z += 1;

    if (keys['a'] || keys['arrowleft']) x -= 1;

    if (keys['d'] || keys['arrowright']) x += 1;

    const isRunning =
        running || keys['shift'];

    const length = Math.hypot(x, z);

    if (length > 1) {

        x /= length;
        z /= length;

    }

    // Camera relative movement

    camera.getWorldDirection(forward);

    forward.y = 0;

    forward.normalize();

    right.crossVectors(
        forward,
        new THREE.Vector3(0, 1, 0)
    );

    right.normalize();

    direction.set(0, 0, 0);

    direction.addScaledVector(right, x);

    direction.addScaledVector(forward, -z);

    if (direction.lengthSq() > 0.001) {

        direction.normalize();

        const speed = isRunning
            ? speedRun
            : speedWalk;

        // Posisi tujuan gerakan

const moveX = direction.x * speed * delta;
const moveZ = direction.z * speed * delta;

const playerRadius = 0.35;

function isBlocked(testX, testZ) {

    for (const obstacle of obstacles) {

        const dx = testX - obstacle.x;
        const dz = testZ - obstacle.z;

        const minDistance =
            playerRadius + obstacle.radius;

        if (
            dx * dx + dz * dz <
            minDistance * minDistance
        ) {
            return true;
        }
    }

    return false;
}

// Coba bergerak pada kedua sumbu
const nextX = player.position.x + moveX;
const nextZ = player.position.z + moveZ;

if (!isBlocked(nextX, nextZ)) {

    player.position.x = nextX;
    player.position.z = nextZ;

} else {

    // Coba geser horizontal
    if (!isBlocked(nextX, player.position.z)) {
        player.position.x = nextX;
    }

    // Coba geser vertikal
    if (!isBlocked(player.position.x, nextZ)) {
        player.position.z = nextZ;
    }
}


        const angle = Math.atan2(
         direction.x,
         direction.z
        ) + Math.PI;

        player.rotation.y = THREE.MathUtils.lerp(
            player.rotation.y,
            angle,
            Math.min(delta * 10, 1)
        );

        walkCycle += delta * (
            isRunning ? 13 : 8
        );

        if (!glbCharacterLoaded) {

            leftLeg.rotation.x =
                Math.sin(walkCycle) * 0.65;

            rightLeg.rotation.x =
                Math.sin(walkCycle + Math.PI) * 0.65;

            leftArm.rotation.x =
                Math.sin(walkCycle + Math.PI) * 0.5;

            rightArm.rotation.x =
                Math.sin(walkCycle) * 0.5;

        }

        if (glbCharacterLoaded) {

            playModelAnimation(
                isRunning ? 'run' : 'walk'
            );

        }

    } else {

        if (glbCharacterLoaded) {
            playModelAnimation('idle');
        }

        leftLeg.rotation.x *= 0.85;
        rightLeg.rotation.x *= 0.85;

        leftArm.rotation.x *= 0.85;
        rightArm.rotation.x *= 0.85;

    }

    // Terrain height

    const xPos = player.position.x;
    const zPos = player.position.z;

    player.position.y = terrainHeight(
        xPos,
        zPos
    );

    // Keep player inside playable area

    player.position.x = THREE.MathUtils.clamp(
        player.position.x,
        -95,
        95
    );

    player.position.z = THREE.MathUtils.clamp(
        player.position.z,
        -95,
        95
    );

}

// ==========================================
// 15. CAMERA FOLLOW
// ==========================================

const cameraTarget = new THREE.Vector3();

const previousTarget = new THREE.Vector3(
    0, 2, 15
);

function updateCamera() {

    cameraTarget.set(
        player.position.x,
        player.position.y + 2.2,
        player.position.z
    );

    const movement = cameraTarget.clone()
        .sub(previousTarget);

    camera.position.add(movement);

    controls.target.add(movement);

    previousTarget.copy(cameraTarget);

    controls.update();

}

// ==========================================
// 16. ANIMATION
// ==========================================

function animate() {

    requestAnimationFrame(animate);

    const delta = Math.min(
        clock.getDelta(),
        0.05
    );

    // Update GLB animation once per frame

    if (modelMixer) {
        modelMixer.update(delta);
    }

    // Update player

    updatePlayer(delta);

    // Update camera

    updateCamera();

    // Water surface effect

    riverMaterial.roughness =
        0.2 + Math.sin(clock.elapsedTime * 0.7) * 0.03;

    // Render

    renderer.render(scene, camera);

}

// ==========================================
// 17. RESIZE
// ==========================================

window.addEventListener('resize', () => {

    camera.aspect =
        window.innerWidth / window.innerHeight;

    camera.updateProjectionMatrix();

    renderer.setSize(
        window.innerWidth,
        window.innerHeight
    );

    renderer.setPixelRatio(
        Math.min(window.devicePixelRatio, 1.5)
    );

});

// ==========================================
// 18. START GAME
// ==========================================

// Render world immediately.
// Do not wait for GLB loading.

renderer.render(scene, camera);

if (loading) {
    loading.style.display = 'none';
}

animate();

console.log(
    'RIMBA KALIMANTAN - WORLD AND CHARACTER READY'
);
