'use strict';
// Merge the stitched details into five animated parts per villager.
const villageCloth614 = new THREE.MeshStandardMaterial({vertexColors:true, roughness:.98, metalness:0});
const villageShapes614 = [new THREE.SphereGeometry(1,6,4),new THREE.SphereGeometry(1,9,6),new THREE.SphereGeometry(1,14,9)];
function villagePart614(name,draw) {
  const pos=[], normals=[], colors=[], indices=[];
  const matrix=new THREE.Matrix4(), normalMatrix=new THREE.Matrix3(), point=new THREE.Vector3();
  function add(geo,color,x,y,z,w=1,h=1,d=1,roll=0,yaw=0,pitch=0) {
    const tint=new THREE.Color(color),base=pos.length/3;
    matrix.makeRotationFromEuler(new THREE.Euler(pitch,yaw,roll)).scale(point.set(w,h,d)).setPosition(x,y,z);
    normalMatrix.getNormalMatrix(matrix);
    for(const idx of geo.index.array)indices.push(base+idx);
    for(let i=0;i<geo.attributes.position.count;i++){
      point.fromBufferAttribute(geo.attributes.position,i).applyMatrix4(matrix);
      pos.push(point.x,point.y,point.z);
      point.fromBufferAttribute(geo.attributes.normal,i).applyNormalMatrix(normalMatrix);
      normals.push(point.x,point.y,point.z);
      const k=.94+.08*point.y;
      colors.push(tint.r*k,tint.g*k,tint.b*k);
    }
  }
  const oval=(c,x,y,z,w,h,d,roll=0,yaw=0,pitch=0)=>add(villageShapes614[Math.max(w,d)>.24?2:Math.max(w,h,d)>.11?1:0],c,x,y,z,w,h,d,roll,yaw,pitch);
  const turned=(c,profile,depth=1,x=0,z=0)=>add(new THREE.LatheGeometry(profile.map(([r,y])=>new THREE.Vector2(r,y)),16),c,x,0,z,1,1,depth);
  draw(oval,turned,add,()=>pos.length/3);
  const g=new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
  g.setAttribute('normal',new THREE.Float32BufferAttribute(normals,3));
  g.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
  g.setIndex(indices);
  const mesh=new THREE.Mesh(g,villageCloth614);
  mesh.name='villager-'+name;
  mesh.castShadow=true;
  return mesh;
}
