import React, { useMemo, useRef, useState } from 'react'
import { toPng } from 'html-to-image'
import { Download, Plus, Trash2, Save, RotateCcw, Users, Trophy, SlidersHorizontal, Image as ImageIcon, Shield, Menu, X } from 'lucide-react'

const FORMATIONS = {
  '4-3-3': [[50,91],[16,72],[38,76],[62,76],[84,72],[29,48],[50,54],[71,48],[18,22],[50,13],[82,22]],
  '4-2-3-1': [[50,91],[16,72],[38,76],[62,76],[84,72],[38,57],[62,57],[18,33],[50,36],[82,33],[50,13]],
  '4-4-2': [[50,91],[16,72],[38,76],[62,76],[84,72],[17,48],[39,51],[61,51],[83,48],[37,18],[63,18]],
  '3-5-2': [[50,91],[27,73],[50,77],[73,73],[12,49],[32,51],[50,43],[68,51],[88,49],[38,18],[62,18]],
  '3-4-3': [[50,91],[27,73],[50,77],[73,73],[19,48],[40,53],[60,53],[81,48],[18,20],[50,14],[82,20]],
  '5-3-2': [[50,91],[12,72],[31,76],[50,78],[69,76],[88,72],[29,48],[50,53],[71,48],[38,18],[62,18]],
  '4-1-4-1': [[50,91],[16,72],[38,76],[62,76],[84,72],[50,61],[17,39],[39,44],[61,44],[83,39],[50,13]],
  '4-5-1': [[50,91],[16,72],[38,76],[62,76],[84,72],[15,47],[32,53],[50,57],[68,53],[85,47],[50,13]],
  '3-4-2-1': [[50,91],[27,73],[50,77],[73,73],[18,49],[39,53],[61,53],[82,49],[37,32],[63,32],[50,13]],
  '5-4-1': [[50,91],[12,72],[31,76],[50,78],[69,76],[88,72],[17,46],[39,51],[61,51],[83,46],[50,13]]
}
const initialPlayers = ['Goalkeeper','Right Back','Centre Back','Centre Back','Left Back','Defensive Midfielder','Central Midfielder','Central Midfielder','Right Winger','Striker','Left Winger'].map((position,i)=>({name:['Your Keeper','Player 2','Player 3','Player 4','Player 5','Player 6','Player 7','Player 8','Player 9','Player 10','Player 11'][i], number:i+1, position}))
const defaultState = {team:'YOUR TEAM', opponent:'OPPONENT', competition:'MATCHDAY', date:'', formation:'4-3-3', kit:'#f5f5f0', accent:'#a8f05a', pitch:'classic', players:initialPlayers, bench:[]}
const readSaved = () => { try { return JSON.parse(localStorage.getItem('lineup-studio-saves') || '[]') } catch { return [] } }

function Player({player, point, kit, onMove, index}) {
  return <div className="player" style={{left:`${point[0]}%`,top:`${point[1]}%`}} draggable onDragEnd={e=>{const rect=e.currentTarget.parentElement.getBoundingClientRect();onMove(index,Math.max(5,Math.min(95,(e.clientX-rect.left)/rect.width*100)),Math.max(5,Math.min(95,(e.clientY-rect.top)/rect.height*100)))}}>
    <div className="shirt" style={{'--kit':kit}}><span>{player.number}</span></div>
    <span className="player-name">{player.name || 'PLAYER'}</span>
  </div>
}

