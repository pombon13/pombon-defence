import { useState, useEffect } from "react";

// ── Pombon SVG (matches game version) ──────────────────────
const PombonSVG = ({ size = 80, float = false }) => (
  <svg
    width={size} height={size} viewBox="0 0 80 80"
    style={{ animation: float ? "float 2.8s ease-in-out infinite" : "none", display: "block" }}
  >
    {[0,30,60,90,120,150,180,210,240,270,300,330].map((a, i) => {
      const r = a * Math.PI / 180, r1 = 23, r2 = 33 + (i % 3) * 3;
      const x1 = 40 + r1 * Math.cos(r), y1 = 40 + r1 * Math.sin(r);
      const lx = 40 + (r2+2) * Math.cos((a-8)*Math.PI/180), ly = 40 + (r2+2) * Math.sin((a-8)*Math.PI/180);
      const rx = 40 + (r2+2) * Math.cos((a+8)*Math.PI/180), ry = 40 + (r2+2) * Math.sin((a+8)*Math.PI/180);
      const x2 = 40 + r2 * Math.cos(r), y2 = 40 + r2 * Math.sin(r);
      return <polygon key={i} points={`${x1},${y1} ${lx},${ly} ${x2},${y2} ${rx},${ry}`} fill="#F4A800" stroke="#C88000" strokeWidth="0.4"/>;
    })}
    <circle cx="40" cy="40" r="22" fill="#F5B800" stroke="#D49000" strokeWidth="1"/>
    <ellipse cx="40" cy="45" rx="13" ry="10" fill="#FDDA6A" opacity="0.7"/>
    <circle cx="40" cy="14" r="7" fill="#F5B800" stroke="#D49000" strokeWidth="0.8"/>
    <circle cx="40" cy="14" r="4.5" fill="#FDDA6A"/>
    <ellipse cx="40" cy="21" rx="6" ry="4" fill="#F5B800"/>
    <circle cx="31" cy="36" r="6" fill="white" stroke="#1a1a1a" strokeWidth="1.2"/>
    <circle cx="49" cy="36" r="6" fill="white" stroke="#1a1a1a" strokeWidth="1.2"/>
    <circle cx="31" cy="36" r="3.8" fill="#1a1a1a"/>
    <circle cx="49" cy="36" r="3.8" fill="#1a1a1a"/>
    <circle cx="29.5" cy="34.5" r="1.5" fill="white"/>
    <circle cx="47.5" cy="34.5" r="1.5" fill="white"/>
    <ellipse cx="40" cy="42" rx="3" ry="2.2" fill="#E8302A"/>
    <path d="M33 46 Q40 53 47 46" fill="#CC2020" stroke="#991010" strokeWidth="0.8"/>
    <ellipse cx="40" cy="51" rx="5" ry="3.5" fill="#FF8080"/>
    <ellipse cx="25" cy="42" rx="5" ry="3" fill="#FF9966" opacity="0.35"/>
    <ellipse cx="55" cy="42" rx="5" ry="3" fill="#FF9966" opacity="0.35"/>
  </svg>
);

