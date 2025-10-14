import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { Sky } from 'three/addons/objects/Sky.js';
import { GUI } from 'three/addons/libs/lil-gui.module.min.js';
import Stats from 'three/addons/libs/stats.module.js';
import { M3D, FPS } from './utils-module.js';

document.addEventListener("DOMContentLoaded", main);

function main() {
    const scene = M3D.scene;
    const renderer = M3D.renderer;
    const camera = M3D.camera;

    renderer.setPixelRatio(window.devicePixelRatio);
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.setClearColor(0x87ceeb); 

    document.body.appendChild(renderer.domElement);

    // ===== CAMERA =====
    camera.position.set(150, 100, 200);
    M3D.controls = new OrbitControls(camera, renderer.domElement);
    M3D.controls.target.set(0, 30, 0);
    M3D.controls.update();

    // ===== LIGHTS =====
    const hemiLight = new THREE.HemisphereLight(0xffffff, 0x99cc99, 0.9);
    scene.add(hemiLight);

    const sunLight = new THREE.DirectionalLight(0xfff3d1, 1.3);
    sunLight.position.set(120, 180, -100);
    sunLight.castShadow = true;
    sunLight.shadow.mapSize.set(2048, 2048);
    sunLight.shadow.camera.left = -300;
    sunLight.shadow.camera.right = 300;
    sunLight.shadow.camera.top = 300;
    sunLight.shadow.camera.bottom = -300;
    scene.add(sunLight);

    // ===== ท้องฟ้า =====
    const sky = new Sky();
    sky.scale.setScalar(450000);
    scene.add(sky);

    // ===== พื้น =====
    const groundTex = new THREE.TextureLoader().load('textures/grass.jpg');
    groundTex.wrapS = groundTex.wrapT = THREE.RepeatWrapping;
    groundTex.repeat.set(40, 40);

    const ground = new THREE.Mesh(
        new THREE.PlaneGeometry(600, 600),
        new THREE.MeshStandardMaterial({ map: groundTex, color: 0x55aa55 })
    );
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    scene.add(ground);

    // ===== แม่น้ำ =====
    const riverMat = new THREE.MeshPhysicalMaterial({
        color: 0x3399ff,
        transmission: 0.85,
        roughness: 0.03,
        reflectivity: 0.9,
        clearcoat: 1.0,
        clearcoatRoughness: 0.1,
        metalness: 0.1
    });
    const river = new THREE.Mesh(new THREE.PlaneGeometry(700, 60), riverMat);
    river.rotation.x = -Math.PI / 2;
    river.position.set(0, 0.3, 40);
    scene.add(river);

    // ===== ภูเขา =====
    const mountainMat = new THREE.MeshStandardMaterial({ color: 0x8b6f47, roughness: 0.9 });
    const createMountain = (x, y, z, size) => {
        const geo = new THREE.ConeGeometry(size, size * 2, 8);
        const mesh = new THREE.Mesh(geo, mountainMat);
        mesh.position.set(x, y, z);
        mesh.castShadow = true;
        scene.add(mesh);
    };
    createMountain(-220, 80, -160, 90);
    createMountain(0, 100, -200, 110);
    createMountain(180, 75, -180, 80);

    // ===== เมฆ =====
    const cloudMat = new THREE.MeshLambertMaterial({ color: 0xffffff });
    const cloudGeo = new THREE.SphereGeometry(10, 16, 16);
    for (let i = 0; i < 6; i++) {
        const cloud = new THREE.Group();
        for (let j = 0; j < 3; j++) {
            const puff = new THREE.Mesh(cloudGeo, cloudMat);
            puff.position.set(j * 10, Math.random() * 4, Math.random() * 6);
            cloud.add(puff);
        }
        cloud.position.set(-150 + i * 60, 120 + Math.random() * 20, -80 + Math.random() * 100);
        scene.add(cloud);
    }

   // ===== ต้นไม้ =====
const trunkMat = new THREE.MeshStandardMaterial({ color: 0x8b5a2b });
const leafMat = new THREE.MeshStandardMaterial({ color: 0x2ecc71 });

const riverZ = 40;
const riverWidth = 60;
const safeZone = 35;
const houseZone = { x: 130, z: 60, radius: 40 };

const treeSpacing = 30; // ระยะห่างต้นไม้
const treeAreaSize = 200; // ครึ่งหนึ่งของพื้นที่ (-200 ถึง +200)
const startX = -treeAreaSize;
const startZ = -50;
const endZ = 150;

for (let x = startX; x <= treeAreaSize; x += treeSpacing) {
    for (let z = startZ; z <= endZ; z += treeSpacing) {
        // เช็คว่าหลีกเลี่ยงแม่น้ำ + บ้าน
        if (
            Math.abs(z - riverZ) < riverWidth / 2 + safeZone ||
            Math.hypot(x - houseZone.x, z - houseZone.z) < houseZone.radius
        ) {
            continue; 
        }

        const tree = new THREE.Group();
        const trunk = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 2, 12, 8), trunkMat);
        const crown = new THREE.Mesh(new THREE.SphereGeometry(5 + Math.random() * 1.5, 16, 16), leafMat);
        trunk.position.y = 6;
        crown.position.y = 13;
        tree.add(trunk);
        tree.add(crown);
        tree.position.set(x, 0, z);
        tree.castShadow = true;
        scene.add(tree);
    }
}

