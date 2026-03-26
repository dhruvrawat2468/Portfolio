import { useState, useEffect, useRef } from "react";
import { Mail, Github, Linkedin, MapPin, GraduationCap, Target, ArrowRight } from "lucide-react";
import * as THREE from "three";

/* ── TOKENS ───────────────────────────────────────────────────────────────── */
const RED    = "#FF3B3B";
const BG     = "#11131A";
const CARD   = "#14161E";
const BORDER = "rgba(255,59,59,0.13)";

const FONTS = `
  @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,700;0,900;1,400;1,700&family=DM+Sans:wght@300;400;500&display=swap');
  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
  :root { --red: #FF3B3B; --bg: #11131A; --border: rgba(255,59,59,0.13); }
  html { scroll-behavior: smooth; }
  body { background: #11131A; overflow-x: hidden; }

  /* Smooth scroll */
  #sc { position: fixed; top:0; left:0; width:100%; will-change: transform; }

  /* Playfair headings */
  .serif { font-family: 'Playfair Display', Georgia, serif !important; }
  .serif-italic { font-family: 'Playfair Display', Georgia, serif !important; font-style: italic; }
  .sans { font-family: 'DM Sans', system-ui, sans-serif !important; }

  /* Nav hover underline */
  .nav-link { position: relative; text-decoration: none; }
  .nav-link::after { content:''; position:absolute; bottom:-2px; left:0; width:0; height:1px; background:var(--red); transition: width 0.35s cubic-bezier(0.16,1,0.3,1); }
  .nav-link:hover::after, .nav-link.active::after { width: 100%; }

  /* Card border reveal */
  .reveal-card { position:relative; overflow:hidden; }
  .reveal-card::after { content:''; position:absolute; bottom:0; left:0; width:0; height:2px; background:var(--red); transition: width 0.45s cubic-bezier(0.16,1,0.3,1); }
  .reveal-card:hover::after { width:100%; }

  /* Arrow hover */
  .arrow-btn:hover .arr { transform: translateX(6px); }
  .arr { display:inline-block; transition: transform 0.3s cubic-bezier(0.16,1,0.3,1); }

  /* Float animation */
  @keyframes float { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-18px)} }

  /* FadeUp reveal */
  .fu { opacity:0; transform:translateY(40px); transition: opacity 0.8s cubic-bezier(0.16,1,0.3,1), transform 0.8s cubic-bezier(0.16,1,0.3,1); }
  .fu.vis { opacity:1; transform:translateY(0); }

  /* Marquee */
  @keyframes mq { from{transform:translateX(0)} to{transform:translateX(-50%)} }

  /* Char anim */
  @keyframes chIn { from{opacity:0;transform:translateY(48px) rotate(8deg)} to{opacity:1;transform:none} }
`;

/* ── SMOOTH SCROLL ENGINE ─────────────────────────────────────────────────── */
function useLenis() {
  useEffect(() => {
    let cur = 0, tgt = 0, raf;
    const el = document.getElementById("sc");
    const wrap = document.getElementById("sw");
    if (!el || !wrap) return;
    const setH = () => { wrap.style.height = el.scrollHeight + "px"; };
    setH();
    const ro = new ResizeObserver(setH); ro.observe(el);
    const tick = () => {
      tgt = window.scrollY;
      cur += (tgt - cur) * 0.085;
      if (Math.abs(tgt - cur) < 0.05) cur = tgt;
      el.style.transform = `translateY(${-cur}px)`;
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => { cancelAnimationFrame(raf); ro.disconnect(); };
  }, []);
}

/* ── INTERSECTION REVEAL ─────────────────────────────────────────────────── */
function useReveal() {
  useEffect(() => {
    const io = new IntersectionObserver(entries => {
      entries.forEach(e => { if (e.isIntersecting) e.target.classList.add("vis"); });
    }, { threshold: 0.1 });
    document.querySelectorAll(".fu").forEach(el => io.observe(el));
    return () => io.disconnect();
  }, []);
}

/* ── PRELOADER ───────────────────────────────────────────────────────────── */
function Preloader({ onDone }) {
  const [phase, setPhase] = useState("in");
  useEffect(() => {
    const t1 = setTimeout(() => setPhase("out"), 1500);
    const t2 = setTimeout(() => { setPhase("gone"); onDone(); }, 2700);
    return () => { clearTimeout(t1); clearTimeout(t2); };
  }, []);
  if (phase === "gone") return null;
  return (
    <div style={{ position:"fixed", inset:0, zIndex:9999, background:BG, display:"flex", alignItems:"center", justifyContent:"center",
      transform: phase==="out" ? "translateY(-100%)" : "translateY(0)",
      transition: phase==="out" ? "transform 1.1s cubic-bezier(0.76,0,0.24,1)" : "none" }}>
      <div className="serif" style={{ color:"#fff", fontSize:"clamp(20px,4vw,38px)", fontWeight:700,
        opacity: phase==="out" ? 0 : 1, transition:"opacity 0.5s ease",
        animation: phase==="in" ? "chIn 0.9s ease forwards" : "none" }}>
        Dhruv Singh <em style={{ color:RED }}>Rawat</em>
      </div>
    </div>
  );
}

/* ── PROGRESS BAR ────────────────────────────────────────────────────────── */
function ProgressBar() {
  const [p, setP] = useState(0);
  useEffect(() => {
    const h = () => { const d = document.documentElement; setP(d.scrollTop/(d.scrollHeight-d.clientHeight)*100); };
    window.addEventListener("scroll", h, { passive:true });
    return () => window.removeEventListener("scroll", h);
  }, []);
  return (
    <div style={{ position:"fixed", top:0, left:0, right:0, height:2, zIndex:300 }}>
      <div style={{ height:"100%", width:`${p}%`, background:RED, boxShadow:`0 0 8px ${RED}`, transition:"width 0.1s linear" }}/>
    </div>
  );
}

/* ── 3D ORB ──────────────────────────────────────────────────────────────── */
function OrbCanvas() {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current; if (!el) return;
    const W=el.clientWidth, H=el.clientHeight;
    const renderer = new THREE.WebGLRenderer({ antialias:true, alpha:true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio,1.5));
    renderer.setSize(W,H); renderer.setClearColor(0,0);
    el.appendChild(renderer.domElement);
    const scene=new THREE.Scene(), cam=new THREE.PerspectiveCamera(45,W/H,0.1,100);
    cam.position.z=4.5;
    const sGeo=new THREE.SphereGeometry(1.18,80,80);
    const sMat=new THREE.MeshStandardMaterial({color:0x1a0000,emissive:new THREE.Color(0xff1a1a),emissiveIntensity:0.18,roughness:0.82,metalness:0.12,transparent:true,opacity:0.82});
    const sphere=new THREE.Mesh(sGeo,sMat); scene.add(sphere);
    const pGeo=new THREE.SphereGeometry(1.22,64,64);
    const orig=new Float32Array(pGeo.attributes.position.array);
    const nOff=Float32Array.from({length:pGeo.attributes.position.count},()=>Math.random()*Math.PI*2);
    const pts=new THREE.Points(pGeo,new THREE.PointsMaterial({color:0xff3b3b,size:0.012,transparent:true,opacity:0.55}));
    scene.add(pts);
    scene.add(new THREE.Mesh(new THREE.SphereGeometry(1.55,32,32),new THREE.MeshBasicMaterial({color:0xff2200,transparent:true,opacity:0.055,side:THREE.BackSide})));
    scene.add(new THREE.Mesh(new THREE.SphereGeometry(1.82,32,32),new THREE.MeshBasicMaterial({color:0xff1100,transparent:true,opacity:0.022,side:THREE.BackSide})));
    const pl=new THREE.PointLight(0xff2200,3.5,8); pl.position.set(1.2,1.5,2); scene.add(pl);
    const pl2=new THREE.PointLight(0xff6633,1.2,6); pl2.position.set(-1.5,-1,1.5); scene.add(pl2);
    scene.add(new THREE.AmbientLight(0x111111,1));
    const mouse={x:0,y:0};
    const onM=e=>{mouse.x=(e.clientX/innerWidth)*2-1; mouse.y=-(e.clientY/innerHeight)*2+1;};
    window.addEventListener("mousemove",onM);
    let raf; const clk=new THREE.Clock();
    const tick=()=>{
      raf=requestAnimationFrame(tick); const t=clk.getElapsedTime();
      sphere.rotation.y+=0.003; sphere.rotation.x=Math.sin(t*0.04)*0.12;
      sphere.rotation.y+=(mouse.x*0.3-sphere.rotation.y)*0.008;
      sphere.rotation.x+=(mouse.y*0.2-sphere.rotation.x)*0.008;
      pts.rotation.copy(sphere.rotation);
      sphere.position.y=pts.position.y=Math.sin(t*0.4)*0.06;
      const pos=pGeo.attributes.position;
      for(let i=0;i<pos.count;i++){
        const ix=i*3,iy=ix+1,iz=ix+2,ox=orig[ix],oy=orig[iy],oz=orig[iz];
        const l=Math.sqrt(ox*ox+oy*oy+oz*oz),w=1+0.045*Math.sin(nOff[i]+t*0.9+oy/l*4.5);
        pos.setXYZ(i,ox/l*1.22*w,oy/l*1.22*w,oz/l*1.22*w);
      }
      pos.needsUpdate=true;
      sMat.emissiveIntensity=0.15+0.07*Math.sin(t*0.5);
      pl.intensity=3.2+0.8*Math.sin(t*0.6);
      renderer.render(scene,cam);
    };
    tick();
    const onR=()=>{cam.aspect=el.clientWidth/el.clientHeight;cam.updateProjectionMatrix();renderer.setSize(el.clientWidth,el.clientHeight);};
    window.addEventListener("resize",onR);
    return ()=>{cancelAnimationFrame(raf);window.removeEventListener("mousemove",onM);window.removeEventListener("resize",onR);renderer.dispose();if(el.contains(renderer.domElement))el.removeChild(renderer.domElement);};
  },[]);
  return <div ref={ref} style={{position:"absolute",inset:0,zIndex:0,opacity:0.72,pointerEvents:"none"}}/>;
}