// ── Enemy preview cards ─────────────────────────────────────
const ENEMIES = [
  { emoji:"👻", name:"Shadow Ghost",  desc:"Fast & sneaky. Your first challenge.",      wave:"Wave 1", col:"#9966CC" },
  { emoji:"🟢", name:"Toxic Slime",   desc:"Slow but tanky. Takes lots of bullets.",    wave:"Wave 1", col:"#44BB44" },
  { emoji:"⚡", name:"Speeder",        desc:"Blazing fast, dies quick. Hard to target.", wave:"Wave 3", col:"#FFAA00" },
  { emoji:"↯",  name:"Zigzagger",     desc:"Swerves side to side — unpredictable!",     wave:"Wave 3", col:"#FF66CC" },
  { emoji:"🔴", name:"Fire Dragon",   desc:"Tough and powerful. High HP.",              wave:"Wave 5", col:"#DD3311" },
  { emoji:"🔵", name:"Ice Spirit",    desc:"Medium threat. Spiky ice body.",            wave:"Wave 5", col:"#88CCFF" },
  { emoji:"🛡",  name:"Tank",          desc:"Insane HP, super slow. A bullet sponge.",  wave:"Wave 5", col:"#778899" },
  { emoji:"✦",  name:"Teleporter",   desc:"Teleports next to you when far away.",      wave:"Wave 7", col:"#CC44FF" },
  { emoji:"🔫", name:"Shooter",       desc:"Keeps distance & fires bullets at you!",   wave:"Wave 7", col:"#FF4444" },
  { emoji:"💥", name:"Splitter",      desc:"Splits into 2 minis when killed.",          wave:"Wave 7", col:"#FFCC00" },
  { emoji:"👤", name:"Phantom",       desc:"Invisible! Only hittable when it flickers.",wave:"Wave 10",col:"#8888FF" },
  { emoji:"⚠️", name:"Dark Boss",     desc:"Every 5 waves. Massive, brutal, angry.",   wave:"Wave 5",  col:"#FF2200" },
  { emoji:"💀", name:"Mega Boss",     desc:"The final nightmare. Good luck.",           wave:"Wave 10", col:"#880000" },
];

const POWERUPS = [
  { icon:"⚡", name:"Rapid Fire",  desc:"Shoots 3x faster for 5 seconds",       col:"#FFD700" },
  { icon:"🔱", name:"Triple Shot", desc:"Fires 3 bullets at once for 6 seconds", col:"#4ECDC4" },
  { icon:"🛡️", name:"Shield",      desc:"Blocks the next 3 hits completely",     col:"#6BCB77" },
  { icon:"💥", name:"NUKE",        desc:"Instantly destroys every enemy on screen",col:"#FF6B6B" },
];

