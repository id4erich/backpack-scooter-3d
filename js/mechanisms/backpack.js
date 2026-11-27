/* =========================================================================
   Mechanism: backpack scooter (concept, 2018 sketches + motion study videos).
   A wheel module under the backpack switches between three modes:
     backpack : deck folded up against the bag's back, wheels lying flat under the bag
     kick     : deck flat on the far side from the bag, wheels standing inline (along X)
     carrier  : deck folded up again, wheels standing and turned 90 deg (side by side)
   Three joints do it:
     1. Fold joint: a 1:1 spur gear pair. The deck rides on one shaft, the wheel
        brackets on the other, so they turn 90 degrees in opposite directions.
     2. Clutch: the wheel-shaft gear slides out of mesh, so the deck can fold up
        alone while the wheels keep standing (needed for carrier mode).
     3. Swivel joint: each wheel turns 90 degrees about its own vertical axis,
        held at 0 or 90 degrees by a spring lock pin.
   Driver variable theta = one demo cycle in degrees (360):
     unfold to kick + ride, go to carrier + pull, back to kick, fold to backpack + carry.
   Axes: X along the shafts, Y up, Z towards the bag (deck opens to -Z).
   Dimensions, clutch, lock pin and handle are concept assumptions: 1 unit = 10 cm.
   ========================================================================= */
import { HUES, D2R, clamp01, smooth } from '../kit.js';

// ---------- geometry (scene units, 1 = 10 cm) ----------
const ARM = 0.75;          // wheel shaft to wheel centre
const TYRE_R = 0.38, TYRE_T = 0.13;   // torus: centre radius, tube radius
const WHEEL_R = TYRE_R + TYRE_T;      // 0.51 outer radius
const ZW = 0.3;            // wheel shaft sits 0.3 towards the bag from the deck shaft
const WHEEL_X = [-1.15, 1.15];
const GEAR_X = -2.0;
const CLUTCH_SLIDE = 0.15; // how far the wheel-shaft gear slides out of mesh
const BAG = { w: 3.2, h: 4.2, z0: 0.15, z1: 1.82, y0: 0.2 };   // sits over the wheels
const POLE_Z = -0.12, POLE_Y0 = 1.62;
const POLE_EXT = 1.2;      // how far the handle pulls out
const TILT = -18;          // carrier lean, degrees (top goes back towards the handle)

// ---------- schedule (cycle degrees) ----------
// P1  0- 90  unfold 0-50 (gears together), ride 52-90
// P2 90-210  pin out 92-99, swivel 99-132, pin in 132-139, clutch out 141-149,
//            deck up alone 151-181, lean 183-193, pull 193-210
// P3 210-300 stand 210-220, deck down 222-252, clutch in 254-262,
//            pin out 264-270, swivel back 270-290, pin in 290-297
// P4 300-360 fold 300-340 (gears together), carry 340-360
const BOUNDS = [0, 90, 210, 300];
const wheelFold = (p) => (p < 150 ? 1 - smooth(0, 50, p) : smooth(300, 340, p));   // 1 = wheels lying flat
const deckFold = (p) => wheelFold(p) + smooth(151, 181, p) * (1 - smooth(222, 252, p));   // 1 = deck standing up
const clutch = (p) => smooth(141, 149, p) * (1 - smooth(254, 262, p));      // 1 = gears apart
const swivel = (p) => smooth(99, 132, p) * (1 - smooth(270, 290, p));
const pinLift = (p) => smooth(92, 99, p) * (1 - smooth(132, 139, p)) + smooth(264, 270, p) * (1 - smooth(290, 297, p));
const lean = (p) => smooth(183, 193, p) * (1 - smooth(210, 220, p));
const RIDE = [[52, 90]], PULL = [[193, 210]];
const ROLLS = [...RIDE, ...PULL];
const ROLL_TOTAL = ROLLS.reduce((a, [x, y]) => a + y - x, 0);
const rolled = (p) => ROLLS.reduce((a, [x, y]) => a + Math.min(Math.max(p - x, 0), y - x), 0);
const SPIN_TURNS = 5;      // whole turns per cycle, so the timing marks line up at the wrap
// when each joint is working (for the phase-colour glow)
const GEAR_A_WORK = [[0, 50], [151, 181], [222, 252], [300, 340]];
const GEAR_B_WORK = [[0, 50], [141, 149], [254, 262], [300, 340]];
const LOCK_WORK = [[92, 139], [264, 297]];
const bump = (p, list) => list.reduce((o, [a, b]) => (p >= a && p <= b ? Math.max(o, Math.sin(Math.PI * clamp01((p - a) / (b - a)))) : o), 0);

