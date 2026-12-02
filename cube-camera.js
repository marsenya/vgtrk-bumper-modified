// Calibrated perspective camera. Rows 6–20 contain a rotation and a translation.
const cubeFocalLength = 410.0;
const cubeCameraTrack = [
  [0.57007744,0.01145118,-0.82151116,0.01519154,0.999585,0.02447536,0.8214505,-0.02643287,0.56966689,-0.06083331,-0.04551512,2.3432318],
  [0.76054547,0.00207618,-0.64928136,-0.00844478,0.99994193,-0.00669445,0.64922976,0.01057448,0.76051884,-0.05671949,-0.03486601,3.00048544],
  [0.88921119,0.00036493,-0.4574968,-0.00022184,0.99999991,0.00036649,0.45749689,-0.00022439,0.88921119,-0.04736564,-0.04024026,3.87117895],
  [0.96950967,-0.00182434,-0.24504624,-0.00046037,0.99995696,-0.00926597,0.2450526,0.00909625,0.96946711,-0.0441225,-0.04695725,4.97524859],
  [0.9999975,-0.00035164,-0.00220813,0.00034676,0.9999975,-0.00220846,0.0022089,0.00220769,0.99999512,-0.03238175,-0.04683214,6.28082637],
  [0.98101886,0.00101379,0.19390967,0.00165818,0.99990591,-0.01361666,-0.19390523,0.01367974,0.98092488,-0.05563402,-0.05787195,8.15364682],
  [0.91146193,-0.00095261,0.41138332,0.00405372,0.99996957,-0.00666588,-0.41136445,0.00774333,0.91143806,-0.05528124,-0.07793431,10.03640922],
  [0.76318539,-0.00544162,0.64615667,0.00036708,0.99996803,0.00798769,-0.64617948,-0.0058589,0.76316299,-0.05336466,-0.05691619,12.54561848],
  [0.60679763,-0.00834111,0.79481259,0.00835123,0.99995665,0.00411825,-0.79481249,0.00413872,0.60684099,-0.06522664,-0.09791966,15.6803677],
  [0.42936178,-1.169e-05,0.90313258,0.00040801,0.9999999,-0.00018103,-0.90313249,0.00044621,0.42936175,-0.07982954,-0.09538651,18.40149654],
  [0.26613401,0.00070028,0.96393579,-0.00054276,0.99999969,-0.00057663,-0.96393589,-0.00036972,0.26613431,-0.05276681,-0.10074239,21.21452275],
  [0.15924603,0.00019547,0.98723891,0.00122252,0.99999917,-0.0003952,-0.98723817,0.00126985,0.15924566,-0.04673003,-0.10997623,24.73422479],
  [0.06857614,7.79e-05,0.99764588,0.00082945,0.99999965,-0.00013509,-0.99764554,0.00083676,0.06857606,-0.03311531,-0.11904567,27.51813138],
  [-0.00014774,-3e-07,0.99999999,7.231e-05,1.0,3.1e-07,-0.99999999,7.231e-05,-0.00014774,-0.02101705,-0.1107561,29.32249784],
  [-0.0001685,-3.4e-07,0.99999999,7.089e-05,1.0,3.5e-07,-0.99999998,7.089e-05,-0.0001685,-0.02505183,-0.11314078,29.94344867],
];

// Each face is defined in a single object coordinate system. Its local
// horizontal and vertical axes also carry the artwork and its relief.
const cubeSurfaceAxes = [
  [0,0,-1, 1,0,0, 0,1,0],
  [-1,0,0, 0,0,-1, 0,1,0],
  [1,0,0, 0,0,1, 0,1,0],
  [0,0,1, -1,0,0, 0,1,0],
  [0,-1,0, 1,0,0, 0,0,-1],
  [0,1,0, 1,0,0, 0,0,1],
];
const firstCameraFrame = 6;
// Lens registration shared by every visible surface and the extruded relief.
const cubeSensorMatch = [
  [1.008342,1.0,-0.763534,0.0],
  [1.010703,1.011802,-1.211476,0.0],
  [1.006192,1.031195,-0.838007,-2.576494],
  [1.005859,1.02837,-0.646397,-2.294783],
  [1.020764,1.014535,-3.420477,-1.188377],
  [1.022181,1.046364,-2.802238,-4.262727],
  [0.991869,1.026977,1.63972,-1.762481],
  [0.990474,1.029707,1.579124,-2.829268],
  [1.015963,1.059441,-2.530183,-4.688634],
  [1.019886,1.031752,-3.150229,-2.423723],
  [1.006127,1.007373,-1.192676,-0.431314],
  [1.023097,1.025842,-3.754602,-2.058713],
  [1.018316,1.019333,-2.922895,-1.559556],
  [1.020714,1.020964,-3.307381,-1.853554],
  [1.02122,1.01061,-3.388049,-1.011463],
];
const bevelSize = .025;
// Refracted bounds and the turning ridge of the inner body in the lens grid.
// Only frames where its contour separates visually from the shell are keyed.
const innerOpticalWindow = {
  7:[76,24,233,146,140],
  8:[92,36,220,135,154],
  9:[123,45.5,208.5,125.5,142],
  10:[126.5,54,192,119.8],
  11:[129,61,183,113.4,177.5],
  12:[132,66,182.5,108.5,167.5],
  13:[136.7,71.8,179,104.5,159.5],
};
const faceCornersUV = [[0,0],[1,0],[1,1],[0,1]];
const sceneCache = new Map();