// ── Styles ──────────────────────────────────────────────────
const CSS = `
  @keyframes float    { 0%,100%{transform:translateY(0)}50%{transform:translateY(-14px)} }
  @keyframes pulse    { 0%,100%{transform:scale(1)}50%{transform:scale(1.06)} }
  @keyframes fadeUp   { from{opacity:0;transform:translateY(24px)}to{opacity:1;transform:translateY(0)} }
  @keyframes shimmer  { 0%{background-position:0% 50%}100%{background-position:200% 50%} }
  @keyframes spin     { from{transform:rotate(0deg)}to{transform:rotate(360deg)} }
  @keyframes glow     { 0%,100%{box-shadow:0 0 20px rgba(244,200,66,0.3)}50%{box-shadow:0 0 40px rgba(244,200,66,0.7)} }
  @keyframes starfall { 0%{transform:translateY(-10px);opacity:0}100%{transform:translateY(110vh);opacity:0.6} }

  * { box-sizing:border-box; margin:0; padding:0; }

  .nav {
    position:fixed; top:0; left:0; right:0; z-index:100;
    background:rgba(5,0,16,0.92); backdrop-filter:blur(14px);
    border-bottom:1px solid rgba(244,200,66,0.12);
    display:flex; align-items:center; justify-content:space-between;
    padding:12px 28px; gap:12px;
  }
  .nav-logo {
    font-family:'Fredoka One',cursive; font-size:22px; color:#F4C842;
    cursor:pointer; display:flex; align-items:center; gap:8px;
    text-shadow:0 0 20px rgba(244,200,66,0.4);
  }
  .nav-links { display:flex; gap:6px; }
  .nav-btn {
    background:transparent; border:1px solid rgba(255,255,255,0.1);
    color:#888; padding:8px 16px; border-radius:20px;
    font-size:13px; font-weight:800; cursor:pointer;
    font-family:'Nunito',sans-serif; transition:all 0.15s;
  }
  .nav-btn:hover, .nav-btn.active {
    border-color:#F4C842; color:#F4C842;
    background:rgba(244,200,66,0.08);
  }
  .nav-play {
    background:linear-gradient(135deg,#F4C842,#E8A800);
    color:#1a0a00; border:none; padding:9px 22px; border-radius:20px;
    font-size:13px; font-weight:900; cursor:pointer;
    font-family:'Nunito',sans-serif; transition:all 0.15s;
    box-shadow:0 2px 12px rgba(244,200,66,0.3);
  }
  .nav-play:hover { transform:scale(1.05); box-shadow:0 4px 20px rgba(244,200,66,0.5); }

  .page { min-height:100vh; padding-top:60px; }

  /* HOME */
  .hero {
    min-height:100vh; padding-top:60px;
    background:radial-gradient(ellipse at 50% 30%, #1a0535 0%, #050010 65%);
    display:flex; flex-direction:column; align-items:center;
    justify-content:center; text-align:center; padding:80px 24px 60px; position:relative; overflow:hidden;
  }
  .hero-badge {
    background:rgba(244,200,66,0.12); border:1px solid rgba(244,200,66,0.3);
    padding:5px 16px; border-radius:20px; font-size:12px; font-weight:900;
    color:#F4C842; margin-bottom:20px; animation:fadeUp 0.5s ease;
    letter-spacing:1px; text-transform:uppercase;
  }
  .hero-title {
    font-family:'Fredoka One',cursive;
    font-size:clamp(44px,10vw,96px);
    line-height:1; margin-bottom:16px;
    background:linear-gradient(135deg,#FFE566,#F4C842,#FF8800);
    -webkit-background-clip:text; -webkit-text-fill-color:transparent;
    background-clip:text; animation:fadeUp 0.5s ease 0.1s both;
    filter:drop-shadow(0 0 40px rgba(244,200,66,0.3));
  }
  .hero-sub {
    font-size:clamp(15px,3vw,20px); color:#8899BB; max-width:520px;
    line-height:1.6; margin-bottom:36px;
    animation:fadeUp 0.5s ease 0.2s both;
  }
  .hero-btns { display:flex; gap:12px; flex-wrap:wrap; justify-content:center; animation:fadeUp 0.5s ease 0.3s both; }
  .btn-primary {
    background:linear-gradient(135deg,#F4C842,#E8A800);
    color:#1a0a00; border:none; padding:16px 48px; border-radius:50px;
    font-size:18px; font-weight:900; cursor:pointer; font-family:'Nunito',sans-serif;
    box-shadow:0 4px 24px rgba(244,200,66,0.35); transition:all 0.15s;
    animation:glow 2s ease-in-out infinite;
  }
  .btn-primary:hover { transform:translateY(-3px) scale(1.04); box-shadow:0 8px 32px rgba(244,200,66,0.55); }
  .btn-secondary {
    background:rgba(255,255,255,0.05); border:1px solid rgba(255,255,255,0.15);
    color:#ccc; padding:16px 36px; border-radius:50px;
    font-size:16px; font-weight:800; cursor:pointer; font-family:'Nunito',sans-serif;
    transition:all 0.15s;
  }
  .btn-secondary:hover { border-color:#F4C842; color:#F4C842; background:rgba(244,200,66,0.06); }

  .features {
    display:grid; grid-template-columns:repeat(auto-fit,minmax(220px,1fr));
    gap:16px; max-width:960px; width:100%; margin:52px auto 0;
    padding:0 24px; animation:fadeUp 0.5s ease 0.4s both;
  }
  .feature-card {
    background:rgba(255,255,255,0.03); border:1px solid rgba(255,255,255,0.07);
    border-radius:18px; padding:22px 18px; text-align:left;
    transition:all 0.2s; cursor:default;
  }
  .feature-card:hover { border-color:rgba(244,200,66,0.3); background:rgba(244,200,66,0.04); transform:translateY(-3px); }
  .feature-icon { font-size:28px; margin-bottom:10px; }
  .feature-title { font-size:14px; font-weight:900; color:#F4C842; margin-bottom:5px; }
  .feature-desc { font-size:12px; color:#556; line-height:1.5; }

  .wave-preview {
    padding:80px 24px; max-width:960px; margin:0 auto; text-align:center;
  }
  .section-label {
    font-size:11px; font-weight:900; color:#F4C842; letter-spacing:2px;
    text-transform:uppercase; margin-bottom:10px;
  }
  .section-title {
    font-family:'Fredoka One',cursive;
    font-size:clamp(28px,5vw,44px); color:white; margin-bottom:8px;
  }
  .section-sub { font-size:14px; color:#556; margin-bottom:40px; }

  .enemy-grid {
    display:grid; grid-template-columns:repeat(auto-fill,minmax(150px,1fr)); gap:12px;
  }
  .enemy-card {
    background:rgba(255,255,255,0.03); border-radius:14px; padding:16px 12px;
    text-align:center; border:1px solid rgba(255,255,255,0.06);
    transition:all 0.2s;
  }
  .enemy-card:hover { transform:translateY(-4px); }
  .enemy-emoji { font-size:30px; margin-bottom:8px; }
  .enemy-name { font-size:12px; font-weight:900; color:white; margin-bottom:3px; }
  .enemy-desc { font-size:10px; color:#445; line-height:1.4; margin-bottom:8px; }
  .enemy-wave { font-size:10px; font-weight:800; padding:2px 8px; border-radius:10px; display:inline-block; }

  /* PLAY PAGE */
  .play-page {
    min-height:100vh; padding-top:60px;
    background:radial-gradient(ellipse at 50% 0%, #0d0028 0%, #050010 60%);
    display:flex; flex-direction:column; align-items:center;
  }
  .play-header {
    text-align:center; padding:24px 24px 16px;
  }
  .play-title {
    font-family:'Fredoka One',cursive; font-size:clamp(24px,5vw,40px);
    color:#F4C842; text-shadow:0 0 24px rgba(244,200,66,0.3);
  }
  .play-sub { font-size:13px; color:#556; margin-top:4px; }
  .game-frame-wrap {
    width:100%; max-width:520px; padding:0 12px 24px;
  }
  .game-frame {
    width:100%; border:2px solid rgba(244,200,66,0.2);
    border-radius:16px; overflow:hidden;
    box-shadow:0 0 60px rgba(244,200,66,0.1), 0 20px 60px rgba(0,0,0,0.6);
    background:#050010;
  }
  .game-frame iframe {
    width:100%; display:block; border:none;
    border-radius:14px;
  }
  .powerup-row {
    display:grid; grid-template-columns:repeat(2,1fr); gap:10px;
    max-width:520px; width:100%; padding:0 12px 40px;
  }
  .pu-card {
    background:rgba(255,255,255,0.03); border:1px solid rgba(255,255,255,0.07);
    border-radius:12px; padding:12px 14px; display:flex; align-items:center; gap:10px;
  }
  .pu-icon { font-size:22px; }
  .pu-name { font-size:12px; font-weight:900; color:white; }
  .pu-desc { font-size:11px; color:#445; margin-top:2px; }

  /* ABOUT PAGE */
  .about-page {
    min-height:100vh; padding-top:60px;
    background:radial-gradient(ellipse at 50% 0%, #100025 0%, #050010 60%);
  }
  .about-inner { max-width:720px; margin:0 auto; padding:52px 24px 80px; }
  .about-hero { text-align:center; margin-bottom:60px; }
  .about-title {
    font-family:'Fredoka One',cursive; font-size:clamp(32px,6vw,52px);
    color:#F4C842; margin-bottom:12px;
    text-shadow:0 0 30px rgba(244,200,66,0.3);
  }
  .about-sub { font-size:15px; color:#667; line-height:1.7; max-width:560px; margin:0 auto; }

  .how-grid { display:grid; grid-template-columns:repeat(auto-fit,minmax(200px,1fr)); gap:14px; margin:32px 0; }
  .how-card {
    background:rgba(255,255,255,0.03); border:1px solid rgba(255,255,255,0.07);
    border-radius:16px; padding:20px 16px; text-align:center;
  }
  .how-num {
    width:36px; height:36px; border-radius:50%;
    background:linear-gradient(135deg,#F4C842,#E8A800);
    color:#1a0a00; font-size:16px; font-weight:900;
    display:flex; align-items:center; justify-content:center;
    margin:0 auto 12px;
  }
  .how-title { font-size:13px; font-weight:900; color:#F4C842; margin-bottom:5px; }
  .how-desc { font-size:12px; color:#445; line-height:1.5; }

  .pu-grid { display:grid; grid-template-columns:repeat(auto-fill,minmax(180px,1fr)); gap:12px; margin-top:20px; }
  .pu-about {
    display:flex; align-items:flex-start; gap:12px;
    background:rgba(255,255,255,0.03); border:1px solid rgba(255,255,255,0.07);
    border-radius:14px; padding:14px;
  }
  .pu-about-icon { font-size:24px; flex-shrink:0; }
  .pu-about-name { font-size:12px; font-weight:900; color:white; margin-bottom:3px; }
  .pu-about-desc { font-size:11px; color:#445; line-height:1.4; }

  .tips-list { list-style:none; display:flex; flex-direction:column; gap:10px; margin-top:20px; }
  .tip-item {
    display:flex; align-items:flex-start; gap:12px;
    background:rgba(255,255,255,0.03); border:1px solid rgba(255,255,255,0.07);
    border-radius:12px; padding:14px;
  }
  .tip-icon { font-size:18px; flex-shrink:0; margin-top:1px; }
  .tip-text { font-size:13px; color:#889; line-height:1.5; }
  .tip-text strong { color:#F4C842; }

  .about-section { margin-bottom:52px; }
  .about-section-title {
    font-family:'Fredoka One',cursive; font-size:24px; color:white;
    margin-bottom:6px; display:flex; align-items:center; gap:8px;
  }
  .about-section-line {
    height:1px; background:linear-gradient(to right,rgba(244,200,66,0.3),transparent);
    margin-bottom:20px;
  }

  /* FOOTER */
  .footer {
    background:rgba(0,0,0,0.6); border-top:1px solid rgba(255,255,255,0.05);
    text-align:center; padding:24px; font-size:12px; color:#334;
  }
  .footer a { color:#F4C842; text-decoration:none; }
  .footer a:hover { text-decoration:underline; }

  /* Stars BG */
  .stars {
    position:fixed; inset:0; pointer-events:none; z-index:0; overflow:hidden;
  }
  .star {
    position:absolute; width:2px; height:2px; background:white;
    border-radius:50%; opacity:0.3;
  }

  @media(max-width:600px){
    .nav-links .nav-btn:not(.active){ display:none; }
    .features{ grid-template-columns:1fr 1fr; }
    .powerup-row{ grid-template-columns:1fr 1fr; }
  }
`;