const mode = (p) => {
  const w = wheelFold(p), d = deckFold(p), s = swivel(p);
  if (w > 0.995 && d > 0.995) return '백팩';
  if (w < 0.005 && d > 0.995 && s > 0.995) return { text: '캐리어', cls: 'on' };
  if (w < 0.005 && d < 0.005 && s < 0.005) return { text: '킥보드', cls: 'on' };
  return { text: '전환 중', cls: 'hot' };
};

const PHASE_COLORS = [HUES.blue, HUES.ochre, HUES.red, HUES.grey];

export default {
  id: 'backpack',
  meta: {
    pageTitle: '백팩 킥보드 작동 원리',
    fig: 'Fig. 01',
    caption: '백팩 킥보드 · 1:1 기어 접이 · 클러치 · 90° 회전 바퀴 · 컨셉',
    title: '<em>킥보드</em>가 되는 백팩',
    lede: '가방 바닥의 바퀴 모듈 하나가 기어 한 쌍, 클러치, 회전 마운트로 백팩, 킥보드, 캐리어 세 모드를 오갑니다. 치수, 잠금핀, 클러치, 핸들은 컨셉 가정입니다.',
    titleBlock: { title: '백팩 킥보드', dwg: 'BPK-CN-002', scale: '1:5' },
    alt: '백팩 킥보드 바퀴 모듈이 백팩, 킥보드, 캐리어 모드로 바뀌는 인터랙티브 3D 도면',
    layout: 'sheet',
  },
  cycle: 360,
  start: 60,
  phases: [
    { name: '펼치기', nick: '타기', list: '펼치기', short: '펼치기', key: '백팩 → 킥보드', color: PHASE_COLORS[0],
      text: '발판을 내리면 발판 축의 기어가 돌고, 맞물린 기어가 바퀴 축을 반대 방향으로 똑같이 돌립니다. 가방 밑에 누워 있던 바퀴가 일어서고 핸들이 늘어납니다. 가방은 바퀴 위에 그대로 있고, 반대편으로 펼쳐진 발판에 발을 올린 채 핸들을 잡고 달립니다.' },
    { name: '캐리어로', nick: '끌기', list: '캐리어로', short: '캐리어로', key: '킥보드 → 캐리어', color: PHASE_COLORS[1],
      text: '잠금핀을 빼고 바퀴 마운트를 90° 돌린 뒤 다시 잠가서 두 바퀴를 좌우로 나란히 세웁니다. 클러치로 기어를 떼어 내면 바퀴는 선 채로 발판만 접어 올릴 수 있어서, 발판이 가방 옆면에 붙습니다. 이제 가방을 뒤로 기울여 캐리어처럼 끕니다.' },
    { name: '킥보드로', nick: '복귀', list: '킥보드로', short: '킥보드로', key: '캐리어 → 킥보드', color: PHASE_COLORS[2],
      text: '가방을 세우고 발판을 내린 다음 클러치를 놓아 기어를 다시 맞물립니다. 핀을 빼고 바퀴를 반대로 90° 돌리면 핀이 처음 구멍에 걸려 인라인 킥보드로 돌아옵니다.' },
    { name: '접기', nick: '메기', list: '접기', short: '접기', key: '킥보드 → 백팩', color: PHASE_COLORS[3],
      text: '발판을 들어 올리면 맞물린 기어가 바퀴를 반대로 돌려 가방 밑에 납작하게 눕힙니다. 발판은 가방 옆면에 붙고 핸들이 줄어들어 그대로 메고 다닐 수 있습니다. 캐리어에서 백팩으로 갈 때도 킥보드 상태를 한 번 거칩니다.' },
  ],
  bounds: () => BOUNDS,
  instances: { count: 1, label: '바퀴 모듈', short: '모듈', offset: [0] },
  driver: {
    inputLabel: '조작 속도',
    inputHint: '네 단계를 한 바퀴 도는 빠르기입니다.',
    input: 0.4,
    target: (x) => 3 + 17 * x,                    // demo cycles per minute
    inputFormat: (x) => `${Math.round(3 + 17 * x)}회/분`,
    inertia: 2,
    degPerSec: (cpm) => (cpm / 60) * 360,
  },
  speeds: [4, 2, 1],
  speed: 2,
  gauge: { max: 90, minor: 5, major: 15, label: '발판 · 각도', unit: '°',
    value: (s) => deckFold(s.phi[0]) * 90, readout: (v) => Math.round(v) },
  plot: { label: '모드 지도: 발판 접힘과 바퀴 회전', x: (phi) => deckFold(phi), y: (phi) => swivel(phi) * 90,
    yUnit: '°', xTicks: ['펼침', '발판 접힘', '접힘'], yMin: 90 },
  chart: { label: '전환 차트', note: '드래그해서 한 사이클을 훑어보세요. 눈금은 잠금핀과 클러치가 움직이는 순간입니다.',
    markers: [95, 135, 145, 258, 267, 293].map((at) => ({ at, kind: 'tick' })) },
  layers: [{ key: 'bag', label: '가방', on: true }, { key: 'ground', label: '바닥', on: true }],
  view: { target: [0, 2.6, 0.1], dir: [-3, 3.0, 7], radius: 4.5, radiusFigure: 4.5, radiusCompact: 5.3, minDist: 6, maxDist: 40,
    box: [[-2.4, 0, -2.6], [2.1, 7.2, 2.3]] },
  compactCallouts: [3, 6, 9, 10],

  build(kit, { state }) {
    const { THREE, part, ghost, toon, ghostLine, xCyl, markLine, gearGeometry, scene, INK } = kit;
    const M = kit.M;
    const root = new THREE.Group();
    scene.add(root);
    const zCyl = (r, len, seg = 32) => new THREE.CylinderGeometry(r, r, len, seg).rotateX(Math.PI / 2);
    const line = (pts, mat) => new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts.map((p) => new THREE.Vector3(...p))), mat);

    /* ---------- floor and travel arrows (fixed to the world) ---------- */
    const groundGroup = new THREE.Group();
    root.add(groundGroup);
    const floor = line([[-3.4, 0, -2.4], [3.0, 0, -2.4], [3.0, 0, 3.6], [-3.4, 0, 3.6], [-3.4, 0, -2.4]], ghostLine);
    floor.computeLineDistances();
    groundGroup.add(floor);
    const arrow = (from, to) => {
      const mat = new THREE.LineBasicMaterial({ color: INK, transparent: true, opacity: 0 });
      const a = new THREE.Vector3(...from), b = new THREE.Vector3(...to);
      const d = b.clone().sub(a).normalize(), side = new THREE.Vector3(-d.z, 0, d.x).multiplyScalar(0.22);
      const back = b.clone().addScaledVector(d, -0.35);
      const g = new THREE.Group();
      g.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints([a, b]), mat));
      g.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints([back.clone().add(side), b, back.clone().sub(side)]), mat));
      g.position.y = 0.01;
      groundGroup.add(g);
      return mat;
    };
    const rideArrow = arrow([-1.0, 0, 2.6], [1.4, 0, 2.6]);        // kick: rolls along the shafts
    const pullArrow = arrow([2.6, 0, 1.6], [2.6, 0, -1.8]);          // carrier: pulled towards the handle side

    /* ---------- vehicle: everything that leans in carrier mode ---------- */
    const tiltPivot = new THREE.Group();          // sits on the wheels' floor contact line
    tiltPivot.position.set(0, 0, ZW);
    root.add(tiltPivot);
    const vehicle = new THREE.Group();            // origin = deck shaft axis
    tiltPivot.add(vehicle);

    // backpack over the wheels: hidden-line ghost so the module stays visible
    const bagGroup = new THREE.Group();
    vehicle.add(bagGroup);
    const bagD = BAG.z1 - BAG.z0;
    const bag = ghost(new THREE.BoxGeometry(BAG.w, BAG.h, bagD));
    bag.position.set(0, BAG.y0 + BAG.h / 2, (BAG.z0 + BAG.z1) / 2);
    bagGroup.add(bag);
    const pocket = ghost(new THREE.BoxGeometry(2.4, 1.5, 0.38));
    pocket.position.set(0, BAG.y0 + 1.25, BAG.z1 + 0.19);
    bagGroup.add(pocket);
    const topLoop = ghost(new THREE.TorusGeometry(0.32, 0.04, 6, 24, Math.PI));
    topLoop.position.set(0, BAG.y0 + BAG.h, (BAG.z0 + BAG.z1) / 2);
    bagGroup.add(topLoop);

    // telescopic T handle on the deck side of the bag, above the folded deck
    const POLE_TOP = BAG.y0 + BAG.h + 0.12;
    const outer = part(new THREE.CylinderGeometry(0.065, 0.065, POLE_TOP - POLE_Y0, 18), M.dark);
    outer.position.set(0, (POLE_Y0 + POLE_TOP) / 2, POLE_Z);
    vehicle.add(outer);
    [POLE_Y0 + 0.2, POLE_TOP - 0.25].forEach((y) => {   // brackets to the bag
      const br = part(new THREE.BoxGeometry(0.16, 0.08, BAG.z0 - POLE_Z), M.dark);
      br.position.set(0, y, (POLE_Z + BAG.z0) / 2);
      vehicle.add(br);
    });
    const inner = new THREE.Group();
    vehicle.add(inner);
    const innerLen = 2.6;
    const innerTube = part(new THREE.CylinderGeometry(0.045, 0.045, innerLen, 16), M.steel);
    innerTube.position.y = -innerLen / 2;
    inner.add(innerTube);
    const tbar = part(xCyl(0.05, 1.1, 16), M.steel);
    inner.add(tbar);
    [-0.4, 0.4].forEach((x) => { const g = part(xCyl(0.08, 0.3, 18), M.rubber); g.position.x = x; inner.add(g); });

    // frame side plates hold both shafts under the bag
    const plates = [-1.8, 1.72].map((x) => {
      const p = part(new THREE.BoxGeometry(0.08, 0.34, 0.62), M.dark);
      p.position.set(x, 0.05, ZW / 2);
      vehicle.add(p);
      return p;
    });
    const stopper = part(new THREE.BoxGeometry(0.1, 0.1, 0.12), M.dark);   // deck stop, both ends of the fold
    stopper.position.set(-1.72, 0.17, -0.12);
    vehicle.add(stopper);

    // the two shafts
    const deckShaft = part(xCyl(0.06, 4.1, 18), M.steel);
    deckShaft.position.x = -0.15;
    vehicle.add(deckShaft);
    const wheelShaft = part(xCyl(0.055, 4.2, 18), M.steel);
    wheelShaft.position.set(-0.2, 0, ZW);
    vehicle.add(wheelShaft);

    // 1:1 spur gear pair; gear B slides on its shaft (clutch)
    const gearMatA = toon('#c3ccd8'), gearMatB = toon('#c3ccd8');
    const gearGeo = gearGeometry(0.165, 12, 0.09, 0.06, 0.04);
    const gearA = new THREE.Group(), gearB = new THREE.Group(), gearBSpin = new THREE.Group();
    gearA.position.set(GEAR_X, 0, 0);
    gearB.position.set(GEAR_X, 0, ZW);
    gearA.add(part(gearGeo, gearMatA));
    gearBSpin.add(part(gearGeo, gearMatB));
    gearB.add(gearBSpin);
    [gearA, gearBSpin].forEach((g) => { const m = markLine(0.07, 0.05); m.position.x = -0.05; g.add(m); });
    vehicle.add(gearA, gearB);
    const collar = part(xCyl(0.085, 0.07, 20), M.dark);   // clutch collar the shift lever pushes
    collar.position.x = 0.1;
    gearB.add(collar);
    const lever = part(new THREE.BoxGeometry(0.05, 0.36, 0.05), M.dark);
    lever.position.set(0.1, 0.24, 0);
    gearB.add(lever);
    const GEAR_PHASE = Math.PI / 12;              // half a tooth, so the teeth interlock

    // deck: hinged on the deck shaft, opens away from the bag (-Z)
    const deckGroup = new THREE.Group();
    vehicle.add(deckGroup);
    const deck = part(new THREE.BoxGeometry(3.5, 0.06, 1.42), M.alloy);
    deck.position.set(-0.05, 0, -0.06 - 0.71);
    deckGroup.add(deck);
    [-1.2, 0, 1.2].forEach((x) => { const k = part(xCyl(0.085, 0.3, 18), M.steel); k.position.x = x; deckGroup.add(k); });   // hinge knuckles
    const grip = [];
    for (let k = 0; k < 7; k++) { const x = -1.35 + k * 0.45; grip.push([x, 0.032, -0.25], [x, 0.032, -1.3]); }
    deckGroup.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(grip.map((p) => new THREE.Vector3(...p))),
      new THREE.LineBasicMaterial({ color: INK, transparent: true, opacity: 0.25 })));

    // wheel units: fold arm -> lock plate + pin -> swivel mount -> fork -> wheel
    const lockMats = [];
    const units = WHEEL_X.map((x) => {
      const foldG = new THREE.Group();
      foldG.position.set(x, 0, ZW);
      vehicle.add(foldG);
      foldG.add(part(xCyl(0.095, 0.2, 20), M.dark));          // sleeve clamped to the wheel shaft
      const post = part(new THREE.BoxGeometry(0.1, 0.17, 0.1), M.dark);
      post.position.y = -0.09;
      foldG.add(post);
      const lockMat = toon('#c3ccd8');
      lockMats.push(lockMat);
      const plate = part(new THREE.CylinderGeometry(0.24, 0.24, 0.04, 32), lockMat);   // lock plate, fixed to the arm
      plate.position.y = -0.19;
      foldG.add(plate);
      const pin = new THREE.Group();               // spring lock pin with a pull knob
      pin.position.set(0.15, 0, 0);
      foldG.add(pin);
      pin.add(part(new THREE.CylinderGeometry(0.03, 0.03, 0.24, 12), M.steel));
      const knob = part(new THREE.SphereGeometry(0.055, 14, 10), M.ceramic);
      knob.position.y = 0.13;
      pin.add(knob);

      const swivelG = new THREE.Group();
      swivelG.position.y = -0.24;
      foldG.add(swivelG);
      const disk = part(new THREE.CylinderGeometry(0.24, 0.24, 0.05, 32), lockMat);  // swivel disk with two pin holes
      disk.position.y = -0.03;
      swivelG.add(disk);
      const holeMat = new THREE.LineBasicMaterial({ color: INK });
      [[0.15, 0], [0, 0.15]].forEach(([hx, hz]) => {   // hole for 0 deg (inline) and for 90 deg (side by side)
        const ring = kit.inkRing(0.035, 0, holeMat, 16);
        ring.position.set(hx, 0, hz);
        swivelG.add(ring);
      });
      const bridge = part(new THREE.BoxGeometry(0.1, 0.05, 0.52), M.steel);
      bridge.position.y = -0.08;
      swivelG.add(bridge);
      [-0.23, 0.23].forEach((z) => { const leg = part(new THREE.BoxGeometry(0.06, 0.46, 0.04), M.steel); leg.position.set(0, -0.31, z); swivelG.add(leg); });
      const axle = part(zCyl(0.03, 0.52, 12), M.steel);
      axle.position.y = -(ARM - 0.24);
      swivelG.add(axle);
      const wheel = new THREE.Group();
      wheel.position.y = -(ARM - 0.24);
      swivelG.add(wheel);
      wheel.add(part(new THREE.TorusGeometry(TYRE_R, TYRE_T, 16, 56), M.rubber, { edges: false }));
      wheel.add(part(zCyl(0.27, 0.16, 36), M.alloy));
      wheel.add(part(zCyl(0.07, 0.24, 16), M.steel));
      [0.085, -0.085].forEach((z) => { const m = markLine(0.13, 0.1); m.position.z = z; wheel.add(m); });
      return { foldG, swivelG, pin, wheel, disk };
    });

    /* ---------- pose: everything from the cycle angle ---------- */
    const tmp = new THREE.Color(), steel = new THREE.Color('#c3ccd8');
    const PHASE_C = PHASE_COLORS.map((c) => new THREE.Color(c));
    const phaseColor = (p) => { let k = 0; BOUNDS.forEach((b, j) => { if (p >= b) k = j; }); return PHASE_C[k]; };
    const glow = (mat, p, list) => mat.color.copy(tmp.copy(steel).lerp(phaseColor(p), 0.75 * bump(p, list)));
    function pose(theta, dt, s) {
      const p = s.phi[0];
      const w = wheelFold(p), d = deckFold(p), c = clutch(p), sw = swivel(p), pin = pinLift(p), tl = lean(p);
      const aw = w * Math.PI / 2, ad = d * Math.PI / 2;

      // the unit rests on whatever is lowest: wheels standing, or wheels lying flat
      vehicle.position.set(0, (ARM + WHEEL_R) * Math.cos(aw) + TYRE_T * Math.sin(aw), -ZW);
      tiltPivot.rotation.x = TILT * D2R * tl;

      // 1:1 gears: deck and wheel brackets turn the same amount, opposite ways, while meshed
      deckGroup.rotation.x = ad;
      gearA.rotation.x = ad;
      gearBSpin.rotation.x = -aw + GEAR_PHASE;
      gearB.position.x = GEAR_X - CLUTCH_SLIDE * c;
      const spin = rolled(p) / ROLL_TOTAL * SPIN_TURNS * Math.PI * 2;
      units.forEach((u) => {
        u.foldG.rotation.x = -aw;
        u.swivelG.rotation.y = sw * Math.PI / 2;
        u.pin.position.y = -0.2 + 0.17 * pin;
        u.wheel.rotation.z = -spin;
      });

      // handle is out whenever the wheels stand (kick and carrier)
      inner.position.set(0, POLE_TOP + 0.02 + POLE_EXT * (1 - w), POLE_Z);

      // the joint that is working glows in its phase colour
      glow(gearMatA, p, GEAR_A_WORK);
      glow(gearMatB, p, GEAR_B_WORK);
      lockMats.forEach((m) => glow(m, p, LOCK_WORK));

      // travel arrows only while it rolls
      const fade = (list) => list.reduce((o, [x, y]) => Math.max(o, smooth(x, x + 4, p) * (1 - smooth(y - 4, y, p))), 0);
      rideArrow.opacity = 0.8 * fade(RIDE);
      pullArrow.opacity = 0.8 * fade(PULL);
    }

    return {
      root,
      pose,
      setLayer(key, on) {
        if (key === 'bag') bagGroup.visible = on;
        if (key === 'ground') groundGroup.visible = on;
      },
      callouts: [
        { n: 1, name: '백팩', at: (v) => vehicle.localToWorld(v.set(BAG.w / 2, BAG.y0 + BAG.h * 0.75, BAG.z0)) },
        { n: 2, name: 'T 핸들', at: (v) => inner.localToWorld(v.set(0.45, 0, 0)) },
        { n: 3, name: '발판', at: (v) => deckGroup.localToWorld(v.set(1.25, 0.03, -1.0)) },
        { n: 4, name: '발판 축', at: (v) => vehicle.localToWorld(v.set(0.55, 0.05, 0)) },
        { n: 5, name: '바퀴 축', at: (v) => vehicle.localToWorld(v.set(-0.4, 0, ZW + 0.05)) },
        { n: 6, name: '1:1 기어 쌍', at: (v) => vehicle.localToWorld(v.set(GEAR_X - 0.05, 0.12, ZW / 2)) },
        { n: 7, name: '스토퍼', at: (v) => stopper.localToWorld(v.set(0, 0.05, 0)) },
        { n: 8, name: '회전 마운트', at: (v) => units[1].disk.localToWorld(v.set(-0.22, 0, 0)) },
        { n: 9, name: '잠금핀', at: (v) => units[1].pin.localToWorld(v.set(0, 0.13, 0)) },
        { n: 10, name: '바퀴', at: (v) => units[0].wheel.localToWorld(v.set(0, -TYRE_R - TYRE_T * 0.6, 0.06)) },
        { n: 11, name: '프레임', at: (v) => plates[1].localToWorld(v.set(0.04, 0.1, 0.2)) },
        { n: 12, name: '클러치', at: (v) => lever.localToWorld(v.set(0, 0.18, 0)) },
      ],
      readouts: [
        { label: '모드', value: ({ phi }) => mode(phi) },
        { label: '발판', value: ({ phi }) => { const a = Math.round(deckFold(phi) * 90); return a === 0 ? '펼침 0°' : a === 90 ? '가방 옆에 붙음 90°' : `${a}° 접는 중`; } },
        { label: '바퀴', value: ({ phi }) => {
          if (wheelFold(phi) > 0.995) return '가방 밑에 누움';
          const a = Math.round(swivel(phi) * 90);
          return a === 0 ? '앞뒤 일렬 0°' : a === 90 ? '좌우 나란히 90°' : `${a}° 회전 중`;
        } },
        { label: '기어 · 잠금핀', value: ({ phi }) => {
          const gear = clutch(phi) > 0.03 ? '기어 분리' : '기어 맞물림';
          const pin = pinLift(phi) > 0.03 ? '핀 빠짐' : '핀 잠김';
          return { text: `${gear} · ${pin}`, cls: clutch(phi) > 0.03 || pinLift(phi) > 0.03 ? 'hot' : 'on' };
        } },
      ],
    };
  },
};
