// Projected corners of the cube faces, in a 320 × 180 camera grid.
const faceTrack = [
  [[0,-37,335,-32,335,207,0,207]],
  [[-75,-44,26,-42,26,211,-75,218],[26,-42,338,-36,338,218,26,211]],
  [[-92,-63,50,-50,50,211,-94,229],[50,-50,338,-43,338,204,50,211]],
  [[-126,-65,384,-70,384,205,-126,234]],
  [[-109,-154,304,-141,307,304,-111,325]],
  [[-78,-95,215,-103,215,242,-71,253],[215,-103,280,-74,279,221,215,242]],
];

// Close camera poses use calibrated projections of the face plane beyond the
// frame edge. The outer glass is clipped to its separately measured bevel.
const closeFacePlanes = [
  [],
  [[-222,-1065,1338,-1065,1338,1735,-222,1735]],
  [[-153,-1100,1447,-1100,1447,1800,-153,1800],[312,-1460,3912,-1460,3912,2440,312,2440]],
  [[-936.589,-817.301,1412.954,-1212.79,1398.011,1514.259,-902.024,1247.712]],
  [[-384.756,-386.702,908.708,-638.878,931.704,1084.37,-394.678,847.696]],
  [[-120.258,-160.294,650.469,-334.597,663.128,802.619,-122.017,647.054]],
  [[51.16,-25.48,505.36,-150.0,510.35,639.26,46.17,524.93]],
];

// Direct and transmitted light on the left and right visible faces. A face
// entering or leaving the silhouette retains the same attached artwork.
const faceTransmission = [
  [0], [.98,0], [.97,.99], [.97], [.97], [.97,.025], [.97,.038],
  [.98,.28], [.81,.37], [.055,.49], [.014,.34], [.25,.26], [.29,.87],
  [.30,.97], [.014,.98], [.02,.98], [.018,.98], [.01,.98], [.98], [.98], [.98],
];

const firstRevealFrame = 21;

const referencePlaqueWidth = 135;
let plaqueWidth = referencePlaqueWidth;

function revealPose(frame,width = plaqueWidth) {
  const [left,blueRight,redLeft,redWidth,typeOffset] =
    revealTrack[Math.min(frame-firstRevealFrame,revealTrack.length-1)];
  const progress = Math.max(0,Math.min(1,(blueRight-left-4)/(referencePlaqueWidth-4)));
  const shift = (width-referencePlaqueWidth)*progress/2;
  return [left-shift,blueRight+shift,redLeft+shift,redWidth,typeOffset];
}

function cubeFaces(frame) {
  if (frame < firstRevealFrame) return cubeScene(frame)?.art.map(face=>face.corners.flat()) ?? faceTrack[frame];
  const [,,left,width] = revealPose(frame);
  const x0 = left/3;
  const x1 = (left+width)/3;
  const y0 = 244/3;
  const y1 = 286/3;
  return [[x0,y0,x1,y0,x1,y1,x0,y1]];
}

function cubeFacing(frame) {
  const t = Math.max(0,Math.min(1,(frame-15)/7));
  return t*t*(3-2*t);
}

function selectCubeFace(frame, index) {
  const scene = cubeScene(frame);
  const mesh = scene?.art[index];
  const points = mesh?.corners.flat() ?? (!scene ? cubeFaces(frame)[index] : undefined);
  if (!points) return null;
  const [x0,y0,x1,y1,x2,y2,x3,y3] = points;
  const aspect = (Math.hypot(x1-x0,y1-y0)+Math.hypot(x2-x3,y2-y3))
    / Math.max(1,Math.hypot(x2-x1,y2-y1)+Math.hypot(x3-x0,y3-y0));
  const singleFace = scene?.art.length===1;
  const opticalPlane = frame === 10 && singleFace
    || (frame >= 7 && frame <= 10 && index === 1) || (frame >= 11 && frame <= 13 && index === 0);
  const transmission = faceTransmission[frame] ?? [.98];
  return {
    corners: ((mesh ? null : closeFacePlanes[frame]?.[index]) ?? points.map(n => n*3)).map((p,i) => {
      const registration = mesh ? null : cubeRegistration[frame];
      return registration ? p*registration[i%2]+registration[i%2+2] : p;
    }),
    clipped: frame === 1 && index === 0 ? 'inset(0 882px 0 0)'
      : frame === 2 && index === 0 ? 'inset(0 810px 0 0)' : '',
    opticalPlane,
    opacity: (singleFace ? Math.max(...transmission) : transmission[index] ?? .98)*Math.min(1,aspect*6),
    mesh,
  };
}

