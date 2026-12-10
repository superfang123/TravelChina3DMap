// SPDX-License-Identifier: LicenseRef-Summer-Platform-Restriction-1.1
// Based on three-scope-map-skill by 宋夏天Dazzle；公众号：送你整个夏天
// Source: https://github.com/songsummer920-dazzle/three-scope-map-skill
// Modified county tourism integration.
import {useState,useRef,useEffect} from 'react';
import {TactileButton} from 'tactile-glass-ui';
import {Compass,ArrowUpRight,X,MapPin,Search,ArrowLeft} from 'lucide-react';
import FuiEarth from './components/map/FuiEarth';
import CityCard from './CityCard';
import ProvinceRanking from './ProvinceRanking';
import cities from './cities.json';
import posters from './posters.json';
import type {MapNavigationPath} from './components/map/mapNavigation';
import './App.css';
const initialPath:MapNavigationPath=[{scope:'country',regionName:'中国',code:'100000'}];
export default function App(){const map=useRef<any>(null);const [county,setCounty]=useState<{code:string;regionName:string}|null>(null);const [mode,setMode]=useState<'earth'|'china'>('earth');const modeRef=useRef('earth');const timer=useRef<ReturnType<typeof setTimeout>|undefined>(undefined);const [phase,setPhase]=useState('opening');const [anchor,setAnchor]=useState({x:innerWidth*.55,y:innerHeight*.55});const pointer=useRef({x:innerWidth*.55,y:innerHeight*.55});const [query,setQuery]=useState('');const [path,setPath]=useState(initialPath);const [ready,setReady]=useState(false);const readyRef=useRef(false);const searchJob=useRef<AbortController|null>(null);const retryCity=useRef<string|undefined>(undefined);const [busy,setBusy]=useState(false);const [message,setMessage]=useState('');const cityInfo=cities.find(c=>c.code===county?.code);const poster=county?posters[county.code as keyof typeof posters]:undefined;const province=cityInfo?.province??path.find(p=>p.scope==='province')?.regionName;const activeProvince=mode==='china'?path.find(item=>item.scope==='province'):undefined;
const searchTerm=query.normalize('NFKC').trim().replace(/\s+/g,'');
const results=searchTerm
  ?cities.filter(city=>city.name.includes(searchTerm)||city.province.includes(searchTerm)||city.code===searchTerm)
    .sort((a,b)=>Number(b.name.startsWith(searchTerm))-Number(a.name.startsWith(searchTerm)))
  :cities.filter(city=>city.code in posters);
useEffect(()=>{const onKey=(e:KeyboardEvent)=>{if(e.key==='Escape')closeCard()};window.addEventListener('keydown',onKey);return()=>window.removeEventListener('keydown',onKey)},[]);
function closeCard(){clearTimeout(timer.current);setPhase('closing');timer.current=setTimeout(()=>{setCounty(null);setPhase('opening')},320)}
useEffect(()=>()=>{clearTimeout(timer.current);searchJob.current?.abort()},[]);
function select(c:{code:string;regionName:string}){clearTimeout(timer.current);const label=[...document.querySelectorAll<HTMLElement>('.city-label')].find(e=>e.textContent===c.regionName);const r=label?.getBoundingClientRect();setAnchor(r?{x:r.x+r.width/2,y:r.y+r.height/2}:pointer.current);const show=()=>{setCounty(c);setPhase('opening')};if(county){setPhase('closing');timer.current=setTimeout(show,300)}else show()}
useEffect(()=>{if(!county)return;let id=0;const follow=()=>{const label=[...document.querySelectorAll<HTMLElement>('.city-label')].find(e=>e.textContent===county.regionName);if(label){const r=label.getBoundingClientRect();if(r.width>0)setAnchor(a=>Math.abs(a.x-r.x-r.width/2)+Math.abs(a.y-r.y-r.height/2)>1?{x:r.x+r.width/2,y:r.y+r.height/2}:a)}id=requestAnimationFrame(follow)};id=requestAnimationFrame(follow);return()=>cancelAnimationFrame(id)},[county]);
const popupX=anchor.x+400>innerWidth-24?Math.max(24,anchor.x-400):anchor.x+40;const popupY=Math.min(Math.max(24,anchor.y-560),innerHeight-Math.min(660,innerHeight-48)-24);

async function locate(code?: string) {
  if (searchJob.current) return;
  if (!code) {
    closeCard();
    setMessage('');
    await map.current?.returnToEarth();
    setPath(initialPath);
    return;
  }

  const chosen = cities.find(city => city.code === code);
  if (!chosen) return;
  const destination: MapNavigationPath = [...initialPath];
  if (chosen.code !== chosen.provinceCode) {
    destination.push({scope: 'province', code: chosen.provinceCode, regionName: chosen.province});
  }

  const job = new AbortController();
  searchJob.current = job;
  retryCity.current = code;
  setBusy(true);
  setMessage('');
  const waitFor = async (condition: () => boolean) => {
    const deadline = performance.now() + 35000;
    while (!condition()) {
      if (job.signal.aborted || performance.now() >= deadline) throw new Error('Map wait expired');
      await new Promise(resolve => setTimeout(resolve, 50));
    }
  };

  try {
    if (modeRef.current === 'earth') {
      await waitFor(() => readyRef.current || modeRef.current === 'china');
      if (modeRef.current === 'earth') await map.current?.enterChina();
      await waitFor(() => modeRef.current === 'china');
    }

    const current: MapNavigationPath | undefined = map.current?.getNavigation();
    const sameDestination = current?.length === destination.length
      && current.every((item, index) => item.code === destination[index].code);
    if (!sameDestination && !await map.current?.syncNavigation(destination)) {
      throw new Error('Map navigation failed');
    }
    if (job.signal.aborted) return;
    setPath(destination);
    select({code: chosen.code, regionName: chosen.name});
    retryCity.current = undefined;
  } catch {
    if (!job.signal.aborted) setMessage('暂时无法打开' + chosen.name + '，请重试。');
  } finally {
    if (searchJob.current === job) searchJob.current = null;
    if (!job.signal.aborted) setBusy(false);
  }
}

return <main className="shell"><div className="map-stage" onPointerDownCapture={e=>{pointer.current={x:e.clientX,y:e.clientY}}}><FuiEarth ref={map} skin="amber" primaryColor="#ff6b6b" showHud={false} earthPresentation="surface" mapStyle="terrain-glass" mapWave="none" quality="balanced" onReady={()=>{readyRef.current=true;setReady(true)}} onSkinError={()=>setMessage('地图加载失败，请重试。')} onCitySelect={select} onNavigationChange={p=>{setPath(p);closeCard()}} onModeChange={m=>{setMode(m);modeRef.current=m;closeCard()}}/></div><div className="vignette"/>
<header className="topbar"><a className="brand" href="./"><Compass size={28}/><span>山河之间<small>CITY ATLAS</small></span></a><span className="divider"/><span className="eyebrow">一城一程 · 发现地方的另一面</span><span className="status"><i/>{ready?'地图已就绪':'正在准备地图'}</span></header>
<div className="breadcrumb"><MapPin size={13}/>{path.map(p=><span key={p.code}>{p.regionName}</span>)}</div>
{county&&<svg className={'popup-leader '+phase} aria-hidden="true"><path pathLength="1" d={`M ${anchor.x} ${anchor.y} L ${popupX>anchor.x?popupX-20:popupX+380} ${Math.max(popupY+32,Math.min(popupY+520,anchor.y-16))} L ${popupX>anchor.x?popupX:popupX+360} ${Math.max(popupY+32,Math.min(popupY+520,anchor.y-16))}`}/><circle cx={anchor.x} cy={anchor.y} r="3"/></svg>}{county?<aside data-phase={phase} className="county-card" style={{left:`min(${popupX}px, var(--city-card-right-limit, 100vw))`,top:popupY}} aria-label={`${county.regionName}城市介绍`} key={county.code}><CityCard code={county.code} name={county.regionName} province={province} poster={poster} onClose={closeCard} /></aside>:null}
<div className="map-dock" data-has-ranking={Boolean(activeProvince)}>
  <aside className="discovery" aria-label="城市搜索"><h1>探索城市</h1><form className="search" onSubmit={event=>{event.preventDefault();if(searchTerm&&results[0])void locate(results[0].code)}}><Search size={16}/><input aria-label="搜索城市" placeholder="输入城市、省份或区划代码" value={query} onChange={e=>setQuery(e.target.value)}/>{query&&<button type="button" aria-label="清空搜索" onClick={()=>setQuery('')}><X size={14}/></button>}</form><div className="collection-title"><span>{busy?'正在定位…':searchTerm?'搜索结果':'全国 · 城市海报'}</span><span>{searchTerm?results.length+' 个':Object.keys(posters).length+' 张'}</span></div><div className="county-list">{results.map(p=><button key={p.code} className={'county-row '+(county?.code===p.code?'selected':'')} disabled={busy} onClick={()=>locate(p.code)}><div><strong>{p.name}</strong><small>{p.province}</small></div><ArrowUpRight size={17}/></button>)}{!results.length&&<p className="empty">未找到城市，请输入城市或省份名称。</p>}</div></aside>
  {activeProvince&&<ProvinceRanking key={activeProvince.code} province={activeProvince} cities={cities} busy={busy} onSelect={locate}/>}
  <footer className="bottom">
  <div className="map-instruction">
    <strong>{mode==='earth'?'地球视图':'城市地图'}</strong>
    <p>{mode==='earth'?'点击中国，进入地图。':'选择省份，再点选城市查看档案。'}</p>
  </div>
  <TactileButton onClick={()=>mode==='earth'?map.current?.enterChina():locate()} disabled={busy}><ArrowLeft size={15}/>{busy?'正在定位…':mode==='earth'?'进入中国地图':'返回完整地球'}</TactileButton></footer>
</div>{message&&<div role="alert" className="error">{message}<button onClick={()=>retryCity.current?locate(retryCity.current):map.current?.retry()}>重试</button></div>}</main>}