// ต้นไม้
for (let x = startX; x <= treeAreaSize; x += treeSpacing) {
    for (let z = startZ; z <= endZ; z += treeSpacing) {
        if (
            Math.abs(z - riverZ) < riverWidth / 2 + safeZone ||
            Math.hypot(x - houseZone.x, z - houseZone.z) < houseZone.radius
        ) {
            continue;
        }

        const tree = new THREE.Group();
        const trunk = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 2, 12, 8), trunkMat);
        const crown = new THREE.Mesh(new THREE.SphereGeometry(5 + Math.random() * 1.5, 16, 16), leafMat);
        trunk.position.y = 6;
        crown.position.y = 13;
        tree.add(trunk);
        tree.add(crown);
        tree.position.set(x, 0, z);
        tree.castShadow = true;
        scene.add(tree);
    }
} 


// ===== ต้นไม้ต้นเล็ก =====
const treeGroup = new THREE.Group();
const trunkMat2 = new THREE.MeshStandardMaterial({ color: 0x8b5a2b });
const leafMat2 = new THREE.MeshStandardMaterial({ color: 0x228b22 });

function createTree(x, z) {
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.8, 1, 5, 8), trunkMat2);
    const leaves = new THREE.Mesh(new THREE.SphereGeometry(2.5, 16, 16), leafMat2);
    trunk.position.set(x, 2.5, z);
    leaves.position.set(x, 6.5, z);
    treeGroup.add(trunk, leaves);
}


for (let i = 0; i < 12; i++) {
    const x = -70 + i * 14;
    const z = 120 + Math.random() * 10;
    createTree(x, z);
}

scene.add(treeGroup);

scene.add(treeGroup);

  // ขนาดบ้าน
const houseWidth = 30;
const houseHeight = 30;
const houseDepth = 30;
const houseZ = 100; 

// ตัวบ้าน
const houseGeometry = new THREE.BoxGeometry(houseWidth, houseHeight, houseDepth);
const houseMaterial = new THREE.MeshStandardMaterial({ color: 0xffcc99 });
const house = new THREE.Mesh(houseGeometry, houseMaterial);
house.position.set(0, houseHeight / 2, houseZ);
scene.add(house);

// หลังคาใหญ่ขึ้น
const roofGeometry = new THREE.ConeGeometry(22, 15, 4);
const roofMaterial = new THREE.MeshStandardMaterial({ color: 0x8b0000 });
const roof = new THREE.Mesh(roofGeometry, roofMaterial);
roof.position.set(0, houseHeight + 7.5, houseZ);
roof.rotation.y = Math.PI / 4;
scene.add(roof);

// ประตู
const doorGeometry = new THREE.BoxGeometry(15, 15, 0.5);
const doorMaterial = new THREE.MeshStandardMaterial({ color: 0x654321 });
const door = new THREE.Mesh(doorGeometry, doorMaterial);
door.position.set(0, 4, houseZ + houseDepth / 2 + 0.25);
scene.add(door);

// หน้าต่าง
function createWindow(x, y, z) {
    const windowGeometry = new THREE.BoxGeometry(10, 5, 0.9);
    const windowMaterial = new THREE.MeshStandardMaterial({ color: 0x87ceeb });
    const windowMesh = new THREE.Mesh(windowGeometry, windowMaterial);
    windowMesh.position.set(x, y, z);
    scene.add(windowMesh);
}

createWindow(-6, 15, houseZ + houseDepth / 2 + 0.25);
createWindow(6, 15, houseZ + houseDepth / 2 + 0.25);


   // ===== นาข้าว =====