/* ── INLINE SVG ICONS ────────────────────────────────────────────────────── */
const SVG_ICONS = {
  "Next.js":(<svg viewBox="0 0 128 128" width="48" height="48"><circle cx="64" cy="64" r="64" fill="#fff"/><path d="M106.317 112.014 49.167 38.4H38.4v51.179h8.614V49.514l52.335 67.197a64.46 64.46 0 0 0 7.968-4.697zM81.778 38.4h8.533v51.2h-8.533z" fill="#000"/></svg>),
  "Node.js":(<svg viewBox="0 0 128 128" width="48" height="48"><path fill="#83CD29" d="M112.771 30.334L68.14 4.503c-2.509-1.46-5.616-1.46-8.128 0L15.229 30.334C12.699 31.804 11 34.496 11 37.407v51.666c0 2.91 1.699 5.605 4.228 7.074L59.856 122c2.51 1.46 5.616 1.46 8.126 0l44.629-25.853c2.529-1.47 4.228-4.163 4.228-7.074V37.406c0-2.91-1.699-5.6-4.068-7.072z"/><path fill="#fff" d="M64 12.667l39.595 22.87v45.727L64 104.133 24.405 81.264V35.537z"/><path fill="#83CD29" d="M64 22l30 17.32v34.64L64 91.32 34 73.96V39.32z"/><path fill="#fff" d="M64 32l20 11.547v23.094L64 78.187 44 67.64V44.547z"/></svg>),
  "TypeScript":(<svg viewBox="0 0 128 128" width="48" height="48"><rect width="128" height="128" rx="6" fill="#3178C6"/><path fill="#fff" d="M74.14 47.23v10.68H53.33v60.43H42.1V57.91H21.29V47.23h52.85zm14.81 28.72c.54 3.94 3.74 5.28 8.2 5.28 4.15 0 7.08-1.74 7.08-4.7 0-2.56-1.81-4.08-6.29-5.04l-5.39-1.2c-7.48-1.68-11.22-5.18-11.22-11.52 0-7.49 5.86-12.17 14.39-12.17 8.76 0 14.43 4.48 14.82 11.9h-8.6c-.36-3.54-3.06-5.42-6.59-5.42-3.35 0-5.86 1.54-5.86 4.52 0 2.42 1.74 3.7 5.98 4.66l5.26 1.2c7.88 1.8 11.64 5.28 11.64 12.02 0 7.68-5.86 12.55-15.4 12.55-9.06 0-14.96-4.5-15.44-12.08h8.62z"/></svg>),
  "MongoDB":(<svg viewBox="0 0 128 128" width="48" height="48"><path fill="#439934" d="M87.89 18.09C81.37 9.67 75.54 1.17 64.47.01c0 0-.47 3.06-.47 6.56 0 6.72 2.94 11.62 6.33 15.67 7.03 8.33 9.28 17.45 9.28 17.45s.38 1.17.72 3.44c.23 1.51.38 3.54.38 6.06 0 8.91-2.26 27.11-2.26 27.11s6.42-10.78 10.19-27.06c1.79-7.72 2.25-14.53 2.25-19.84.01-4.64-.99-9.53-3-11.31z"/><path fill="#4faa41" d="M64.66 31.52s-1.6-13.34-7.53-20.87C50.46 2.47 42.88.5 38.22.09c-2.43 3.18-3.64 7.03-3.64 11.2 0 8.03 4.33 14.35 9.53 19.47 7.49 7.35 10.36 18.1 10.36 18.1s.76 3.11 1.03 8.47c0 0 2.39-8.22 6.34-15.97 1.97-3.84 3.18-6.72 2.82-9.84z"/><path fill="#57a843" d="M64 128c0 0 1.11-1.01 2.84-3.08 6.03-7.25 22.73-30.55 22.73-55.27 0-5.44-.84-10.63-2.38-15.51C83.82 41.7 76.8 33.37 64 28c-12.8 5.37-19.82 13.7-23.19 26.14-1.54 4.88-2.38 10.07-2.38 15.51 0 24.72 16.7 48.02 22.73 55.27C62.89 126.99 64 128 64 128z"/></svg>),
  "Supabase":(<svg viewBox="0 0 109 113" width="48" height="48"><defs><linearGradient id="sb1" x1="66.956%" x2="34.204%" y1="16.455%" y2="100%"><stop offset="0%" stopColor="#249361"/><stop offset="100%" stopColor="#3ECF8E"/></linearGradient></defs><path fill="url(#sb1)" d="M63.708 110.284c-2.86 3.601-8.658 1.628-8.727-2.97l-1.007-67.251h45.22c8.19 0 12.758 9.46 7.665 15.874l-43.151 54.347z"/><path fill="#3ECF8E" d="M45.317 2.071C48.177-1.53 53.975.443 54.044 5.041l.714 67.251H9.98c-8.19 0-12.759-9.46-7.665-15.875L45.317 2.071z"/></svg>),
  "Postman":(<svg viewBox="0 0 32 32" width="48" height="48"><circle cx="16" cy="16" r="16" fill="#FF6C37"/><path fill="#fff" d="M22.05 9.95a8.57 8.57 0 0 0-12.1 12.1 8.57 8.57 0 0 0 12.1-12.1zm-1.13 11a7 7 0 0 1-8.68.91l9.59-9.59a7 7 0 0 1-.91 8.68zm.91-9.82L12.24 20.72a7 7 0 0 1 9.59-9.59z"/></svg>),
  "JavaScript":(<svg viewBox="0 0 128 128" width="48" height="48"><rect width="128" height="128" rx="12" fill="#F7DF1E"/><path fill="#323330" d="M112 96.3c-1.9-11.8-10.8-16.9-22.1-19.4l-4.6-1c-5.8-1.4-7.4-4.2-7.1-7.2.4-3.6 3.4-5.9 8.5-5.9 4.7 0 8.1 1.8 9.5 6.1l13-4.3c-3-9.2-10.4-14.3-22.4-14.3-13.1 0-22.4 7.3-22.4 19.3 0 10.3 5.9 16.7 18.5 19.7l4.6 1.1c6.7 1.6 9.2 4.2 8.8 7.8-.4 4-3.8 6.5-9.8 6.5-6.5 0-10.7-3-12.5-8.9L61.9 100c3.5 10.4 12.1 16.5 25.5 16.5 14.7 0 24.5-7.7 24.6-20.2zM56.3 52h-14v39.3c0 8.3-3.3 11.1-8.7 11.1-5.1 0-7.7-3.4-9.7-7.2L11.6 99.7c3.4 7.4 10.6 13.3 22.2 13.3 13.3 0 22.5-7.2 22.5-23.8V52z"/></svg>),
  "Tailwind":(<svg viewBox="0 0 128 128" width="48" height="48"><rect width="128" height="128" rx="12" fill="#0F172A"/><path fill="#38BDF8" d="M64 28c-14.4 0-23.4 7.2-27 21.6 5.4-7.2 11.7-9.9 18.9-8.1 4.1 1 7 4 10.3 7.3C71.4 54.1 77.7 60 90 60c14.4 0 23.4-7.2 27-21.6-5.4 7.2-11.7 9.9-18.9 8.1-4.1-1-7-4-10.3-7.3C82.6 33.9 76.3 28 64 28zM37 60c-14.4 0-23.4 7.2-27 21.6 5.4-7.2 11.7-9.9 18.9-8.1 4.1 1 7 4 10.3 7.3C44.4 86.1 50.7 92 63 92c14.4 0 23.4-7.2 27-21.6-5.4 7.2-11.7 9.9-18.9 8.1-4.1-1-7-4-10.3-7.3C55.6 65.9 49.3 60 37 60z"/></svg>),
  "React Native":(<svg viewBox="0 0 128 128" width="48" height="48"><circle cx="64" cy="64" r="11.4" fill="#61DAFB"/><path fill="#61DAFB" d="M107.3 45.2c-2.2-.8-4.5-1.6-6.9-2.3.6-2.4 1.1-4.8 1.5-7.1 2.1-13-1.2-21.8-9.6-26.6-8.5-4.9-19.3-.8-31.2 11.1C49.2 8.3 38.4 4.2 29.9 9.1c-8.4 4.9-11.7 13.7-9.6 26.6.4 2.3.9 4.7 1.5 7.1-2.4.7-4.7 1.4-6.9 2.3C2.7 50 0 56.6 0 64s2.7 14 14.9 18.8c2.2.8 4.5 1.6 6.9 2.3-.6 2.4-1.1 4.8-1.5 7.1-2.1 13 1.2 21.8 9.6 26.6 8.5 4.9 19.3.8 31.2-11.1 11.9 11.9 22.7 16 31.2 11.1 8.4-4.9 11.7-13.7 9.6-26.6-.4-2.3-.9-4.7-1.5-7.1 2.4-.7 4.7-1.4 6.9-2.3C125.3 78 128 71.4 128 64s-2.7-14-20.7-18.8zM92.5 14.7c4.2 2.4 6.6 8.3 5.4 17.8-.3 2-.7 4.1-1.3 6.3-5-1.1-10.4-1.9-16-2.3-3.3-4.6-6.7-8.8-10.1-12.5 7.4-7.3 14.5-11.5 22-9.3zM64 24.2c2.3 2.6 4.6 5.5 6.8 8.8-4.5-.2-9-.2-13.5 0 2.2-3.3 4.5-6.2 6.7-8.8zm-28.8-9.5c7.5-2.2 14.6 2 22 9.3-3.4 3.7-6.8 7.9-10.1 12.5-5.6.4-11 1.2-16 2.3-.6-2.2-1-4.3-1.3-6.3-1.1-9.5 1.3-15.4 5.4-17.8zM11.5 64c0-4.3 3.5-9 11.4-12.8 2-.9 4.2-1.7 6.5-2.4 1.7 5.5 4 11.3 6.8 17.2-2.8 5.9-5 11.7-6.8 17.2-2.3-.7-4.5-1.5-6.5-2.4C15 79 11.5 68.3 11.5 64zm24.3 45.3c-4.2-2.4-6.6-8.3-5.4-17.8.3-2 .7-4.1 1.3-6.3 5 1.1 10.4 1.9 16 2.3 3.3 4.6 6.7 8.8 10.1 12.5-7.4 7.3-14.5 11.5-22 9.3zM64 103.8c-2.3-2.6-4.6-5.5-6.8-8.8 2.2.1 4.5.2 6.8.2 2.3 0 4.6-.1 6.8-.2-2.2 3.3-4.5 6.2-6.8 8.8zm28.5 9.5c-7.5 2.2-14.6-2-22-9.3 3.4-3.7 6.8-7.9 10.1-12.5 5.6-.4 11-1.2 16-2.3.6 2.2 1 4.3 1.3 6.3 1.2 9.5-1.2 15.4-5.4 17.8zm4.7-31.8c-1.7-5.5-4-11.3-6.8-17.2 2.8-5.9 5-11.7 6.8-17.2 2.3.7 4.5 1.5 6.5 2.4 7.9 3.8 11.4 8.5 11.4 12.8 0 4.3-3.5 9.3-11.4 13.2-2 .9-4.2 1.7-6.5 2z"/></svg>),
  "GitHub":(<svg viewBox="0 0 128 128" width="48" height="48"><rect width="128" height="128" rx="12" fill="#24292E"/><path fill="#fff" d="M64 18C38.5 18 18 38.5 18 64c0 20.4 13.2 37.7 31.5 43.8 2.3.4 3.1-1 3.1-2.2v-7.7c-12.8 2.8-15.5-6.2-15.5-6.2-2.1-5.3-5.1-6.7-5.1-6.7-4.2-2.8.3-2.8.3-2.8 4.6.3 7 4.7 7 4.7 4.1 7 10.7 5 13.3 3.8.4-2.9 1.6-5 2.9-6.1-10.2-1.2-20.9-5.1-20.9-22.6 0-5 1.8-9.1 4.7-12.3-.5-1.2-2-5.8.4-12 0 0 3.8-1.2 12.5 4.7 3.6-1 7.5-1.5 11.3-1.5 3.8 0 7.7.5 11.3 1.5 8.7-5.9 12.5-4.7 12.5-4.7 2.4 6.2.9 10.8.4 12 2.9 3.2 4.7 7.3 4.7 12.3 0 17.6-10.7 21.4-20.9 22.6 1.6 1.4 3.1 4.2 3.1 8.5v12.6c0 1.2.8 2.6 3.1 2.2C96.8 101.7 110 84.4 110 64 110 38.5 89.5 18 64 18z"/></svg>),
};