// Specular contours are vector curves, keyed to the reflected studio lights.
const reflections = [
  [['M0 -10H280V0L27 108V11L0 1Z','Soft',.69],['M0 0L16 6V180H0Z','Glass',.45]],
  [['M25 -2H301V0L43 112V24L25 18Z','Soft',.70],['M0 0H26V180H0Z','Glass',.35]],
  [['M50 0H320V16L82 121L59 76V43L50 40Z','Soft',.72],['M218 0H320V20L218 60Z','Glass',.63]],
  [['M106 -3H155V95Z','Soft',.75],['M0 16L78 12L0 49Z','Glass',.35]],
  [['M0 0H122L117 49L0 120Z','Warm',.72],['M218 -3H302C300 50 297 95 256 122L224 53Z','Soft',.49]],
  [['M0 0H212C207 37 190 58 163 82L0 181Z','Warm',.85],['M218 -3H281V181H225C226 156 222 121 233 93C240 72 269 66 279 52L279 0C254 18 225 17 222 44Z','Glass',.94]],
  [['M20 52C24 19 26 11 41 0H172C172 31 170 53 166 80C159 135 149 147 91 171C64 185 48 178 28 177C17 177 21 161 21 142Z','Warm',.98],['M175 -5H267V23C252 45 201 47 180 74Z','Soft',.77],['M266 39C267 73 268 123 260 132C250 148 261 157 250 171L235 180H266Z','Glass',.8],['M162 123L137 152L107 164L135 179L176 181Z','Soft',.41]],
  [],
  [['M87 36L126 19L126 146L88 133Z','Glass',.43],['M93 42C135 34 176 32 203 36Q210 42 215 50C198 55 154 65 139 75C129 81 126 92 124 113L91 133Z','Glass',.65]],
  [['M124 45L205 46Q210 50 207 67C203 77 173 83 147 93C132 98 124 104 123 115Z','Soft',.59],['M141 46C162 43 180 49 184 69L144 78Z','Soft',.34]],
  [['M129 55C150 54 173 53 192 53V96C188 102 174 106 159 108C150 93 146 81 137 66Q132 58 129 55Z','Soft',.59],['M122 54Q132 54 134 60C137 76 128 101 122 107Z','Warm',.53]],
  [['M126 60L179 59C167 64 153 70 141 77C132 82 128 87 127 103L126 113Z','Soft',.79]],
  [['M131 66L169 64C170 72 170 79 167 86C160 94 148 101 132 107Z','Warm',.65]],
  [['M136 70L162 69L161 96C161 102 159 104 155 104L137 104Z','Glass',.52],['M160 69L180 70L161 78Z','Soft',.55]],
  [['M157 71L154 100L140 98L154 74Z','Glass',.79],['M156 73L165 73L158 79Z','Soft',.60]],
  [['M143.5 77.3L152.5 76.3C151.6 79.8 147.8 80.8 145.8 82.3Q144.5 83.9 143.6 88Z','Glass',.80],['M152.6 76.4L169.5 76.8Q172.5 77.9 172.8 84L153.1 85.9Z','Soft',.69]],
  [['M149 79L154 78V98L149 97Z','Glass',1]],
  [['M151.8 80L154.4 79.9V96.5L151.8 95.9Z','Glass',.90]],
  [['M152 80.8L153.2 80.8V96L152 96Z','Glass',.63]],
  [],
  [],

];

function polygon(points) {
  return `M${points[0]} ${points[1]}L${points[2]} ${points[3]}L${points[4]} ${points[5]}L${points[6]} ${points[7]}Z`;
}

