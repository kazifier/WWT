(globalThis.TURBOPACK||(globalThis.TURBOPACK=[])).push(["object"==typeof document?document.currentScript:void 0,82202,e=>{"use strict";var i,o,t,n,s=e.i(43476),r=e.i(71645),a=e.i(75056),l=e.i(30297),d=e.i(31067),c=e.i(32009),m=e.i(30353),m=m,x=e.i(98903),p=c;let u=parseInt(c.REVISION.replace(/\D+/g,"")),f=(i={cellSize:.5,sectionSize:1,fadeDistance:100,fadeStrength:1,fadeFrom:1,cellThickness:.5,sectionThickness:1,cellColor:new c.Color,sectionColor:new c.Color,infiniteGrid:!1,followCamera:!1,worldCamProjPosition:new c.Vector3,worldPlanePosition:new c.Vector3},o=`
    varying vec3 localPosition;
    varying vec4 worldPosition;

    uniform vec3 worldCamProjPosition;
    uniform vec3 worldPlanePosition;
    uniform float fadeDistance;
    uniform bool infiniteGrid;
    uniform bool followCamera;

    void main() {
      localPosition = position.xzy;
      if (infiniteGrid) localPosition *= 1.0 + fadeDistance;
      
      worldPosition = modelMatrix * vec4(localPosition, 1.0);
      if (followCamera) {
        worldPosition.xyz += (worldCamProjPosition - worldPlanePosition);
        localPosition = (inverse(modelMatrix) * worldPosition).xyz;
      }

      gl_Position = projectionMatrix * viewMatrix * worldPosition;
    }
  `,t=`
    varying vec3 localPosition;
    varying vec4 worldPosition;

    uniform vec3 worldCamProjPosition;
    uniform float cellSize;
    uniform float sectionSize;
    uniform vec3 cellColor;
    uniform vec3 sectionColor;
    uniform float fadeDistance;
    uniform float fadeStrength;
    uniform float fadeFrom;
    uniform float cellThickness;
    uniform float sectionThickness;

    float getGrid(float size, float thickness) {
      vec2 r = localPosition.xz / size;
      vec2 grid = abs(fract(r - 0.5) - 0.5) / fwidth(r);
      float line = min(grid.x, grid.y) + 1.0 - thickness;
      return 1.0 - min(line, 1.0);
    }

    void main() {
      float g1 = getGrid(cellSize, cellThickness);
      float g2 = getGrid(sectionSize, sectionThickness);

      vec3 from = worldCamProjPosition*vec3(fadeFrom);
      float dist = distance(from, worldPosition.xyz);
      float d = 1.0 - min(dist / fadeDistance, 1.0);
      vec3 color = mix(cellColor, sectionColor, min(1.0, sectionThickness * g2));

      gl_FragColor = vec4(color, (g1 + g2) * pow(d, fadeStrength));
      gl_FragColor.a = mix(0.75 * gl_FragColor.a, gl_FragColor.a, g2);
      if (gl_FragColor.a <= 0.0) discard;

      #include <tonemapping_fragment>
      #include <${u>=154?"colorspace_fragment":"encodings_fragment"}>
    }
  `,(n=class extends p.ShaderMaterial{constructor(e){for(let n in super({vertexShader:o,fragmentShader:t,...e}),i)this.uniforms[n]=new p.Uniform(i[n]),Object.defineProperty(this,n,{get(){return this.uniforms[n].value},set(e){this.uniforms[n].value=e}});this.uniforms=p.UniformsUtils.clone(this.uniforms)}}).key=p.MathUtils.generateUUID(),n),h=r.forwardRef(({args:e,cellColor:i="#000000",sectionColor:o="#2080ff",cellSize:t=.5,sectionSize:n=1,followCamera:s=!1,infiniteGrid:a=!1,fadeDistance:l=100,fadeStrength:p=1,fadeFrom:u=1,cellThickness:h=.5,sectionThickness:g=1,side:j=c.BackSide,...b},v)=>{(0,m.e)({GridMaterial:f});let k=r.useRef(null);r.useImperativeHandle(v,()=>k.current,[]);let P=new c.Plane,w=new c.Vector3(0,1,0),y=new c.Vector3(0,0,0);return(0,x.f)(e=>{P.setFromNormalAndCoplanarPoint(w,y).applyMatrix4(k.current.matrixWorld);let i=k.current.material,o=i.uniforms.worldCamProjPosition,t=i.uniforms.worldPlanePosition;P.projectPoint(e.camera.position,o.value),t.value.set(0,0,0).applyMatrix4(k.current.matrixWorld)}),r.createElement("mesh",(0,d.f)({ref:k,frustumCulled:!1},b),r.createElement("gridMaterial",(0,d.f)({transparent:!0,"extensions-derivatives":!0,side:j},{cellSize:t,sectionSize:n,cellColor:i,sectionColor:o,cellThickness:h,sectionThickness:g},{fadeDistance:l,fadeStrength:p,fadeFrom:u,infiniteGrid:a,followCamera:s})),r.createElement("planeGeometry",{args:e}))});var g=e.i(60099),j=e.i(92899),b=e.i(65537),v=e.i(18763),k=e.i(79007);let P=new Set(["pipe","valve","instrument","motor","insulation"]),w=(0,r.memo)(function({p:e,onHover:i,onSelect:o}){return(0,s.jsxs)("group",{position:[e.x,e.y0??0,e.z],onClick:i=>{i.stopPropagation(),o(e.id)},onPointerOver:o=>{o.stopPropagation(),i(e.id),document.body.style.cursor="pointer"},onPointerOut:()=>{i(null),document.body.style.cursor=""},children:["tank"===e.kind&&(0,s.jsx)(k.Tank,{p:e}),"basin"===e.kind&&(0,s.jsx)(k.Basin,{p:e}),"clarifier"===e.kind&&(0,s.jsx)(k.Clarifier,{p:e}),"rack"===e.kind&&(0,s.jsx)(k.Rack,{p:e}),"rack-frame"===e.kind&&(0,s.jsx)(k.RackFrame,{p:e}),"building"===e.kind&&(0,s.jsx)(k.Building,{p:e}),"pump"===e.kind&&(0,s.jsx)(k.Pump,{p:e}),"mixer"===e.kind&&(0,s.jsx)(k.Mixer,{p:e}),"heat-exchanger"===e.kind&&(0,s.jsx)(k.HeatExchanger,{p:e}),"electrical"===e.kind&&(0,s.jsx)(k.ElectricalPanel,{p:e}),"cable-tray"===e.kind&&(0,s.jsx)(k.CableTray,{p:e}),"lightning"===e.kind&&(0,s.jsx)(k.LightningTower,{p:e}),"control-panel"===e.kind&&(0,s.jsx)(k.ControlPanel,{p:e}),"local-control-panel"===e.kind&&(0,s.jsx)(k.LocalControlPanel,{p:e}),"instrument-panel"===e.kind&&(0,s.jsx)(k.InstrumentPanel,{p:e}),"pipe-rack"===e.kind&&(0,s.jsx)(k.PipeRack,{p:e}),"pipe-frame"===e.kind&&(0,s.jsx)(k.PipeFrame,{p:e}),"insulation"===e.kind&&(0,s.jsx)(k.Insulation,{p:e}),"painting"===e.kind&&(0,s.jsx)(k.Painting,{p:e}),"pipe"===e.kind&&(0,s.jsx)(k.PipeRun,{p:e}),"valve"===e.kind&&(0,s.jsx)(k.Valve,{p:e}),"instrument"===e.kind&&(0,s.jsx)(k.Instrument,{p:e}),"motor"===e.kind&&(0,s.jsx)(k.Motor,{p:e})]})});function y({p:e}){return(0,s.jsx)(g.f,{position:[e.x,(e.y0??0)+e.h+1.6,e.z],center:!0,zIndexRange:[20,0],style:{pointerEvents:"none"},children:(0,s.jsxs)("div",{className:"whitespace-nowrap rounded border border-line bg-ink-950/90 px-1.5 py-0.5 text-[9.5px] leading-tight",children:[(0,s.jsx)("span",{className:"font-mono text-teal-300",children:e.id}),(0,s.jsxs)("span",{className:"text-mist-300",children:[" · ",e.label]}),(0,s.jsx)("span",{className:"block font-mono text-[9px] text-amber-l",children:e.designCode??"—"})]})})}function C({p:e}){return(0,s.jsxs)("mesh",{position:[e.x,(e.y0??0)+e.h/2,e.z],children:[(0,s.jsx)("boxGeometry",{args:[e.w+.4,e.h+.4,e.d+.4]}),(0,s.jsx)("meshBasicMaterial",{color:"#e0a94a",wireframe:!0,depthTest:!1})]})}function z({k:e,v:i,mono:o}){return(0,s.jsxs)("div",{className:"flex justify-between gap-3",children:[(0,s.jsx)("span",{className:"text-mist-400",children:e}),(0,s.jsx)("span",{className:`text-right text-mist-200 ${o?"font-mono":""}`,children:i})]})}function S({p:e}){return(0,s.jsxs)("div",{className:"pointer-events-none absolute bottom-10 left-3 w-[290px] rounded-lg border border-line bg-ink-950/90 p-3 text-[10.5px]",children:[(0,s.jsxs)("div",{className:"flex items-center justify-between gap-2",children:[(0,s.jsx)("span",{className:"font-mono text-[11px] text-teal-300",children:e.id}),(0,s.jsx)("span",{className:"rounded border px-1.5 py-0.5 text-[9.5px]",style:{borderColor:j.E[e.zone],color:j.E[e.zone]},children:e.zone})]}),(0,s.jsx)("div",{className:"mt-0.5 text-mist-200",children:e.label}),(0,s.jsxs)("div",{className:"mt-2 space-y-1",children:[(0,s.jsx)(z,{k:"Design code",v:e.designCode??"—",mono:!0}),(0,s.jsx)(z,{k:"Make / buy",v:"make"===e.makeBuy?"Ramsis manufacture":"buy"===e.makeBuy?"Vendor purchase":"—"}),(0,s.jsx)(z,{k:"Size L × W × H",v:`${e.w.toFixed(1)} \xd7 ${e.d.toFixed(1)} \xd7 ${e.h.toFixed(1)} m`}),(0,s.jsx)(z,{k:"Area",v:e.area})]})]})}e.s(["default",0,function(){let[e,i]=(0,r.useState)(!0),[o,t]=(0,r.useState)(!1),[n,d]=(0,r.useState)(!1),[c,m]=(0,r.useState)(!1),[x,p]=(0,r.useState)(null),[u,f]=(0,r.useState)(null),g=(0,r.useMemo)(()=>new Map(j.n.map(e=>[e.id,e])),[]),k=x??u,z=k?g.get(k)??null:null,N=(0,r.useCallback)(e=>p(e),[]),D=(0,r.useCallback)(e=>f(e),[]),M=(0,r.useMemo)(()=>c?j.n:j.n.filter(e=>"95"!==e.area),[c]),F=(0,r.useMemo)(()=>({lines:n,text:n}),[n]),T=(0,r.useMemo)(()=>M.filter(e=>!P.has(e.kind)),[M]);return(0,s.jsx)(v.f,{label:"Overall 3D model",height:"70vh",children:(0,s.jsxs)("div",{className:"relative h-[70vh] min-h-[520px] w-full overflow-hidden rounded-xl border border-line bg-ink-900",children:[(0,s.jsxs)(a.f,{camera:{position:[150,110,160],fov:38},shadows:!0,dpr:[1,2],onPointerMissed:()=>f(null),children:[(0,s.jsx)("color",{attach:"background",args:["#070d10"]}),(0,s.jsx)("fog",{attach:"fog",args:["#070d10",260,520]}),(0,s.jsx)("hemisphereLight",{args:["#8fb9c9","#0a1114",.85]}),(0,s.jsx)("directionalLight",{position:[120,180,90],intensity:1.35,castShadow:!0,"shadow-mapSize":[2048,2048],"shadow-camera-left":-140,"shadow-camera-right":140,"shadow-camera-top":140,"shadow-camera-bottom":-140}),(0,s.jsx)("directionalLight",{position:[-90,60,-80],intensity:.35,color:"#5d8ea3"}),(0,s.jsxs)("mesh",{rotation:[-Math.PI/2,0,0],position:[0,-.05,0],receiveShadow:!0,children:[(0,s.jsx)("planeGeometry",{args:[900,900]}),(0,s.jsx)("meshStandardMaterial",{color:"#0a1317"})]}),(0,s.jsx)(h,{args:[400,400],cellSize:5,cellThickness:.4,cellColor:"#15252c",sectionSize:25,sectionThickness:.9,sectionColor:"#1e3a44",fadeDistance:460,position:[0,0,0]}),(0,s.jsx)(b.l,{x:0,z:0,w:j.D.w,d:j.D.d}),n&&(0,s.jsxs)(s.Fragment,{children:[(0,s.jsx)(b.W,{position:[0,.05,j.D.zMin-7],children:`${j.D.w.toFixed(1)} m overall`}),(0,s.jsx)(b.W,{position:[j.D.xMax+9,.05,0],children:`${j.D.d.toFixed(1)} m overall`})]}),(0,s.jsx)(b.d.Provider,{value:F,children:M.map(e=>(0,s.jsx)(w,{p:e,onHover:N,onSelect:D},e.id))}),o&&T.map(e=>(0,s.jsx)(y,{p:e},`tag-${e.id}`)),z&&(0,s.jsx)(C,{p:z}),(0,s.jsx)(l.f,{maxPolarAngle:Math.PI/2.05,minDistance:30,maxDistance:420,target:[0,6,0],enableDamping:!0})]}),e&&(0,s.jsxs)("div",{className:"pointer-events-none absolute left-3 top-3 space-y-1.5 rounded-lg border border-line bg-ink-950/85 p-3 text-[10px]",children:[(0,s.jsx)("div",{className:"font-semibold uppercase tracking-[0.14em] text-mist-400",children:"Zones"}),[["Zone 0","Zone 0 — hazardous"],["Zone 1","Zone 1 — hazardous"],["Zone 2","Zone 2 — hazardous"],["Unclassified","Unclassified / utilities"]].map(([e,i])=>(0,s.jsxs)("div",{className:"flex items-center gap-2",children:[(0,s.jsx)("span",{className:"inline-block h-2 w-4 rounded-sm",style:{background:j.E[e]}}),(0,s.jsx)("span",{className:"text-mist-300",children:i})]},e))]}),(0,s.jsxs)("div",{className:"absolute right-3 top-3 flex flex-wrap justify-end gap-1.5",children:[(0,s.jsx)("button",{onClick:()=>i(e=>!e),className:`rounded border px-2.5 py-1 text-[10.5px] transition-colors ${e?"border-teal-500 bg-teal-500/15 text-teal-300":"border-line bg-ink-950/80 text-mist-400 hover:text-mist-200"}`,children:"Zone overlay"}),(0,s.jsx)("button",{onClick:()=>t(e=>!e),className:`rounded border px-2.5 py-1 text-[10.5px] transition-colors ${o?"border-teal-500 bg-teal-500/15 text-teal-300":"border-line bg-ink-950/80 text-mist-400 hover:text-mist-200"}`,children:"Tags"}),(0,s.jsx)("button",{onClick:()=>d(e=>!e),className:`rounded border px-2.5 py-1 text-[10.5px] transition-colors ${n?"border-amber-l bg-amber-l/15 text-amber-l":"border-line bg-ink-950/80 text-mist-400 hover:text-mist-200"}`,children:"Dimensions"}),(0,s.jsx)("button",{onClick:()=>m(e=>!e),className:`rounded border px-2.5 py-1 text-[10.5px] transition-colors ${c?"border-rust bg-rust/15 text-rust":"border-line bg-ink-950/80 text-mist-400 hover:text-mist-200"}`,children:"Option 3 ZLD"})]}),z&&(0,s.jsx)(S,{p:z}),(0,s.jsx)("div",{className:"pointer-events-none absolute bottom-3 left-3 text-[10px] text-mist-400",children:"Drag to orbit · scroll to zoom · click an item for its tag, design code and zone · grid = 5 m, heavy grid = 25 m"}),(0,s.jsxs)("div",{className:"pointer-events-none absolute bottom-3 right-3 text-[10px] text-mist-400",children:["Plot ",j.D.w.toFixed(0)," × ",j.D.d.toFixed(0)," m (",j.r.toLocaleString("en-US")," m²) ·"," ",M.length," items"]})]})})}],82202)},25281,function(e){e.n(e.i(82202))}]);