const TECH = [
  {name:"React",       svg:null, icon:"⚛️"},
  {name:"Next.js",     svg:"Next.js"},
  {name:"Node.js",     svg:"Node.js"},
  {name:"Express",     svg:null, icon:"🚂"},
  {name:"TypeScript",  svg:"TypeScript"},
  {name:"JavaScript",  svg:"JavaScript"},
  {name:"MongoDB",     svg:"MongoDB"},
  {name:"PostgreSQL",  svg:null, icon:"🐘"},
  {name:"Supabase",    svg:"Supabase"},
  {name:"Git",         svg:null, icon:"🔀"},
  {name:"React Native",svg:"React Native"},
  {name:"Clerk",       svg:null, icon:"🔐"},
  {name:"Tailwind",    svg:"Tailwind"},
  {name:"RAG",         svg:null, icon:"🧠"},
  {name:"Postman",     svg:"Postman"},
  {name:"GitHub",      svg:"GitHub"},
];

/* ── TECH ITEM ────────────────────────────────────────────────────────────── */
function TechItem({ t }) {
  const [h,setH]=useState(false);
  return (
    <div onMouseEnter={()=>setH(true)} onMouseLeave={()=>setH(false)}
      style={{display:"flex",flexDirection:"column",alignItems:"center",padding:"18px 22px",
        minWidth:110,flexShrink:0,cursor:"default",
        transform:h?"translateY(-5px)":"none",transition:"transform 0.35s cubic-bezier(0.16,1,0.3,1)"}}>
      <div style={{height:56,display:"flex",alignItems:"center",justifyContent:"center",marginBottom:10,
        filter:h?"none":"grayscale(0.25) brightness(0.8)",
        transform:h?"scale(1.15)":"scale(1)",transition:"all 0.35s cubic-bezier(0.16,1,0.3,1)"}}>
        {t.svg ? SVG_ICONS[t.svg] : <span style={{fontSize:42,lineHeight:1}}>{t.icon}</span>}
      </div>
      <p className="sans" style={{margin:0,color:h?RED:"#9BA3BF",fontSize:11,fontWeight:500,
        textAlign:"center",transition:"color 0.3s",letterSpacing:1,textTransform:"uppercase"}}>{t.name}</p>
    </div>
  );
}