const fieldMat = new THREE.MeshStandardMaterial({ color: 0x99cc66 });
const riceField = new THREE.Mesh(
    new THREE.PlaneGeometry(220, 120),
    fieldMat
);
riceField.rotation.x = -Math.PI / 2;
// ขยับไปทางขวา (เพิ่มค่า x)
riceField.position.set(120, 0.1, 190);
riceField.receiveShadow = true;
scene.add(riceField);

// ===== ต้นข้าว =====
const riceGroup = new THREE.Group();
const stalkMat = new THREE.MeshStandardMaterial({ color: 0x6b8e23 });
const topMat = new THREE.MeshStandardMaterial({ color: 0xccff33 });

const stalkGeo = new THREE.CylinderGeometry(0.12, 0.18, 3, 6);
const topGeo = new THREE.ConeGeometry(0.4, 1.2, 6);

const rows = 25;
const cols = 35;
const spacingX = 6;
const spacingZ = 5;

for (let i = 0; i < rows; i++) {
    for (let j = 0; j < cols; j++) {
        const rice = new THREE.Group();

        const stalk = new THREE.Mesh(stalkGeo, stalkMat);
        const top = new THREE.Mesh(topGeo, topMat);
        stalk.position.y = 1.5;
        top.position.y = 3;

        rice.add(stalk);
        rice.add(top);

        // ขยับตำแหน่งไปทางขวา (เพิ่ม offsetX)
        const offsetX = 120;
        const x = offsetX - cols * spacingX / 2 + j * spacingX + (Math.random() - 0.5) * 0.3;
        const z = 130 + i * spacingZ + (Math.random() - 0.5) * 0.3;
        rice.position.set(x, 0, z);
        rice.rotation.y = Math.random() * 0.4 - 0.2;

        rice.castShadow = true;
        riceGroup.add(rice);
    }
}
scene.add(riceGroup);


// ===== นาข้าว 2 =====
function createField(centerX, centerZ, w = 100, d = 80) {
    const geom = new THREE.PlaneGeometry(w, d);
    const mesh = new THREE.Mesh(geom, fieldMat);
    mesh.rotation.x = -Math.PI / 2;
    mesh.position.set(centerX, 0.1, centerZ);
    mesh.receiveShadow = true;
    scene.add(mesh);
    return mesh;
}

// ฟังก์ชันเติมต้นข้าว
function populateRice(centerX, centerZ, cols = 35, rows = 25, spacingX = 2, spacingZ = 2, offsetX = 0, offsetZ = 0) {
    const stalkMat = new THREE.MeshStandardMaterial({ color: 0x6b8e23 });
    const topMat = new THREE.MeshStandardMaterial({ color: 0xccff33 });
    const stalkGeo = new THREE.CylinderGeometry(0.12, 0.18, 3, 6);
    const topGeo = new THREE.ConeGeometry(0.4, 1.2, 6);

    const startX = centerX - (cols * spacingX) / 2 + offsetX;
    const startZ = centerZ - (rows * spacingZ) / 2 + offsetZ;

    for (let i = 0; i < rows; i++) {
        for (let j = 0; j < cols; j++) {
            const rice = new THREE.Group();
            const stalk = new THREE.Mesh(stalkGeo, stalkMat);
            const top = new THREE.Mesh(topGeo, topMat);
            stalk.position.y = 1.5;
            top.position.y = 3;
            rice.add(stalk, top);

            const x = startX + j * spacingX + (Math.random() - 0.5) * 0.3;
            const z = startZ + i * spacingZ + (Math.random() - 0.5) * 0.3;
            rice.position.set(x, 0, z);
            rice.rotation.y = Math.random() * 0.4 - 0.2;
            rice.castShadow = true;
            scene.add(rice);
        }
    }
}

createField(-150,190, 250, 120);        
populateRice(-150, 190, 100, 50, 2.5, 2.3);

    // ===== ดวงอาทิตย์ =====
    const sun = new THREE.Mesh(
        new THREE.SphereGeometry(15, 32, 32),
        new THREE.MeshBasicMaterial({ color: 0xffd700 })
    );
    sun.position.set(150, 200, -300);
    scene.add(sun);

	
    // ===== STATS =====
    const stats = new Stats();
    document.body.appendChild(stats.dom);
    const gui = new GUI();

    // ===== ANIMATION =====
    function animate() {
        requestAnimationFrame(animate);
        sun.position.y = 200 * Math.sin(Date.now() * 0.0002) + 220;
        M3D.controls.update();
        stats.update();
        FPS.update();
        renderer.render(scene, camera);
    }
    animate();
}