// The two faces share the reflection of one rectangular light source.
// The highly reflective strip on the near face ends at the bevel.
const frame7Reflections = `
  <path d="M137 -7L141 -7L139 159Q139 174 132 171Q92 165 69 151Q63 148 68 138Z"
    fill="url(#cubeStrip7)" filter="url(#optics7)"/>
  <path d="M140 -7Q156 1 169 24Q152 24 143 33L140 50Z"
    fill="url(#cubeStrip7)" opacity=".65" filter="url(#optics7)"/>
  <path d="M167 24C198 27 218 25 248 25L249 43C231 54 217 62 187 66C178 53 174 35 167 24Z"
    fill="url(#specSoft)" opacity=".37" filter="url(#optics7)"/>
  <path d="M140 22Q161 23 170 35Q174 56 172 86Q172 123 160 131Q151 137 139 140Z"
    fill="url(#cubeCurve7)" opacity=".37" filter="url(#optics7)"/>
  <path d="M139 -2L143 -2L140.5 172L137.5 169Z" fill="url(#seam)" opacity=".19" filter="url(#optics7)"/>`;

// Transmitted light at the left wall of the inset body. The shoulder falls off
// into the body itself and is clipped to the refracted volume.
const innerShoulders = {
  8:{x:126,width:37,top:.02,bottom:.30},
  9:{x:139,width:5,top:.02,bottom:.37},
  11:{x:129,width:11,top:.54,bottom:.36},
  12:{x:132,width:8,top:.48,bottom:.46},
  13:{x:136,width:7,top:.43,bottom:.51},
};

function drawInnerCube(scene, frame) {
  if (!scene?.innerFaces.length) return '';
  const path = scene.innerFaces.map(face=>face.path).join('');
  const opacity = [.91,.88,.79,.64,.52,.47,.46][frame-7];
  const shoulder = innerShoulders[frame];
  if (!shoulder) return `<path d="${path}" fill="url(#cubeInner)" opacity="${opacity}" filter="url(#optics7)"/>`;

  const {x,width,top,bottom} = shoulder;
  const [,topY,,bottomY] = innerOpticalWindow[frame];
  const height = bottomY-topY;
  const light = '#f5aaa0';
  return `<defs>
    <clipPath id="innerCubeClip"><path d="${path}"/></clipPath>
    <linearGradient id="innerLightFalloff" x1="0" y1="0" x2="1" y2="0">
      <stop stop-color="white" stop-opacity="0"/><stop offset=".28" stop-color="white"/>
      <stop offset="1" stop-color="white" stop-opacity="0"/>
    </linearGradient>
    <mask id="innerLightMask" maskUnits="userSpaceOnUse" x="${x-1}" y="${topY-1}" width="${width+2}" height="${height+2}" style="mask-type:alpha">
      <rect x="${x}" y="${topY}" width="${width}" height="${height}" fill="url(#innerLightFalloff)"/>
    </mask>
    <linearGradient id="innerWallLight" x1="0" y1="0" x2="0" y2="1">
      <stop stop-color="${light}" stop-opacity="${top}"/>
      <stop offset="1" stop-color="${light}" stop-opacity="${bottom}"/>
    </linearGradient>
  </defs>
  <g filter="url(#optics7)">
    <path d="${path}" fill="url(#cubeInner)" opacity="${opacity}"/>
    <rect x="${x}" y="${topY}" width="${width}" height="${height}" fill="url(#innerWallLight)" mask="url(#innerLightMask)" clip-path="url(#innerCubeClip)"/>
  </g>`;
}