/* ── TECH CAROUSEL ────────────────────────────────────────────────────────── */
function TechCarousel() {
  const [p1,setP1]=useState(false), [p2,setP2]=useState(false);
  const r1=TECH.slice(0,10), r2=TECH.slice(10);
  return (
    <div style={{padding:"80px 0",overflow:"hidden",borderTop:`1px solid ${BORDER}`,borderBottom:`1px solid ${BORDER}`}}>
      <div style={{padding:"0 6vw",marginBottom:48}}>
        <p className="sans" style={{color:RED,fontSize:11,letterSpacing:4,textTransform:"uppercase",marginBottom:12}}>// Tech Stack</p>
        <h2 className="serif" style={{fontSize:"clamp(28px,4vw,42px)",color:"#fff",fontWeight:700}}>
          Tools I <em>build</em> with
        </h2>
      </div>
      <div style={{overflow:"hidden",marginBottom:8}} onMouseEnter={()=>setP1(true)} onMouseLeave={()=>setP1(false)}>
        <div style={{display:"flex",width:"max-content",animation:"mq 32s linear infinite",animationPlayState:p1?"paused":"running"}}>
          {[...r1,...r1].map((t,i)=><TechItem key={i} t={t}/>)}
        </div>
      </div>
      <div style={{overflow:"hidden"}} onMouseEnter={()=>setP2(true)} onMouseLeave={()=>setP2(false)}>
        <div style={{display:"flex",width:"max-content",animation:"mq 26s linear infinite reverse",animationPlayState:p2?"paused":"running"}}>
          {[...r2,...r2].map((t,i)=><TechItem key={i} t={t}/>)}
        </div>
      </div>
      <p className="sans" style={{textAlign:"center",color:"#4B5563",fontSize:11,marginTop:20,letterSpacing:2,textTransform:"uppercase"}}>Hover to pause</p>
    </div>
  );
}

/* ── SECTION LABEL ────────────────────────────────────────────────────────── */
function Label({ text }) {
  return (
    <p className="sans" style={{color:RED,fontSize:11,letterSpacing:4,textTransform:"uppercase",
      fontWeight:500,marginBottom:16,display:"flex",alignItems:"center",gap:10}}>
      <span style={{width:28,height:1,background:RED,display:"inline-block"}}/>
      {text}
    </p>
  );
}

/* ── PILL ─────────────────────────────────────────────────────────────────── */
function Pill({children}) {
  const [h,setH]=useState(false);
  return <span onMouseEnter={()=>setH(true)} onMouseLeave={()=>setH(false)} className="sans"
    style={{display:"inline-block",padding:"4px 13px",borderRadius:999,fontSize:11,fontWeight:500,
      margin:"3px",cursor:"default",letterSpacing:0.5,transition:"all 0.25s",
      background:h?`${RED}20`:"rgba(255,255,255,0.04)",
      border:`1px solid ${h?RED:BORDER}`,color:h?RED:"#9BA3BF"}}>{children}</span>;
}

/* ── EXP CARD ─────────────────────────────────────────────────────────────── */
function ExpCard({role,company,period,location,bullets}) {
  return (
    <div className="reveal-card fu" style={{background:CARD,borderRadius:16,padding:"28px 32px",
      marginBottom:20,border:`1px solid ${BORDER}`}}>
      <div style={{display:"flex",justifyContent:"space-between",flexWrap:"wrap",gap:8,marginBottom:16}}>
        <div>
          <div className="serif" style={{color:"#fff",fontWeight:700,fontSize:18}}>{role}</div>
          <div className="sans" style={{color:RED,fontSize:13,fontWeight:500,marginTop:4,letterSpacing:0.5}}>{company}</div>
        </div>
        <div style={{textAlign:"right"}}>
          <div className="sans" style={{color:"#6B7280",fontSize:12,letterSpacing:0.5}}>{period}</div>
          <div className="sans" style={{color:"#4B5563",fontSize:11,marginTop:2}}>{location}</div>
        </div>
      </div>
      <ul style={{margin:0,padding:"0 0 0 16px"}}>
        {bullets.map((b,i)=><li key={i} className="sans" style={{color:"#9BA3BF",fontSize:14,lineHeight:1.8,marginBottom:6,fontWeight:300}}>{b}</li>)}
      </ul>
    </div>
  );
}