function refractInnerFaces(faces, window) {
  if (!window) return [];
  const points = faces.flatMap(face=>face.innerPoints);
  const minX = Math.min(...points.map(p=>p[0]));
  const maxX = Math.max(...points.map(p=>p[0]));
  const minY = Math.min(...points.map(p=>p[1]));
  const maxY = Math.max(...points.map(p=>p[1]));
  const [left,top,right,bottom,crease] = window;
  const side = faces.filter(face=>face.n[1]===0).toSorted((a,b)=>a.middle-b.middle);
  const oldCrease = side.length===2
    ? (side[0].innerProject(1,0)[0]+side[0].innerProject(1,1)[0])/2 : null;
  const hinged = crease!==undefined && oldCrease>minX+.1 && oldCrease<maxX-.1;
  function refract([x,y]) {
    const [fromX,toX,fromScreen,toScreen] = !hinged ? [minX,maxX,left,right]
      : x<=oldCrease ? [minX,oldCrease,left,crease] : [oldCrease,maxX,crease,right];
    return [fromScreen+(x-fromX)*(toScreen-fromScreen)/(toX-fromX),top+(y-minY)*(bottom-top)/(maxY-minY)];
  }
  return faces.map(face=>({
    face,
    path:cameraPath(face.innerPoints.map(refract)),
    project:(u,v)=>refract(face.innerProject(u,v)),
  }));
}

function cameraCoordinate(point, pose) {
  const [x,y,z] = point;
  return [
    pose[0]*x+pose[1]*y+pose[2]*z+pose[9],
    pose[3]*x+pose[4]*y+pose[5]*z+pose[10],
    pose[6]*x+pose[7]*y+pose[8]*z+pose[11],
  ];
}

function cameraProject(point, pose, registration) {
  const [x,y,z] = cameraCoordinate(point,pose);
  const [sx,sy,dx,dy] = registration;
  return [sx*(160+cubeFocalLength*x/z)+dx,sy*(90+cubeFocalLength*y/z)+dy];
}

function cubeSurfacePosition(axes,u,v,depth = 0) {
  return Array.from({length:3},(_,axis) => (
    axes[axis]*(.5+depth)+axes[axis+3]*(u-.5)+axes[axis+6]*(v-.5)
  ));
}

function roundBox(point) {
  const core = .5-bevelSize;
  const base = point.map(value=>Math.max(-core,Math.min(core,value)));
  const delta = point.map((value,index)=>value-base[index]);
  const factor = bevelSize/Math.hypot(...delta);
  return base.map((value,index)=>value+factor*delta[index]);
}

function cameraPath(points) {
  return 'M'+points.map(([x,y])=>`${x.toFixed(3)} ${y.toFixed(3)}`).join('L')+'Z';
}