// Narrow highlights at the boundaries of the glass. Curves are measured in
// the same camera grid as the silhouette, then masked by the rounded case.
const shellGlints = {
  6:[['M172 -5L179 -5L182 143Q181 172 177 179L173 180Q178 124 172 -5Z','#e37069',.25]],
  7:[['M121 0L140 -4L141 176L137 174L138 15Z','#ffd7c2',.11],['M151 24Q172 19 185 26L190 32Q179 35 173 42Q164 26 151 28Z','#ffc6a8',.25]],
  8:[['M123 20L126.7 19L126.9 151L123.8 149Q125.6 124 123 20Z','#ffe1bd',.54],['M88 34L125 20L122 39L91 43Z','#e0cbd0',.34]],
  9:[['M109 45L121.5 37.4L123.4 43.3L112 54Z','#dcf1ff',.70]],
  10:[['M121.6 51.3L125.8 52Q123.3 67 124 82C124.5 96 126.1 109 125.2 121.1L121.7 121.5Z','#f6d5d7',.53]],
  11:[['M126 60.3L129.8 60.5Q128 75 129.3 92L129 113.5L126.1 113.5Z','#ffc2b1',.37],['M178.6 76.9L186.6 79.2L186 86.4L178.8 88.2Q181 83.5 178.6 76.9Z','#edfcff',.76]],
  12:[['M168 64.5Q177 65.2 185 67.7L184 69.6Q176 65 169 70.2Z','#ffbfb0',.68],['M184 78.5L186 78L186 107L166.7 110.3C169 105.4 169.1 99.8 172.6 95.2C175.9 91.6 181.9 90.6 184 78.5Z','#ffc9b8',.64]],
  13:[['M135.4 71.3L138.5 71.6Q137.4 90 138.8 104.9L135.5 105Z','#ffd3ba',.28],['M160 70L181 71.7L180 73.4C171 73.6 166 76.6 160 79Z','#ffa686',.24]],
  14:[['M155.7 74.1Q158.5 76.2 159.3 80.5Q157.1 81 156.4 84.1L155.7 87Z','#ffb59e',.44],['M159 74.1L177 74.5L177 78Q170 80 164 83L160 82Z','#fbb89b',.18]],
  15:[['M143.8 77.7L145.9 77.3Q144.1 90.3 144.7 99.7L143.5 99.7Z','#ffd6c1',.32]],
  16:[['M151.6 97.3L170.8 97.4L170.9 98.2L151.6 98.2Z','#e59f82',.28]],
  17:[['M151.8 80.1L152.7 80L152.6 96.8L151.8 97Z','#ffc292',.43]],
  18:[['M152.1 80.5L152.8 80.6L152.9 96.1L152.2 96.2Z','#ffc5a8',.57]],
};