/* ── PROJECT CARD ─────────────────────────────────────────────────────────── */
function ProjectCard({title,desc,stack,github}) {
  const [h,setH]=useState(false);
  return (
    <div className="reveal-card fu" onMouseEnter={()=>setH(true)} onMouseLeave={()=>setH(false)}
      style={{background:CARD,borderRadius:16,padding:"32px",border:`1px solid ${BORDER}`,
        display:"flex",flexDirection:"column",height:"100%",
        transform:h?"translateY(-4px)":"none",
        boxShadow:h?`0 20px 60px rgba(0,0,0,0.4), 0 0 0 1px ${RED}33`:"none",
        transition:"transform 0.4s cubic-bezier(0.16,1,0.3,1), box-shadow 0.4s ease"}}>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:20}}>
        <div className="serif-italic" style={{color:`${RED}44`,fontSize:48,fontWeight:900,lineHeight:1}}>
          {title==="Neo Wealth"?"01":"02"}
        </div>
        <a href={github} target="_blank" rel="noreferrer" className="arrow-btn sans"
          style={{display:"inline-flex",alignItems:"center",gap:6,color:"#6B7280",fontSize:12,
            textDecoration:"none",padding:"6px 12px",border:`1px solid ${BORDER}`,borderRadius:8,
            letterSpacing:1,textTransform:"uppercase",transition:"all 0.25s"}}
          onMouseEnter={e=>{e.currentTarget.style.borderColor=RED;e.currentTarget.style.color=RED;}}
          onMouseLeave={e=>{e.currentTarget.style.borderColor=BORDER;e.currentTarget.style.color="#6B7280";}}>
          <Github size={12}/> <span className="arr">GitHub</span>
        </a>
      </div>
      <h3 className="serif" style={{color:"#fff",fontSize:22,fontWeight:700,marginBottom:12}}>{title}</h3>
      <p className="sans" style={{color:"#9BA3BF",fontSize:14,lineHeight:1.8,marginBottom:24,flex:1,fontWeight:300}}>{desc}</p>
      <div style={{display:"flex",flexWrap:"wrap",gap:6}}>
        {stack.map(s=><span key={s} className="sans" style={{fontSize:10,padding:"3px 10px",borderRadius:999,
          background:`${RED}12`,border:`1px solid ${RED}35`,color:RED,fontWeight:500,letterSpacing:0.5,textTransform:"uppercase"}}>{s}</span>)}
      </div>
    </div>
  );
}

/* ── TOAST ───────────────────────────────────────────────────────────────── */
function Toast({ message, type, visible }) {
  return (
    <div style={{
      position: "fixed", bottom: 32, right: 32, zIndex: 9999,
      display: "flex", alignItems: "center", gap: 12,
      padding: "16px 22px", borderRadius: 12,
      background: type === "success" ? "#0d1f14" : "#1f0d0d",
      border: `1px solid ${type === "success" ? "#4ade80" : RED}`,
      boxShadow: `0 8px 32px ${type === "success" ? "rgba(74,222,128,0.15)" : "rgba(255,59,59,0.15)"}`,
      opacity: visible ? 1 : 0,
      transform: visible ? "translateY(0)" : "translateY(16px)",
      transition: "opacity 0.4s ease, transform 0.4s ease",
      pointerEvents: "none",
      maxWidth: 340,
    }}>
      <span style={{ fontSize: 20 }}>{type === "success" ? "✅" : "❌"}</span>
      <div>
        <div className="sans" style={{ color: type === "success" ? "#4ade80" : RED,
          fontWeight: 600, fontSize: 13, marginBottom: 2 }}>
          {type === "success" ? "Message Sent!" : "Failed to Send"}
        </div>
        <div className="sans" style={{ color: "#9BA3BF", fontSize: 12, fontWeight: 300 }}>
          {message}
        </div>
      </div>
    </div>
  );
}

/* ── CONTACT FORM ─────────────────────────────────────────────────────────── */
// ↓ Replace these 3 values with your EmailJS credentials
const EMAILJS_SERVICE_ID = import.meta.env.VITE_EMAILJS_SERVICE_ID;
const EMAILJS_TEMPLATE_ID = import.meta.env.VITE_EMAILJS_TEMPLATE_ID;
const EMAILJS_PUBLIC_KEY = import.meta.env.VITE_EMAILJS_PUBLIC_KEY;

function ContactForm() {
  const [form, setForm] = useState({ name:"", email:"", message:"" });
  const [status, setStatus] = useState("idle");
  const [toast, setToast] = useState({ visible: false, type: "success", message: "" });
  const formRef = useRef(null);

  const showToast = (type, message) => {
    setToast({ visible: true, type, message });
    setTimeout(() => setToast(t => ({ ...t, visible: false })), 4000);
  };

  const inputStyle = (focused) => ({
    width:"100%", background:"rgba(255,255,255,0.03)",
    border:`1px solid ${focused ? RED : BORDER}`,
    borderRadius:10, padding:"14px 16px",
    color:"#fff", fontSize:14, fontFamily:"inherit", fontWeight:300,
    outline:"none", transition:"border 0.25s ease",
    boxSizing:"border-box",
  });

  const [focused, setFocused] = useState({});

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (EMAILJS_SERVICE_ID === "YOUR_SERVICE_ID") {
      setStatus("setup");
      return;
    }
    setStatus("sending");
    try {
      // Load EmailJS dynamically
      if (!window.emailjs) {
        await new Promise((res, rej) => {
          const s = document.createElement("script");
          s.src = "https://cdn.jsdelivr.net/npm/@emailjs/browser@4/dist/email.min.js";
          s.onload = res; s.onerror = rej;
          document.head.appendChild(s);
        });
        window.emailjs.init({ publicKey: EMAILJS_PUBLIC_KEY });
      }
      await window.emailjs.send(EMAILJS_SERVICE_ID, EMAILJS_TEMPLATE_ID, {
        name: form.name,
        email: form.email,
        message: form.message,
      });
      setStatus("success");
      setForm({ name:"", email:"", message:"" });
      showToast("success", "Your message has been delivered to Dhruv. Expect a reply soon!");
    } catch (err) {
      console.error(err);
      setStatus("error");
      showToast("error", "Something went wrong. Please try emailing directly.");
    }
  };

  return (
    <>
      <Toast visible={toast.visible} type={toast.type} message={toast.message} />
      <form ref={formRef} onSubmit={handleSubmit}
      style={{background:CARD,border:`1px solid ${BORDER}`,borderRadius:16,padding:"36px 32px",display:"flex",flexDirection:"column",gap:20}}>
      <p className="sans" style={{color:RED,fontSize:11,letterSpacing:3,textTransform:"uppercase",marginBottom:4}}>Send a message</p>

      {/* Name */}
      <div>
        <label className="sans" style={{color:"#6B7280",fontSize:11,letterSpacing:2,textTransform:"uppercase",display:"block",marginBottom:8}}>Name</label>
        <input value={form.name} onChange={e=>setForm(f=>({...f,name:e.target.value}))}
          onFocus={()=>setFocused(f=>({...f,name:true}))} onBlur={()=>setFocused(f=>({...f,name:false}))}
          placeholder="Your name" required
          style={inputStyle(focused.name)}/>
      </div>

      {/* Email */}
      <div>
        <label className="sans" style={{color:"#6B7280",fontSize:11,letterSpacing:2,textTransform:"uppercase",display:"block",marginBottom:8}}>Email</label>
        <input type="email" value={form.email} onChange={e=>setForm(f=>({...f,email:e.target.value}))}
          onFocus={()=>setFocused(f=>({...f,email:true}))} onBlur={()=>setFocused(f=>({...f,email:false}))}
          placeholder="your@email.com" required
          style={inputStyle(focused.email)}/>
      </div>

      {/* Message */}
      <div>
        <label className="sans" style={{color:"#6B7280",fontSize:11,letterSpacing:2,textTransform:"uppercase",display:"block",marginBottom:8}}>Message</label>
        <textarea value={form.message} onChange={e=>setForm(f=>({...f,message:e.target.value}))}
          onFocus={()=>setFocused(f=>({...f,message:true}))} onBlur={()=>setFocused(f=>({...f,message:false}))}
          placeholder="Tell me about your project or opportunity..." required rows={5}
          style={{...inputStyle(focused.message),resize:"vertical",minHeight:130}}/>
      </div>

      {/* Submit */}
      <button type="submit" disabled={status==="sending"} className="arrow-btn sans"
        style={{background:status==="success"?"#1a3a2a":RED,color:"#fff",border:"none",borderRadius:10,
          padding:"14px 28px",fontSize:12,fontWeight:500,cursor:status==="sending"?"not-allowed":"pointer",
          fontFamily:"inherit",letterSpacing:2,textTransform:"uppercase",
          transition:"all 0.3s ease",display:"flex",alignItems:"center",justifyContent:"center",gap:8,
          boxShadow:status==="success"?"none":`0 0 20px ${RED}33`,opacity:status==="sending"?0.7:1}}
        onMouseEnter={e=>{if(status!=="sending")e.currentTarget.style.transform="translateY(-2px)";}}
        onMouseLeave={e=>{e.currentTarget.style.transform="none";}}>
        {status==="sending" ? "Sending..." :
         status==="success" ? "✓ Message Sent!" :
         status==="error"   ? "Failed — Try Again" :
         status==="setup"   ? "⚙ Configure EmailJS First" :
         <><span className="arr">Send Message</span> <ArrowRight size={14}/></>}
      </button>

    </form>
    </>
  );
}