// ── Stars background ────────────────────────────────────────
const Stars = () => (
  <div className="stars">
    {Array.from({length:50},(_,i)=>(
      <div key={i} className="star" style={{
        left:`${Math.random()*100}%`,
        top:`${Math.random()*100}%`,
        opacity:0.1+Math.random()*0.4,
        transform:`scale(${0.5+Math.random()*1.5})`
      }}/>
    ))}
  </div>
);

// ── HOME PAGE ───────────────────────────────────────────────
const HomePage = ({ onPlay }) => (
  <div>
    <div className="hero">
      <Stars/>
      <div style={{position:"relative",zIndex:1,display:"flex",flexDirection:"column",alignItems:"center"}}>
        <div className="hero-badge">🔫 Free Browser Game · No Download Needed</div>
        <div style={{marginBottom:24,filter:"drop-shadow(0 0 32px rgba(244,200,66,0.5))"}}>
          <PombonSVG size={130} float={true}/>
        </div>
        <h1 className="hero-title">Pombon<br/>Defense!</h1>
        <p className="hero-sub">
          Help Pombon survive endless waves of evil Pokémon!
          Move to dodge, auto-aim to shoot, collect power-ups to survive.
        </p>
        <div className="hero-btns">
          <button className="btn-primary" onClick={onPlay}>⚔️ Play Now — Free!</button>
          <button className="btn-secondary" onClick={()=>document.getElementById('enemies').scrollIntoView({behavior:'smooth'})}>
            👀 See Enemies
          </button>
        </div>
      </div>

      <div className="features">
        {[
          ["🎯","Auto-Aim Shooting","Just move your cursor or drag your finger — Pombon auto-fires at enemies!"],
          ["🌊","Endless Waves","Each wave gets harder. How far can you survive?"],
          ["👾","12 Enemy Types","Ghosts, Dragons, Tanks, Teleporters, Shooters, Phantoms & bosses!"],
          ["⚡","Power-Up Drops","Rapid Fire, Triple Shot, Shield & NUKE — collect them to stay alive!"],
          ["💀","Epic Bosses","A massive boss every 5 waves. Wave 10 brings the Mega Boss!"],
          ["🏆","High Score","Your best score is saved. Beat it next run!"],
        ].map(([icon,title,desc])=>(
          <div key={title} className="feature-card">
            <div className="feature-icon">{icon}</div>
            <div className="feature-title">{title}</div>
            <div className="feature-desc">{desc}</div>
          </div>
        ))}
      </div>
    </div>

    {/* Enemy showcase */}
    <div className="wave-preview" id="enemies">
      <div className="section-label">Meet the enemies</div>
      <h2 className="section-title">Who's Coming for Pombon? 👾</h2>
      <p className="section-sub">13 unique enemy types — each with different behavior, speed & HP</p>
      <div className="enemy-grid">
        {ENEMIES.map(e=>(
          <div key={e.name} className="enemy-card" style={{borderColor:e.col+"33"}}>
            <div className="enemy-emoji">{e.emoji}</div>
            <div className="enemy-name">{e.name}</div>
            <div className="enemy-desc">{e.desc}</div>
            <span className="enemy-wave" style={{background:e.col+"22",color:e.col}}>{e.wave}</span>
          </div>
        ))}
      </div>
    </div>

    {/* CTA */}
    <div style={{textAlign:"center",padding:"40px 24px 80px",background:"radial-gradient(ellipse at center, rgba(244,200,66,0.05) 0%, transparent 70%)"}}>
      <div style={{animation:"float 2.5s ease-in-out infinite",display:"inline-block",marginBottom:20}}>
        <PombonSVG size={80}/>
      </div>
      <h2 style={{fontFamily:"'Fredoka One',cursive",fontSize:"clamp(24px,5vw,40px)",color:"white",marginBottom:12}}>
        Ready to Fight? 🔥
      </h2>
      <p style={{color:"#556",fontSize:14,marginBottom:28}}>Free. No download. Works on phone & desktop.</p>
      <button className="btn-primary" onClick={onPlay}>⚔️ Start Playing Now</button>
    </div>

    <footer className="footer">
      <div>Made with ❤️ · <strong style={{color:"#F4C842"}}>Pombon Defense</strong> · Free browser game</div>
      <div style={{marginTop:6,color:"#223"}}>Share with friends 🔥 · Works on any device</div>
    </footer>
  </div>
);