function drawCube(svg, frame, accurateColor) {
  const scene = cubeScene(frame);
  const faces = cubeFaces(frame);
  const facing = cubeFacing(frame);
  let edge = '';
  if (facing) {
    const tones = frontalLightTrack[Math.max(0,frame-16)];
    const tint = ([r,g,b]) => `rgb(from var(--red) calc(r + ${r}) calc(g + ${g}) calc(b + ${b}))`;
    svg.querySelector('#cubeFrontal').innerHTML = tones.map((rgb,index) =>
      `<stop offset="${frontalStops[index]}" stop-color="${tint(rgb)}"/>`).join('');
    if (frame >= firstRevealFrame) {
      const amplitudes = redEdgeProfiles[frame-firstRevealFrame];
      const floor = tones.at(-1);
      svg.querySelector('#redEdgeColor').innerHTML = amplitudes.map((rgb,index) =>
        `<stop offset="${index/(amplitudes.length-1)}" stop-color="${tint(rgb.map((value,channel)=>value+floor[channel]))}"/>`).join('');
      const [,,left,width] = revealPose(frame);
      edge = `<rect x="${left/3}" y="94.1" width="${width/3}" height="1.24" fill="url(#redEdgeColor)" mask="url(#redEdgeMask)"/>`;
    }
  }
  const shapes = scene ? scene.faces.map(face=>face.contour) : faces.map(polygon);
  const surfaces = shapes.map((path,index) => {
    const material = frame >= 7 && frame <= 10 ? 'cubeBodyMuted' : `cubeBody${index}`;
    return `<path d="${path}" fill="url(#${material})"/>`
      + (facing ? `<path d="${path}" fill="url(#cubeFrontal)" opacity="${facing}"/>` : '');
  });
  const inner = drawInnerCube(scene, frame);
  let frontGlints = '';
  if (scene && frame>=13 && frame<=20) {
    const front = scene.art.find(face=>face.n[0]===1);
    if (front) {
      const [x1,y1] = front.projectSurface(.5,0);
      const [x2,y2] = front.projectSurface(.5,1);
      const gradient = svg.querySelector('#movingFaceGlints');
      for (const [index,value] of [x1,y1,x2,y2].entries()) {
        gradient.setAttribute(['x1','y1','x2','y2'][index],value);
      }
      gradient.innerHTML = faceGlintTrack[Math.min(frame-13,faceGlintTrack.length-1)].map(([r,g,b],index)=>
        `<stop offset="${faceGlintStops[index]}" stop-color="rgb(from var(--red) calc(r + ${r}) calc(g + ${g}) calc(b + ${b}))"/>`).join('');
      const weight = [.36,.55,.79,.96,1,.99,.88,.88][frame-13];
      frontGlints = `<path d="${front.contour}" fill="url(#movingFaceGlints)" opacity="${weight}"/>`;
    }
  }
  const measuredReflections = [14,16,17,18].includes(frame) ? []
    : (reflections[frame] ?? []).filter(([path,light])=>!(frame===9 || frame===11) || light!=='Glass');
  const specular = measuredReflections.map(([path,light,opacity]) =>
    `<path d="${path}" fill="url(#spec${light})" opacity="${opacity}"/>`);
  const localSpecular = [];
  if (scene && [9,11,16,17,18].includes(frame) && scene.art.length>1) {
    const side = scene.art[frame===11 ? 1 : 0];
    const strength = frame===9 ? .83 : frame===18 ? .86 : .94;
    const color = ({9:'#f1d9d6',11:'#ffd0c5',16:'#ebc0bc',17:'#f5dfde',18:'#fff0e6'})[frame];
    localSpecular.push(`<path d="${side.contour}" fill="${color}" opacity="${strength}"/>`);
  }
  if (scene && frame===14 && scene.art.length>1) {
    const [side,front] = scene.art;
    const prism = [[1,0],[.85,.16],[.62,.32],[.43,.49],[.27,.64],[.14,.81],[.035,.986],[.985,1]];
    const spill = [[0,0],[.055,.054],[.115,.125],[.156,.23],[.106,.252],[.047,.303],[0,.39]];
    localSpecular.push(
      `<path d="${cameraPath(prism.map(([u,v])=>side.projectSurface(u,v)))}" fill="url(#specGlass)" opacity=".83" filter="url(#cubeReflectionEdge)"/>`,
      `<path d="${cameraPath(spill.map(([u,v])=>front.projectSurface(u,v)))}" fill="#ffc0af" opacity=".48" filter="url(#cubeReflectionEdge)"/>`,
    );
  }
  localSpecular.push(...(shellGlints[frame] ?? []).map(([path,color,weight])=>
    `<path d="${path}" fill="${color}" opacity="${weight}" filter="url(#cubeReflectionEdge)"/>`));
  const bevels = scene && frame<19 ? scene.faces.flatMap(face=>face.bevels.map(([path,shine]) =>
    `<path d="${path}" fill="#f0cddd" opacity="${shine*([7,8,9,10].includes(frame) ? .46 : .20)}"/>`)) : [];
  const seam = frame === 6 ? '<path d="M171 0L178 0L181 180L175 180Z" fill="url(#seam)" opacity=".33" filter="url(#optics7)"/>' : '';
  const ghost = cubeGhosts.find(row=>row[0]===frame);
  const sample = (!scene && cubeRegistration[frame]) || [1,1,0,0];
  const [sx,sy,dx,dy] = sample;
  const correction = accurateColor && frame<19;
  const [r,rb,g,gb,b,bb] = cubeResponse[frame] ?? [1,0,1,0,1,0];
  const colorFilter = svg.querySelector('#cubeMaterialColor');
  colorFilter.querySelector('feColorMatrix').setAttribute('values',
    correction ? `${r} 0 0 0 ${rb} 0 ${g} 0 0 ${gb} 0 0 ${b} 0 ${bb} 0 0 0 1 0`
      : '1 0 0 0 0 0 1 0 0 0 0 0 1 0 0 0 0 0 1 0');
  svg.querySelector('#cubeClip').innerHTML = shapes.map((path) => `<path d="${path}"/>`).join('');
  const shell = ghost ? `<rect x="${ghost[1]}" y="${ghost[2]}" width="${ghost[3]-ghost[1]}" height="${ghost[4]-ghost[2]}" rx=".9"
    fill="rgb(${ghost.slice(5).join(' ')})" opacity="${frame===9 ? .42 : .60}" filter="url(#optics7)"/>` : '';
  const material = [
    ...surfaces,
    inner,
    ...bevels,
    edge,
    `<g clip-path="url(#cubeClip)">${frame === 7 ? frame7Reflections : specular.join('')+seam}</g>`,
  ].join('');
  svg.querySelector('#cubeDrawing').innerHTML = [
    ...(frame === 6 ? ['<path d="M250 0H320V180L293 161L259 72Z" fill="#2c070f" opacity=".29"/>'] : []),
    shell,
    `<g transform="translate(${dx/3} ${dy/3}) scale(${sx} ${sy})"${frame<19 ? ' filter="url(#cubeMaterialColor)"' : ''}>${material}</g>`,
    `<g clip-path="url(#cubeClip)">${frontGlints}${localSpecular.join('')}</g>`,
  ].join('');
}
