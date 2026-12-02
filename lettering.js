// Marching squares extracts the boundary of an SVG's filled silhouette.
// Its front remains the original vector. The boundary is used to build side faces.
const edgeCases = [
  [],[[0,3]],[[1,0]],[[1,3]],[[2,1]],[[0,3],[2,1]],[[2,0]],[[2,3]],
  [[3,2]],[[0,2]],[[1,0],[3,2]],[[1,2]],[[3,1]],[[0,1]],[[3,0]],[],
];
const edgeCorners = [[0,1],[1,2],[2,3],[3,0]];
const cornerX = [0,1,1,0];
const cornerY = [0,0,1,1];
let letterOutline = [];
let lastOutlineRequest = 0;

async function prepareLetterOutline(url) {
  const request = ++lastOutlineRequest;
  const bitmap = new Image();
  bitmap.src = url;
  await bitmap.decode();
  if (request !== lastOutlineRequest) return;
  const size = 448;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const painter = canvas.getContext('2d',{willReadFrequently:true});
  painter.drawImage(bitmap,1,1,size-2,size-2);
  const data = painter.getImageData(0,0,size,size).data;
  const outline = [];
  for (let y=0;y<size-1;y++) {
    for (let x=0;x<size-1;x++) {
      const index = (y*size+x)*4+3;
      const alphas = [data[index],data[index+4],data[index+(size+1)*4],data[index+size*4]];
      const pattern = Number(alphas[0]>=128) + 2*Number(alphas[1]>=128)
        + 4*Number(alphas[2]>=128) + 8*Number(alphas[3]>=128);
      for (const pair of edgeCases[pattern]) {
        const points = pair.map((edge) => {
          const [a,b] = edgeCorners[edge];
          const t = (128-alphas[a])/(alphas[b]-alphas[a]);
          return [x+cornerX[a]+(cornerX[b]-cornerX[a])*t,y+cornerY[a]+(cornerY[b]-cornerY[a])*t];
        });
        const [[x1,y1],[x2,y2]] = points;
        const length = Math.hypot(x2-x1,y2-y1);
        if (length < .04) continue;
        // The case ordering puts filled material on the right of each segment.
        const normalize = (coord) => (coord-.5)/(size-2);
        outline.push([normalize(x1),normalize(y1),normalize(x2),normalize(y2),
          (y2-y1)/length,(x1-x2)/length]);
      }
    }
  }
  letterOutline = outline;
}

function reliefShape(matrix, index, faceIndex, meshProjection) {
  const [ax,ay,g,bx,by,h,ox,oy] = matrix;
  const width = Math.hypot(ax,ay);
  const early = index < 7;
  const handedness = faceIndex === 0 ? 1 : -.8;
  const depth = width*(early ? .017 : .028);
  const facing = cubeFacing(index);
  const center = ox+(ax+bx)*.5;
  const dx = depth*(handedness*(1-facing)+(480-center)/480*facing);
  const dy = depth*(index<=4 ? .48 : index<=6 ? .09 : .31)*(1-facing);
  const focus = .006;
  const project = meshProjection ?? ((x,y,z=0) => {
    const perspective = 1+g*x+h*y+z*focus;
    return [
      (ox+ax*x+bx*y+z*(dx+480*focus))/perspective,
      (oy+ay*x+by*y+z*(dy+270*focus))/perspective,
    ];
  });
  const palette = ['var(--wall-deep)','var(--wall-red)','var(--wall-warm)','var(--wall-light)','var(--wall-glint)'];
  const chunks = palette.map(() => []);
  const f = (p) => `${p[0].toFixed(2)} ${p[1].toFixed(2)}`;
  for (const [u,v,w,t,nx,ny] of letterOutline) {
    const x = (u+w)*.5;
    const y = (v+t)*.5;
    const front = project(x,y);
    const outer = project(x+nx*.01,y+ny*.01);
    const back = project(x,y,1);
    const edgeX = outer[0]-front[0];
    const edgeY = outer[1]-front[1];
    const view = (back[0]-front[0])*edgeX+(back[1]-front[1])*edgeY;
    if (view<=0) continue;

    // Front bevel and the raised side wall are separate, perspective-projected polygons.
    const p = project(u,v);
    const q = project(w,t);
    const a = project(u+nx*.0009,v+ny*.0009,.25);
    const b = project(w+nx*.0009,t+ny*.0009,.25);
    const c = project(u,v,1);
    const d = project(w,t,1);
    const bend = Math.abs(ny);
    const redReflection = y>.504 || (index>=7 && index<17);
    const finish = redReflection ? (bend<.7 ? 1 : 0) : (bend<.78 ? 2 : 3);
    chunks[finish].push(`M${f(a)}L${f(b)}L${f(d)}L${f(c)}Z`);
    chunks[redReflection ? 2 : 4].push(`M${f(p)}L${f(q)}L${f(b)}L${f(a)}Z`);
  }
  return chunks.map((paths,index) => paths.length
    ? `<path fill="${palette[index]}" stroke="${palette[index]}" stroke-width=".19" d="${paths.join('')}"/>` : '').join('');
}