export default function App(){
  const [data,setData] = useState(defaultState)
  const [saved,setSaved] = useState(readSaved)
  const [tab,setTab] = useState('builder')
  const [notice,setNotice] = useState('')
  const [positions,setPositions] = useState(null)
  const [mobileMenu,setMobileMenu] = useState(false)
  const pitchRef = useRef(null)
  const points = positions || FORMATIONS[data.formation]
  const update = (key,value)=>setData(d=>({...d,[key]:value}))
  const updatePlayer = (i,key,value)=>setData(d=>({...d,players:d.players.map((p,j)=>j===i?{...p,[key]:value}:p)}))
  const movePlayer = (i,x,y)=>setPositions(old=>{const next=(old||FORMATIONS[data.formation]).map(p=>[...p]);next[i]=[x,y];return next})
  const changeFormation = value=>{update('formation',value);setPositions(null)}
  const save = ()=>{
    const entry={...data,id:Date.now(),savedAt:new Date().toLocaleString()}
    const next=[entry,...saved.filter(s=>s.team!==data.team || s.formation!==data.formation)].slice(0,30)
    setSaved(next);localStorage.setItem('lineup-studio-saves',JSON.stringify(next));setNotice('Formation saved on this device.')
  }
  const load = entry=>{setData({...entry});setPositions(null);setTab('builder');setNotice('Formation loaded.')}
  const removeSave=id=>{const next=saved.filter(s=>s.id!==id);setSaved(next);localStorage.setItem('lineup-studio-saves',JSON.stringify(next))}
  const exportImage = async()=>{
    if(!pitchRef.current)return
    try{const url=await toPng(pitchRef.current,{pixelRatio:3,cacheBust:true,backgroundColor:'#10251b'});const a=document.createElement('a');a.download=`${data.team.toLowerCase().replace(/[^a-z0-9]+/g,'-')}-lineup.png`;a.href=url;a.click();setNotice('Your lineup image has been downloaded.')}
    catch(e){setNotice('Could not export image. Try again on a larger screen.')}
  }
  const reset=()=>{setData(defaultState);setPositions(null);setNotice('Builder reset.')}
  const addBench=()=>update('bench',[...data.bench,{name:'New Player',number:12+data.bench.length}])
  const nav=[['builder','Formation Builder',SlidersHorizontal],['squad','Squad Manager',Users],['saved','Saved Lineups',Save],['admin','Admin Overview',Shield]]
  return <div className="app-shell">
    <aside className={`sidebar ${mobileMenu?'open':''}`}>
      <div className="brand"><div className="brand-mark">LS</div><div><b>LINEUP<span>STUDIO</span></b><small>FOOTBALL GRAPHICS</small></div><button className="close-menu" onClick={()=>setMobileMenu(false)}><X size={18}/></button></div>
      <div className="side-label">WORKSPACE</div>
      {nav.map(([id,label,Icon])=><button key={id} className={`nav-item ${tab===id?'active':''}`} onClick={()=>{setTab(id);setMobileMenu(false)}}><Icon size={17}/>{label}</button>)}
      <div className="sidebar-bottom"><div className="status-dot"/>Local workspace <span>•</span> v1.0</div>
    </aside>
    {mobileMenu&&<div className="scrim" onClick={()=>setMobileMenu(false)}/>}
    <main className="main">
      <header className="topbar"><button className="menu-button" onClick={()=>setMobileMenu(true)}><Menu/></button><div><span className="eyebrow">FOOTBALL GRAPHICS /</span> <b>{nav.find(n=>n[0]===tab)?.[1]}</b></div><div className="top-right"><span className="live-dot"/> BUILDER READY</div></header>
      {notice&&<div className="notice" onClick={()=>setNotice('')}>{notice}<span>×</span></div>}
      {tab==='builder'&&<div className="content">
        <div className="page-heading"><div><div className="eyebrow">CREATE SOMETHING LEGENDARY</div><h1>Formation <em>Builder.</em></h1><p>Set your starting XI. Shape your team. Make it official.</p></div><button className="primary-btn" onClick={exportImage}><Download size={16}/> Export PNG</button></div>
        <div className="builder-grid">
          <section className="panel controls">
            <div className="panel-title"><span>01 / MATCH DETAILS</span><Trophy size={17}/></div>
            <label>TEAM NAME<input value={data.team} onChange={e=>update('team',e.target.value)} placeholder="Your team"/></label>
            <label>OPPONENT<input value={data.opponent} onChange={e=>update('opponent',e.target.value)} placeholder="Opponent"/></label>
            <div className="two-col"><label>COMPETITION<input value={data.competition} onChange={e=>update('competition',e.target.value)} placeholder="League / Cup"/></label><label>DATE<input type="date" value={data.date} onChange={e=>update('date',e.target.value)}/></label></div>
            <div className="panel-title spaced"><span>02 / TACTICAL SETUP</span><SlidersHorizontal size={17}/></div>
            <label>FORMATION<select value={data.formation} onChange={e=>changeFormation(e.target.value)}>{Object.keys(FORMATIONS).map(f=><option key={f}>{f}</option>)}</select></label>
            <div className="panel-title spaced"><span>03 / KIT & PITCH</span><ImageIcon size={17}/></div>
            <div className="two-col"><label>SHIRT COLOUR<div className="color-control"><input type="color" value={data.kit} onChange={e=>update('kit',e.target.value)}/><code>{data.kit.toUpperCase()}</code></div></label><label>ACCENT COLOUR<div className="color-control"><input type="color" value={data.accent} onChange={e=>update('accent',e.target.value)}/><code>{data.accent.toUpperCase()}</code></div></label></div>
            <label>PITCH STYLE<select value={data.pitch} onChange={e=>update('pitch',e.target.value)}><option value="classic">Classic green</option><option value="dark">Night match</option><option value="bright">Bright training</option></select></label>
            <div className="button-row"><button className="secondary-btn" onClick={save}><Save size={15}/> Save</button><button className="ghost-btn" onClick={reset}><RotateCcw size={15}/> Reset</button></div>
          </section>
          <section className="preview-column">
            <div className="preview-top"><div><span className="eyebrow">LIVE PREVIEW</span><h2>{data.formation} <span>FORMATION</span></h2></div><span className="players-count">11 PLAYERS</span></div>
            <div className={`pitch pitch-${data.pitch}`} ref={pitchRef}>
              <div className="pitch-lines"><div className="half-line"/><div className="center-circle"/><div className="center-spot"/><div className="box top-box"/><div className="box bottom-box"/><div className="six top-six"/><div className="six bottom-six"/><div className="goal top-goal"/><div className="goal bottom-goal"/><div className="corner c1"/><div className="corner c2"/><div className="corner c3"/><div className="corner c4"/></div>
              {data.players.map((p,i)=><Player key={i} player={p} point={points[i]||[50,50]} kit={data.kit} index={i} onMove={movePlayer}/>)}
              <div className="pitch-watermark">LINEUP STUDIO</div>
            </div>
            <div className="preview-footer"><div><b>{data.team||'YOUR TEAM'}</b><span>STARTING XI</span></div><div className="versus">VS</div><div className="opponent"><b>{data.opponent||'OPPONENT'}</b><span>{data.competition||'MATCHDAY'} {data.date?` • ${data.date}`:''}</span></div></div>
            <p className="drag-hint">↕ Drag any player shirt to adjust their position on the pitch.</p>
          </section>
        </div>
        <section className="panel player-editor"><div className="panel-title"><span>04 / STARTING ELEVEN</span><span className="muted">EDIT PLAYER NAMES & NUMBERS</span></div><div className="player-grid">{data.players.map((p,i)=><div className="player-input" key={i}><span className="player-index">{String(i+1).padStart(2,'0')}</span><input aria-label={`Player ${i+1} name`} value={p.name} onChange={e=>updatePlayer(i,'name',e.target.value)} placeholder="Player name"/><input className="number-input" aria-label={`Player ${i+1} number`} type="number" min="1" max="99" value={p.number} onChange={e=>updatePlayer(i,'number',e.target.value)}/></div>)}</div></section>
      </div>}
      {tab==='squad'&&<div className="content"><div className="page-heading"><div><div className="eyebrow">YOUR PLAYERS</div><h1>Squad <em>Manager.</em></h1><p>Manage the starting eleven and your substitutes.</p></div></div><section className="panel player-editor"><div className="panel-title"><span>STARTING ELEVEN</span><span className="muted">11 PLAYERS</span></div><div className="player-grid">{data.players.map((p,i)=><div className="player-input" key={i}><span className="player-index">{String(i+1).padStart(2,'0')}</span><input value={p.name} onChange={e=>updatePlayer(i,'name',e.target.value)} placeholder="Player name"/><input className="number-input" type="number" value={p.number} onChange={e=>updatePlayer(i,'number',e.target.value)}/></div>)}</div><div className="panel-title spaced"><span>SUBSTITUTES / BENCH</span><button className="small-btn" onClick={addBench}><Plus size={14}/> Add player</button></div>{data.bench.length===0?<p className="empty">No substitutes added yet. Add your bench players here.</p>:<div className="bench-list">{data.bench.map((p,i)=><div className="bench-row" key={i}><input value={p.name} onChange={e=>update('bench',data.bench.map((b,j)=>i===j?{...b,name:e.target.value}:b))}/><input className="number-input" type="number" value={p.number} onChange={e=>update('bench',data.bench.map((b,j)=>i===j?{...b,number:e.target.value}:b))}/><button className="icon-btn" onClick={()=>update('bench',data.bench.filter((_,j)=>j!==i))}><Trash2 size={15}/></button></div>)}</div>}<button className="primary-btn margin-top" onClick={()=>setTab('builder')}>Back to formation builder</button></section></div>}
      {tab==='saved'&&<div className="content"><div className="page-heading"><div><div className="eyebrow">YOUR COLLECTION</div><h1>Saved <em>Lineups.</em></h1><p>Formations saved in this browser on this device.</p></div><button className="primary-btn" onClick={()=>setTab('builder')}><Plus size={16}/> New lineup</button></div>{saved.length===0?<div className="panel empty-state"><Save size={30}/><h2>No saved lineups yet</h2><p>Build a formation and hit Save to keep it here.</p><button className="secondary-btn" onClick={()=>setTab('builder')}>Create your first lineup</button></div>:<div className="saved-grid">{saved.map(s=><div className="panel saved-card" key={s.id}><div className="saved-badge">{s.formation}</div><h3>{s.team}</h3><p>vs {s.opponent}</p><small>{s.savedAt}</small><div className="button-row"><button className="secondary-btn" onClick={()=>load(s)}>Open lineup</button><button className="ghost-btn" onClick={()=>removeSave(s.id)}><Trash2 size={14}/></button></div></div>)}</div>}</div>}
      {tab==='admin'&&<div className="content"><div className="page-heading"><div><div className="eyebrow">OWNER WORKSPACE</div><h1>Admin <em>Overview.</em></h1><p>A basic local overview of your Lineup Studio workspace.</p></div></div><div className="stats-grid"><div className="panel stat"><span>SAVED LINEUPS</span><b>{saved.length}</b><small>Saved in this browser</small></div><div className="panel stat"><span>STARTING XI</span><b>11</b><small>Players in current squad</small></div><div className="panel stat"><span>BENCH PLAYERS</span><b>{data.bench.length}</b><small>Current substitutes</small></div></div><div className="panel admin-note"><Shield size={22}/><div><h3>Local admin mode</h3><p>This first version has no public user accounts or central admin database. It only shows data stored in your current browser. We'll connect Supabase authentication, protected admin access and cloud statistics in the backend setup stage. Do not treat this local screen as a secure admin panel.</p></div></div></div>}
      <footer>LINEUP STUDIO <span>BUILT FOR THE LOVE OF THE GAME.</span></footer>
    </main>
  </div>
}