/* ── MAIN ─────────────────────────────────────────────────────────────────── */
export default function Portfolio() {
  const [ready,setReady]=useState(false);
  const [scrolled,setScrolled]=useState(false);
  const [active,setActive]=useState("about");

  useLenis();

  useReveal();

  useEffect(()=>{
    const h=()=>setScrolled(window.scrollY>40);
    window.addEventListener("scroll",h,{passive:true});
    return ()=>window.removeEventListener("scroll",h);
  },[]);

  useEffect(()=>{
    if(!ready) return;
    const ids=["about","experience","projects","skills","achievements","contact"];
    const io=new IntersectionObserver(entries=>{
      entries.forEach(e=>{ if(e.isIntersecting) setActive(e.target.id); });
    },{threshold:0.35});
    ids.forEach(id=>{ const el=document.getElementById(id); if(el) io.observe(el); });
    return ()=>io.disconnect();
  },[ready]);

  const scrollTo = id => {
    const el = document.getElementById(id);
    if (!el) return;
    const offset = el.getBoundingClientRect().top + window.scrollY - 70;
    window.scrollTo({ top: offset, behavior: "smooth" });
  };
  const nav=["about","experience","projects","skills","achievements","contact"];

  return (
    <>
      <style>{FONTS}</style>
      <Preloader onDone={()=>setReady(true)}/>
      <ProgressBar/>

      <div id="sw" style={{position:"relative"}}>
        <div id="sc">
          <div style={{background:BG,color:"#fff",minHeight:"100vh",overflowX:"hidden"}}>

            {/* ── NAV ── */}
            <nav style={{position:"fixed",top:2,left:0,right:0,zIndex:200,height:64,
              background:scrolled?`${BG}F2`:"transparent",
              backdropFilter:scrolled?"blur(20px)":"none",
              borderBottom:scrolled?`1px solid ${BORDER}`:"none",
              transition:"all 0.4s ease",padding:"0 6vw",
              display:"flex",alignItems:"center",justifyContent:"flex-end",gap:32}}>
              {nav.map(n=>(
                <button key={n} onClick={()=>scrollTo(n)} className={`nav-link sans ${active===n?"active":""}`}
                  style={{background:"none",border:"none",cursor:"pointer",fontFamily:"inherit",
                    fontSize:11,fontWeight:500,letterSpacing:2,textTransform:"uppercase",padding:"4px 0",
                    color:active===n?RED:"#9BA3BF",transition:"color 0.25s"}}>
                  {n}
                </button>
              ))}
            </nav>

            {/* ── HERO ── */}
            <section style={{minHeight:"100vh",display:"flex",alignItems:"center",
              padding:"0 6vw",position:"relative",overflow:"hidden",
              borderBottom:`1px solid ${BORDER}`}}>
              <OrbCanvas/>
              <div style={{position:"absolute",inset:0,zIndex:1,pointerEvents:"none",
                background:`radial-gradient(ellipse at center, transparent 38%, ${BG}CC 75%, ${BG} 100%)`}}/>

              {/* 2-col hero grid */}
              <div style={{position:"relative",zIndex:2,width:"100%",maxWidth:1100,margin:"0 auto",
                display:"grid",gridTemplateColumns:"1fr auto",gap:40,alignItems:"center"}}>
                <div>
                  <p className="sans" style={{color:RED,fontSize:11,letterSpacing:4,
                    textTransform:"uppercase",marginBottom:24,
                    opacity:ready?1:0,transform:ready?"none":"translateY(-16px)",
                    transition:"all 0.7s cubic-bezier(0.16,1,0.3,1) 0.3s"}}>
                    Full-Stack &amp; AI Engineer
                  </p>

                  {/* Char-by-char with Playfair */}
                  <h1 className="serif" style={{fontSize:"clamp(44px,7vw,88px)",fontWeight:900,lineHeight:1.05,
                    letterSpacing:-2,margin:"0 0 8px"}}>
                    {"Dhruv Singh".split("").map((ch,i)=>(
                      <span key={i} style={{display:"inline-block",whiteSpace:ch===" "?"pre":"normal",
                        opacity:ready?1:0,transform:ready?"none":"translateY(48px) rotate(8deg)",
                        transition:`all 0.8s cubic-bezier(0.16,1,0.3,1) ${0.4+i*0.03}s`}}>{ch===" "?"\u00A0":ch}</span>
                    ))}
                  </h1>
                  <h1 className="serif-italic" style={{fontSize:"clamp(44px,7vw,88px)",fontWeight:900,
                    lineHeight:1.05,letterSpacing:-2,margin:"0 0 32px",color:RED}}>
                    {"Rawat.".split("").map((ch,i)=>(
                      <span key={i} style={{display:"inline-block",
                        opacity:ready?1:0,transform:ready?"none":"translateY(48px) rotate(8deg)",
                        transition:`all 0.8s cubic-bezier(0.16,1,0.3,1) ${0.7+i*0.05}s`}}>{ch}</span>
                    ))}
                  </h1>

                  <p className="sans" style={{color:"#9BA3BF",fontSize:"clamp(15px,1.8vw,18px)",
                    lineHeight:1.8,maxWidth:520,marginBottom:40,fontWeight:300,
                    opacity:ready?1:0,transform:ready?"none":"translateY(20px)",
                    transition:"all 0.8s ease 1.1s"}}>
                    Building scalable full-stack and AI-powered applications that solve real problems.
                  </p>

                  <div style={{display:"flex",gap:16,flexWrap:"wrap",
                    opacity:ready?1:0,transform:ready?"none":"translateY(20px)",
                    transition:"all 0.8s ease 1.3s"}}>
                    <button onClick={()=>scrollTo("projects")} className="arrow-btn sans"
                      style={{background:RED,color:"#fff",border:"none",borderRadius:8,
                        padding:"14px 28px",fontSize:12,fontWeight:500,cursor:"pointer",fontFamily:"inherit",
                        letterSpacing:2,textTransform:"uppercase",transition:"all 0.3s ease",
                        boxShadow:`0 0 28px ${RED}44`,display:"flex",alignItems:"center",gap:8}}
                      onMouseEnter={e=>{e.currentTarget.style.transform="translateY(-3px)";e.currentTarget.style.boxShadow=`0 0 44px ${RED}77`;}}
                      onMouseLeave={e=>{e.currentTarget.style.transform="none";e.currentTarget.style.boxShadow=`0 0 28px ${RED}44`;}}>
                      View Projects <span className="arr"><ArrowRight size={14}/></span>
                    </button>
                    <button onClick={()=>scrollTo("contact")} className="sans"
                      style={{background:"transparent",color:"#fff",border:`1px solid ${BORDER}`,
                        borderRadius:8,padding:"14px 28px",fontSize:12,fontWeight:500,
                        cursor:"pointer",fontFamily:"inherit",letterSpacing:2,
                        textTransform:"uppercase",transition:"all 0.3s ease"}}
                      onMouseEnter={e=>{e.currentTarget.style.borderColor=RED;e.currentTarget.style.color=RED;e.currentTarget.style.transform="translateY(-3px)";}}
                      onMouseLeave={e=>{e.currentTarget.style.borderColor=BORDER;e.currentTarget.style.color="#fff";e.currentTarget.style.transform="none";}}>
                      Get in Touch
                    </button>
                  </div>
                </div>

                {/* Right: floating stats */}
                <div style={{display:"flex",flexDirection:"column",gap:20,
                  animation:"float 5s ease-in-out infinite",
                  opacity:ready?1:0,transition:"opacity 0.8s ease 1.5s"}}>
                  {[["7.85","CGPA"],["3+","Internships"],["2+","Projects"]].map(([n,l])=>(
                    <div key={l} style={{textAlign:"center",padding:"20px 28px",
                      background:CARD,border:`1px solid ${BORDER}`,borderRadius:14}}>
                      <div className="serif-italic" style={{color:RED,fontSize:32,fontWeight:900}}>{n}</div>
                      <div className="sans" style={{color:"#6B7280",fontSize:10,marginTop:4,letterSpacing:2,textTransform:"uppercase"}}>{l}</div>
                    </div>
                  ))}
                </div>
              </div>
            </section>

            {/* ── ABOUT ── */}
            <section id="about" style={{padding:"100px 6vw",maxWidth:1100,margin:"0 auto",borderBottom:`1px solid ${BORDER}`}}>
              <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(300px,1fr))",gap:64,alignItems:"start"}}>
                <div className="fu">
                  <Label text="About"/>
                  <h2 className="serif" style={{fontSize:"clamp(28px,4vw,44px)",fontWeight:700,lineHeight:1.2,
                    marginBottom:24,color:"#fff"}}>
                    Passionate about building things that <em style={{color:RED}}>matter.</em>
                  </h2>
                  <p className="sans" style={{color:"#9BA3BF",lineHeight:1.9,fontSize:15,marginBottom:16,fontWeight:300}}>
                    I'm a Computer Science Engineering student at Graphic Era University, graduating in 2026. I specialize in full-stack development, AI systems, and backend engineering — turning ideas into scalable, production-ready products.
                  </p>
                  <p className="sans" style={{color:"#9BA3BF",lineHeight:1.9,fontSize:15,fontWeight:300}}>
                    From automating workflows at Salesforce to building AI finance chatbots at Edunet Foundation, I focus on impact-driven engineering.
                  </p>
                </div>
                <div style={{display:"flex",flexDirection:"column",gap:14}}>
                  {[
                    {icon:<GraduationCap size={16}/>,label:"Education",val:"B.Tech CSE, Graphic Era University (2022–2026)"},
                    {icon:<MapPin size={16}/>,label:"Location",val:"Dehradun, Uttarakhand, India"},
                    {icon:<Target size={16}/>,label:"Focus",val:"Full-Stack Development integrated with AI Systems, AI Agents"},
                    {icon:<Mail size={16}/>,label:"Email",val:"rawatdhruv200.dr@gmail.com"},
                  ].map(({icon,label,val},i)=>(
                    <div key={label} className="fu" style={{transitionDelay:`${i*0.08}s`,
                      display:"flex",gap:14,alignItems:"flex-start",
                      background:CARD,border:`1px solid ${BORDER}`,borderRadius:12,padding:"16px 18px"}}>
                      <span style={{color:RED,marginTop:2,flexShrink:0}}>{icon}</span>
                      <div>
                        <div className="sans" style={{color:"#6B7280",fontSize:10,letterSpacing:2,
                          textTransform:"uppercase",marginBottom:4}}>{label}</div>
                        <div className="sans" style={{color:"#E5E7EB",fontSize:14,fontWeight:300}}>{val}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </section>

            {/* ── EXPERIENCE ── */}
            <section id="experience" style={{padding:"100px 6vw",maxWidth:1100,margin:"0 auto",borderBottom:`1px solid ${BORDER}`}}>
              <div className="fu" style={{marginBottom:56}}>
                <Label text="Experience"/>
                <h2 className="serif" style={{fontSize:"clamp(28px,4vw,44px)",fontWeight:700,color:"#fff"}}>
                  Where I've <em style={{color:RED}}>worked</em>
                </h2>
              </div>
              {[
                {role:"Developer Intern",company:"Salesforce",period:"May 2025 – July 2025",location:"Remote",
                  bullets:["Engineered 12+ automated workflows using Flow Builder, Workflow Rules, and Process Builder — eliminating 36+ hours of manual processing.",
                    "Optimized Apex codebase achieving 40% reduction in execution time and 95%+ code coverage.",
                    "Improved platform response rates by 2.3 seconds through targeted performance enhancements."]},
                {role:"AI & Cloud Intern",company:"Edunet Foundation",period:"July 2025 – Aug 2025",location:"Remote",
                  bullets:["Designed a conversational AI finance chatbot on IBM Cloud with Watsonx.ai — 500+ queries/day at 90% accuracy, reducing response time from minutes to 30 seconds.",
                    "Implemented ReAct agent architecture using LangGraph to scrape 10+ financial websites for multi-step financial reasoning."]},
                {role:"React Native Developer Intern",company:"FixDukaan (Startup)",period:"Feb 2025 – June 2025",location:"Hybrid",
                  bullets:["Developed core features for a cross-platform mobile app using React Native, Node.js, Express, and MongoDB with 15+ RESTful API endpoints.",
                    "Maintained 90%+ test coverage collaborating with a 3-member dev team using Git workflows."]},
              ].map((exp,i)=>(
                <div key={exp.company} style={{transitionDelay:`${i*0.1}s`}}>
                  <ExpCard {...exp}/>
                </div>
              ))}
            </section>

            {/* ── PROJECTS ── */}
            <section id="projects" style={{padding:"100px 6vw",maxWidth:1100,margin:"0 auto",borderBottom:`1px solid ${BORDER}`}}>
              <div className="fu" style={{marginBottom:56}}>
                <Label text="Projects"/>
                <h2 className="serif" style={{fontSize:"clamp(28px,4vw,44px)",fontWeight:700,color:"#fff"}}>
                  Things I've <em style={{color:RED}}>built</em>
                </h2>
              </div>
              <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(320px,1fr))",gap:24}}>
                {[
                  {title:"Neo Wealth",desc:"AI-powered personal finance platform with automated receipt scanning (95% OCR accuracy), intelligent budget alerts, recurring transaction automation, and monthly AI financial reports.",
                    stack:["Next.js","TypeScript","Prisma","PostgreSQL","Gemini AI","Clerk","Arcjet","Inngest"],github:"https://github.com/dhruvrawat2468"},
                  {title:"Event Booking",desc:"Scalable event booking platform with automated invitation card generation, 20+ RESTful API endpoints for event CRUD, user management, and booking workflows — confirmation time reduced to 15 seconds.",
                    stack:["React.js","Node.js","Express.js","MongoDB","JavaScript"],github:"https://github.com/dhruvrawat2468"},
                ].map((p,i)=>(
                  <div key={p.title} style={{transitionDelay:`${i*0.12}s`}}>
                    <ProjectCard {...p}/>
                  </div>
                ))}
              </div>
            </section>

            {/* ── TECH STACK CAROUSEL ── */}
            <TechCarousel/>

            {/* ── SKILLS ── */}
            <section id="skills" style={{padding:"100px 6vw",maxWidth:1100,margin:"0 auto",borderBottom:`1px solid ${BORDER}`}}>
              <div className="fu" style={{marginBottom:56}}>
                <Label text="Skills"/>
                <h2 className="serif" style={{fontSize:"clamp(28px,4vw,44px)",fontWeight:700,color:"#fff"}}>
                  What I <em style={{color:RED}}>know</em>
                </h2>
              </div>
              <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(260px,1fr))",gap:24}}>
                {[
                  {title:"Languages",items:["C++","C","JavaScript","TypeScript","SQL"]},
                  {title:"Frameworks & Libraries",items:["React.js","Next.js","Node.js","Express.js","React Native"]},
                  {title:"Tools & Technologies",items:["Git/GitHub","MongoDB","Supabase","PostgreSQL","Postman","Clerk Auth","Arcjet","Inngest","RAG"]},
                ].map(({title,items},i)=>(
                  <div key={title} className="fu" style={{transitionDelay:`${i*0.1}s`,
                    background:CARD,border:`1px solid ${BORDER}`,borderRadius:16,padding:"28px 24px"}}>
                    <p className="sans" style={{color:RED,fontSize:10,letterSpacing:3,textTransform:"uppercase",
                      fontWeight:500,marginBottom:20}}>{title}</p>
                    <div style={{display:"flex",flexWrap:"wrap"}}>{items.map(s=><Pill key={s}>{s}</Pill>)}</div>
                  </div>
                ))}
              </div>
            </section>

            {/* ── ACHIEVEMENTS ── */}
            <section id="achievements" style={{padding:"100px 6vw",maxWidth:1100,margin:"0 auto",borderBottom:`1px solid ${BORDER}`}}>
              <div className="fu" style={{marginBottom:56}}>
                <Label text="Achievements & Leadership"/>
                <h2 className="serif" style={{fontSize:"clamp(28px,4vw,44px)",fontWeight:700,color:"#fff"}}>
                  Beyond the <em style={{color:RED}}>code</em>
                </h2>
              </div>
              <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(300px,1fr))",gap:24}}>
                {[
                  {icon:"🏆",title:"Best Delegate — 1st Place",org:"Aarambh MUN, Dolphin Institute, Dehradun",
                    desc:"Represented Marshall Islands at UNCSW committee. Secured top position among 50+ delegates."},
                  {icon:"⚖️",title:"Vice Chairperson, UNSC Committee",org:"Aryan School MUN",
                    desc:"Led procedural debate for 40+ delegates, moderated resolutions, and supervised parliamentary procedure."},
                ].map(({icon,title,org,desc},i)=>(
                  <div key={title} className="reveal-card fu" style={{transitionDelay:`${i*0.1}s`,
                    background:CARD,border:`1px solid ${BORDER}`,borderRadius:16,padding:"32px 28px"}}>
                    <div style={{fontSize:36,marginBottom:20}}>{icon}</div>
                    <div className="serif" style={{color:"#fff",fontWeight:700,fontSize:18,marginBottom:8}}>{title}</div>
                    <div className="sans" style={{color:RED,fontSize:12,marginBottom:14,letterSpacing:0.5}}>{org}</div>
                    <div className="sans" style={{color:"#9BA3BF",fontSize:14,lineHeight:1.8,fontWeight:300}}>{desc}</div>
                  </div>
                ))}
              </div>
            </section>

            {/* ── CONTACT ── */}
            <section id="contact" style={{padding:"120px 6vw",maxWidth:1100,margin:"0 auto"}}>
              <div className="fu" style={{marginBottom:64,textAlign:"center"}}>
                <Label text="Contact"/>
                <h2 className="serif" style={{fontSize:"clamp(32px,5vw,64px)",fontWeight:900,
                  lineHeight:1.1,marginBottom:20,color:"#fff"}}>
                  Let's build something <em style={{color:RED}}>great</em><br/>together.
                </h2>
                <p className="sans" style={{color:"#9BA3BF",fontSize:16,maxWidth:460,margin:"0 auto",
                  lineHeight:1.8,fontWeight:300}}>
                  Open to full-time roles, internships, and exciting collaborations.
                </p>
              </div>

              <div className="fu" style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(300px,1fr))",gap:48,alignItems:"start"}}>

                {/* Left: Email Form */}
                <ContactForm />

                {/* Right: Links */}
                <div style={{display:"flex",flexDirection:"column",gap:16}}>
                  <p className="sans" style={{color:"#6B7280",fontSize:11,letterSpacing:3,textTransform:"uppercase",marginBottom:8}}>Or reach out directly</p>
                  {[
                    {label:"LinkedIn",href:"https://linkedin.com/in/dhruv-singh-rawat-a82b39296",icon:<Linkedin size={16}/>},
                    {label:"GitHub",href:"https://github.com/dhruvrawat2468",icon:<Github size={16}/>},
                  ].map(({label,href,icon})=>(
                    <a key={label} href={href} target="_blank" rel="noreferrer"
                      style={{display:"inline-flex",alignItems:"center",gap:12,padding:"18px 24px",
                        borderRadius:12,background:CARD,border:`1px solid ${BORDER}`,
                        color:"#E5E7EB",fontSize:13,fontWeight:500,textDecoration:"none",
                        letterSpacing:1,transition:"all 0.3s ease"}}
                      onMouseEnter={e=>{e.currentTarget.style.borderColor=RED;e.currentTarget.style.color=RED;e.currentTarget.style.transform="translateY(-3px)";e.currentTarget.style.boxShadow=`0 0 24px ${RED}20`;}}
                      onMouseLeave={e=>{e.currentTarget.style.borderColor=BORDER;e.currentTarget.style.color="#E5E7EB";e.currentTarget.style.transform="none";e.currentTarget.style.boxShadow="none";}}>
                      <span style={{color:RED}}>{icon}</span>{label}
                    </a>
                  ))}


                </div>
              </div>
            </section>

            <footer style={{borderTop:`1px solid ${BORDER}`,padding:"24px 6vw",
              display:"flex",justifyContent:"center"}}>
              <span className="sans" style={{color:"#4B5563",fontSize:11,letterSpacing:2,textTransform:"uppercase"}}>
                © 2025 Dhruv Singh Rawat
              </span>
            </footer>

          </div>
        </div>
      </div>
    </>
  );
}