// ── PLAY PAGE ───────────────────────────────────────────────
const PlayPage = () => {
  const vh = window.innerHeight - 120;
  const gameH = Math.min(Math.max(vh, 400), 620);
  return (
    <div className="play-page">
      <div className="play-header">
        <h1 className="play-title">⚔️ Pombon Defense!</h1>
        <p className="play-sub">Move cursor / drag finger to aim · Pombon auto-fires · Collect power-ups!</p>
      </div>
      <div className="game-frame-wrap">
        <div className="game-frame">
          <iframe
            src="/game.html"
            title="Pombon Defense Game"
            height={gameH}
            scrolling="no"
            allow="autoplay"
          />
        </div>
      </div>
      <div className="powerup-row">
        {POWERUPS.map(p=>(
          <div key={p.name} className="pu-card" style={{borderColor:p.col+"44"}}>
            <div className="pu-icon">{p.icon}</div>
            <div>
              <div className="pu-name" style={{color:p.col}}>{p.name}</div>
              <div className="pu-desc">{p.desc}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

// ── ABOUT PAGE ──────────────────────────────────────────────
const AboutPage = ({ onPlay }) => (
  <div className="about-page">
    <div className="about-inner">
      <div className="about-hero">
        <div style={{animation:"float 2.5s ease-in-out infinite",display:"inline-block",marginBottom:20,filter:"drop-shadow(0 0 24px rgba(244,200,66,0.4))"}}>
          <PombonSVG size={100}/>
        </div>
        <h1 className="about-title">About Pombon Defense</h1>
        <p className="about-sub">
          Pombon Defense is a free browser game where you help the fluffy golden creature Pombon
          survive endless waves of evil Pokémon. Move to dodge, auto-aim to shoot, and collect
          power-ups to keep fighting! How many waves can you survive?
        </p>
      </div>

      {/* How to play */}
      <div className="about-section">
        <h2 className="about-section-title">🎮 How to Play</h2>
        <div className="about-section-line"/>
        <div className="how-grid">
          {[
            ["1","Move to Aim","Move your mouse or drag your finger — Pombon follows and aims at enemies in that direction."],
            ["2","Auto-Fire","Pombon shoots automatically toward wherever you're pointing. No clicking needed!"],
            ["3","Survive Waves","Kill all enemies in a wave to advance. Each wave gets harder and faster."],
            ["4","Grab Power-Ups","Walk over glowing orbs to collect power-ups. They drop randomly from defeated enemies."],
          ].map(([n,t,d])=>(
            <div key={t} className="how-card">
              <div className="how-num">{n}</div>
              <div className="how-title">{t}</div>
              <div className="how-desc">{d}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Power-Ups */}
      <div className="about-section">
        <h2 className="about-section-title">⚡ Power-Ups</h2>
        <div className="about-section-line"/>
        <div className="pu-grid">
          {POWERUPS.map(p=>(
            <div key={p.name} className="pu-about" style={{borderColor:p.col+"44"}}>
              <div className="pu-about-icon">{p.icon}</div>
              <div>
                <div className="pu-about-name" style={{color:p.col}}>{p.name}</div>
                <div className="pu-about-desc">{p.desc}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Tips */}
      <div className="about-section">
        <h2 className="about-section-title">💡 Survival Tips</h2>
        <div className="about-section-line"/>
        <ul className="tips-list">
          {[
            ["🔄","⚡ <strong>Rapid Fire + Triple Shot</strong> together? Almost nothing survives. Grab both when you can!"],
            ["👀","Watch for <strong>Shooters</strong> — they hang back and fire red bullets. Prioritize them early."],
            ["💥","Save the <strong>NUKE</strong> for boss waves. One tap clears the whole screen instantly."],
            ["🛡️","<strong>Shield</strong> blocks 3 hits. Activate it when tanking through tight spots."],
            ["💀","<strong>Phantom</strong> enemies (Wave 10+) are invisible — only shoot when they flicker!"],
            ["🔀","<strong>Splitters</strong> split into 2 minis when killed — don't panic, minis are weak!"],
            ["💊","You heal +2 HP between every wave. Don't give up even at low health!"],
            ["🌊","Boss waves (every 5 waves) — clear all normal enemies first to be ready."],
          ].map(([icon,text],i)=>(
            <li key={i} className="tip-item">
              <span className="tip-icon">{icon}</span>
              <span className="tip-text" dangerouslySetInnerHTML={{__html:text}}/>
            </li>
          ))}
        </ul>
      </div>

      {/* Scoring */}
      <div className="about-section">
        <h2 className="about-section-title">🏆 Scoring</h2>
        <div className="about-section-line"/>
        <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(160px,1fr))",gap:10}}>
          {[
            ["👻","Ghost","10 pts"],["🟢","Slime","15 pts"],["⚡","Speeder","20 pts"],
            ["↯","Zigzagger","25 pts"],["🔴","Dragon","30+ pts"],["🛡","Tank","55 pts"],
            ["✦","Teleporter","40 pts"],["🔫","Shooter","45 pts"],["💥","Splitter","50 pts"],
            ["👤","Phantom","60 pts"],["⚠️","Dark Boss","150 pts"],["💀","Mega Boss","400 pts"],
          ].map(([e,n,p])=>(
            <div key={n} style={{background:"rgba(255,255,255,0.03)",border:"1px solid rgba(255,255,255,0.07)",borderRadius:10,padding:"10px 14px",display:"flex",justifyContent:"space-between",alignItems:"center"}}>
              <span style={{fontSize:13}}>{e} {n}</span>
              <span style={{color:"#F4C842",fontWeight:900,fontSize:13}}>{p}</span>
            </div>
          ))}
        </div>
        <p style={{fontSize:12,color:"#334",marginTop:12}}>* Points increase each wave as enemies get stronger</p>
      </div>

      <div style={{textAlign:"center",paddingTop:12}}>
        <button className="btn-primary" onClick={onPlay}>⚔️ Play Now!</button>
      </div>
    </div>
    <footer className="footer">
      <div>Made with ❤️ · <strong style={{color:"#F4C842"}}>Pombon Defense</strong> · Free browser game</div>
    </footer>
  </div>
);

// ── APP ─────────────────────────────────────────────────────
export default function App() {
  const [page, setPage] = useState("home");

  useEffect(() => {
    window.scrollTo(0,0);
  }, [page]);

  return (
    <>
      <style>{CSS}</style>

      {/* NAV */}
      <nav className="nav">
        <div className="nav-logo" onClick={()=>setPage("home")}>
          <svg width="28" height="28" viewBox="0 0 80 80">
            {[0,60,120,180,240,300].map((a,i)=>{
              const r=a*Math.PI/180,r1=23,r2=32;
              const x1=40+r1*Math.cos(r),y1=40+r1*Math.sin(r);
              const x2=40+r2*Math.cos(r),y2=40+r2*Math.sin(r);
              return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke="#F4A800" strokeWidth="4" strokeLinecap="round"/>;
            })}
            <circle cx="40" cy="40" r="20" fill="#F5B800"/>
          </svg>
          Pombon Defense
        </div>
        <div className="nav-links">
          <button className={`nav-btn${page==="home"?" active":""}`} onClick={()=>setPage("home")}>Home</button>
          <button className={`nav-btn${page==="about"?" active":""}`} onClick={()=>setPage("about")}>How to Play</button>
          <button className="nav-play" onClick={()=>setPage("play")}>▶ Play Free</button>
        </div>
      </nav>

      {/* PAGES */}
      {page === "home"  && <HomePage onPlay={()=>setPage("play")}/>}
      {page === "play"  && <PlayPage />}
      {page === "about" && <AboutPage onPlay={()=>setPage("play")}/>}
    </>
  );
}