function cubeScene(frame) {
  if (sceneCache.has(frame)) return sceneCache.get(frame);
  const pose = cubeCameraTrack[frame-firstCameraFrame];
  if (!pose) return null;
  const registration = cubeSensorMatch[frame-firstCameraFrame];
  const curveSteps = [0,.008,bevelSize,.5,1-bevelSize,.992,1];
  const faces = [];
  for (const axes of cubeSurfaceAxes) {
    const n = axes.slice(0,3);
    const center = cameraCoordinate(cubeSurfacePosition(axes,.5,.5),pose);
    const end = cameraCoordinate(cubeSurfacePosition(axes,.5,.5,1),pose);
    const towardCamera = -center.reduce((sum,value,index)=>sum+value*(end[index]-value),0)/Math.hypot(...center);
    if (towardCamera<=.013) continue;

    const projectSurface = (u,v,depth=0) => cameraProject(cubeSurfacePosition(axes,u,v,depth),pose,registration);
    const corners = faceCornersUV.map(([u,v])=>projectSurface(u,v));
    const extent = Math.max(...corners.map(p=>p[0]))-Math.min(...corners.map(p=>p[0]));
    const horizontal = Math.hypot(corners[1][0]-corners[0][0],corners[1][1]-corners[0][1]);
    const vertical = Math.hypot(corners[3][0]-corners[0][0],corners[3][1]-corners[0][1]);
    if (Math.min(extent,horizontal,vertical)<.20) continue;
    const rounded = (u,v,scale=1) => cameraProject(roundBox(cubeSurfacePosition(axes,u,v)).map(x=>x*scale),pose,registration);
    const innerProject = (u,v) => cameraProject(cubeSurfacePosition(axes,u,v).map(x=>x*.82),pose,registration);
    const boundary = [
      ...curveSteps.map(t=>[t,0]), ...curveSteps.slice(1).map(t=>[1,t]),
      ...curveSteps.slice(0,-1).reverse().map(t=>[t,1]), ...curveSteps.slice(1,-1).reverse().map(t=>[0,t]),
    ];
    const contour = cameraPath(boundary.map(([u,v])=>rounded(u,v)));
    const innerPoints = boundary.map(([u,v])=>rounded(u,v,.82));

    // The lighting on the bevel comes from its normal. The front polygon has
    // no stroke. Each strip is a projected region of the rounded mesh.
    const bevels = [];
    const edgeOrientations = [
      (t,k)=>[t,k], (t,k)=>[1-k,t], (t,k)=>[1-t,1-k], (t,k)=>[k,1-t],
    ];
    for (const [edge,at] of edgeOrientations.entries()) {
      const across = [0,.007,.014,bevelSize];
      for (let k=0;k<across.length-1;k++) {
        const outer = across[k], inner = across[k+1];
        const polygon = [...curveSteps.map(t=>rounded(...at(t,outer))),
          ...curveSteps.toReversed().map(t=>rounded(...at(t,inner)))];
        const angle = 1-towardCamera;
        const illumination = ([.82,.44,.13,.66][edge])*(.38+.62*angle)*(1-k/3);
        bevels.push([cameraPath(polygon),illumination]);
      }
    }

    faces.push({axes, n, center, corners, contour, innerPoints, bevels, projectSurface, innerProject, towardCamera,
      middle:corners.reduce((sum,p)=>sum+p[0],0)/4});
  }
  const horizontalFaces = faces.filter(face=>face.n[1]===0).sort((a,b)=>a.middle-b.middle);
  const ordered = faces.toSorted((a,b)=>b.center[2]-a.center[2]);
  // The smaller cube shares the world transform, then undergoes a separate
  // optical mapping through the larger case. Its marks do not resize the case.
  const innerFaces = refractInnerFaces(ordered,innerOpticalWindow[frame]);
  const scene = {faces:ordered, art:horizontalFaces, innerFaces};
  sceneCache.set(frame,scene);
  return scene;
}

// Front face color in object-space rows, measured before the planar switch.
const faceGlintStops = [0.015, 0.033, 0.056, 0.09, 0.14, 0.21, 0.28, 0.35, 0.41, 0.47, 0.52, 0.57, 0.62, 0.7, 0.79, 0.91, 0.97, 0.99];
const faceGlintTrack = [
  [[11,63,26],[11,61,18],[11,60,19],[7,58,18],[0,28,-7],[5,26,-7],[7,40,8],[-5,42,16],[9,42,12],[9,44,14],[0,36,12],[4,32,6],[4,32,6],[-1,20,-8],[2,20,-15],[-2,19,-11],[-6,21,-11],[-36,67,36]],
  [[-8,73,26],[5,42,4],[3,41,3],[4,41,5],[7,40,5],[7,41,5],[15,54,27],[-4,32,11],[13,24,2],[16,22,-4],[19,21,-3],[1,16,-11],[-2,16,-13],[-4,16,-14],[1,15,-16],[-3,15,-16],[-4,14,-15],[-3,14,-15]],
  [[-12,83,49],[8,75,40],[11,88,49],[11,90,50],[11,90,50],[13,94,53],[15,88,50],[6,58,26],[22,86,45],[23,84,45],[0,28,4],[-7,18,-15],[-10,18,-16],[-12,18,-13],[-2,14,-16],[-6,14,-16],[-6,13,-17],[-11,19,-13]],
  [[-75,65,50],[-2,75,36],[0,74,37],[0,76,36],[2,75,35],[2,75,35],[0,77,36],[3,80,39],[5,75,37],[9,71,33],[-6,68,28],[-6,42,4],[-15,14,-18],[-14,15,-16],[-11,13,-17],[-14,13,-19],[-24,15,-20],[-44,54,22]],
  [[-8,77,34],[-5,70,31],[-5,69,28],[-4,68,30],[-5,69,28],[-4,70,29],[-3,69,28],[-6,77,44],[-3,124,105],[0,128,113],[-1,71,50],[-13,44,8],[-20,30,-6],[-20,15,-15],[-14,14,-17],[-18,13,-17],[-16,14,-13],[-18,34,7]],
  [[-98,65,50],[-12,71,29],[-10,67,28],[-11,66,26],[-11,66,26],[-11,66,26],[-11,68,27],[-10,74,40],[-12,80,50],[-10,76,48],[-4,67,43],[-16,24,-7],[-22,16,-17],[-26,14,-15],[-25,14,-19],[-24,13,-18],[-32,13,-16],[-44,61,24]],
  [[-71,76,40],[-22,66,27],[-21,67,22],[-13,66,26],[-13,66,26],[-12,66,26],[-16,68,32],[-19,78,48],[-12,109,79],[-9,78,50],[-35,43,16],[-29,16,-17],[-26,16,-17],[-30,11,-16],[-31,13,-19],[-32,11,-16],[-46,31,-2],[-111,50,16]],
];
