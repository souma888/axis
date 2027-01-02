import { useEffect, useState } from 'react';
import { Activity, Archive, Bell, BookOpen, Bookmark, Briefcase, CalendarDays, ChevronLeft, ChevronRight, CircleHelp, FolderKanban, GraduationCap, Inbox, LayoutGrid, Lightbulb, ListTodo, Menu, Moon, NotebookPen, Plus, Search, Settings, Sun, Target, User, X } from 'lucide-react';
import './styles.css';
import { areaPages, organizationPages, Organization } from './Organization';
import {Editor,Workspace} from './Workspace';
import {blank,useItems,nextOccurrence,type Item,type Kind} from './items';
import { createRoot } from 'react-dom/client';

const groups = [
 {title:'Workspace',items:[['Today',Sun],['Inbox',Inbox],['Tasks',ListTodo],['Calendar',CalendarDays],['Notes',NotebookPen],['Reminders',Bell]]},
 {title:'My areas',items:[['Academics',GraduationCap],['Learning',BookOpen],['Projects',FolderKanban],['Career',Briefcase],['Personal',User],['Resources',Bookmark],['Areas',FolderKanban],['Collections',FolderKanban],['Important',Bookmark]]},
 {title:'Planning',items:[['Goals & plans',Target],['Ideas',Lightbulb],['Insights',Activity],['Archive',Archive]]}
] as const;
function App(){
 const {items,setItems,error}=useItems();
 const [customAreas, setCustomAreas] = useState<string[]>(() => {
   try { return JSON.parse(localStorage.getItem('axis-areas') || '[]'); }
   catch { return []; }
 });
 const areas = [...new Set([...areaPages, ...customAreas, ...items.flatMap(item => item.area ? [item.area] : [])])].sort();
 function updateArea(name: string, previous?: string) {
   const next = [...new Set([...customAreas.filter(area => area !== previous), name])];
   localStorage.setItem('axis-areas', JSON.stringify(next));
   setCustomAreas(next);
   if (previous) setItems(old => old.map(item => item.area === previous ? {...item, area: name} : item));
 }
 const remove = (id: string) => setItems(old => old.filter(item => item.id !== id));
 const [draft,setDraft]=useState<Item|null>(null);
 function save(item:Item){const previous=items.find(i=>i.id===item.id);if(item.done&&!previous?.done&&item.dependsOn?.some(id=>items.some(i=>i.id===id&&!i.done))){window.alert('Complete the prerequisite tasks first.');return}const next=item.done&&!previous?.done?nextOccurrence(item):null;setItems(old=>{const updated=old.some(i=>i.id===item.id)?old.map(i=>i.id===item.id?item:i):[item,...old];return next?[next,...updated]:updated});}
 function create(kind:Kind,due=''){setDraft({...blank(kind),due})}
 const [notificationStatus,setNotificationStatus]=useState('');
 useEffect(()=>{const tick=()=>{if(!('Notification' in window)||Notification.permission!=='granted')return;for(const i of items){if(i.archived||i.kind!=='Reminder'||i.done||!i.due||new Date(i.due)>new Date())continue;const key='axis-notified-'+i.id+'-'+i.due;try{if(localStorage.getItem(key))continue;new Notification(i.title,{body:i.body||'Axis reminder'});localStorage.setItem(key,'1')}catch{setNotificationStatus('Notifications are unavailable in this browser.')}}};tick();const timer=window.setInterval(tick,30000);return()=>window.clearInterval(timer)},[items]);
 const [page,setPage]=useState('Today');
 const [collapsed,setCollapsed]=useState(false);
 const [mobile,setMobile]=useState(false);
 const [theme,setTheme]=useState(()=>localStorage.getItem('axis-theme')||'system');
 const [search,setSearch]=useState(false);
 const [query,setQuery]=useState('');
 useEffect(()=>{document.documentElement.dataset.theme=theme;localStorage.setItem('axis-theme',theme)},[theme]);
 useEffect(()=>{const handler=(e:KeyboardEvent)=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();setSearch(v=>!v)}if(e.key==='Escape'){setSearch(false);setMobile(false);setDraft(null)}};window.addEventListener('keydown',handler);return()=>window.removeEventListener('keydown',handler)},[]);
 function navigate(name:string){setPage(name);setMobile(false);setSearch(false);setQuery('')}
 const date=new Intl.DateTimeFormat(undefined,{weekday:'long',month:'long',day:'numeric'}).format(new Date());
 return <div className={'shell '+(collapsed?'collapsed':'')}>
 {mobile&&<button className="scrim" aria-label="Close navigation" onClick={()=>setMobile(false)}/>}
 <aside className={'sidebar '+(mobile?'open':'')}>
 <div className="brand"><div className="logo"><LayoutGrid size={19}/></div><div className="brand-text"><strong>Axis</strong><small>Personal workspace</small></div><button className="icon collapse" aria-label="Toggle sidebar" onClick={()=>setCollapsed(!collapsed)}>{collapsed?<ChevronRight size={16}/>:<ChevronLeft size={16}/>}</button></div>
 <button className="search" onClick={()=>setSearch(true)}><Search size={16}/><span>Find anything</span><kbd>Ctrl K</kbd></button>
 <nav>{groups.map(g=><section key={g.title}><h2>{g.title}</h2>{g.items.map(([name,Icon])=><button key={name} title={name} className={'nav-item '+(page===name?'active':'')} onClick={()=>navigate(name)}><Icon size={17}/><span>{name}</span></button>)}</section>)}</nav>
 <div className="sidebar-bottom"><button className="nav-item" onClick={()=>navigate('Settings')}><Settings size={17}/><span>Settings</span></button><div className="profile"><div className="avatar">A</div><div className="brand-text"><strong>Personal</strong><small>Local workspace</small></div></div></div>
 </aside>
 <main><header><div className="crumb"><button className="icon mobile-menu" aria-label="Open navigation" onClick={()=>setMobile(true)}><Menu size={20}/></button><span>Workspace</span><ChevronRight size={14}/><strong>{page}</strong></div><div className="header-actions"><button className="icon" aria-label="Quick capture" onClick={()=>create('Inbox')}><Plus size={20}/></button><button className="icon" aria-label="Search" onClick={()=>setSearch(true)}><Search size={18}/></button><button className="icon" aria-label="Toggle theme" onClick={()=>setTheme(theme==='dark'?'light':'dark')}><Moon size={18}/></button><button className="icon" aria-label="About Axis" onClick={()=>navigate('About')}><CircleHelp size={18}/></button></div></header>
 <div className="content">{error&&<p role="alert">{error}</p>}{['Today','Inbox','Tasks','Calendar','Notes','Reminders'].includes(page)?<Workspace key={page} page={page} items={items.filter(item=>!item.archived)} save={save} remove={remove} edit={setDraft} create={create}/>:organizationPages.includes(page)?<Organization key={page} page={page} items={items} areas={areas} updateArea={updateArea} save={save} remove={remove} edit={setDraft} create={(kind,area)=>setDraft({...blank(kind),area})}/>:page==='Settings'?<><h1>Settings</h1><section className="panel"><h2>Appearance</h2><label htmlFor="theme">Theme</label><select id="theme" value={theme} onChange={e=>setTheme(e.target.value)}><option value="system">System</option><option value="light">Light</option><option value="dark">Dark</option></select></section><section className="panel agenda"><h2>Notifications</h2><p>Reminders can notify you while Axis is open. Closed-app delivery is not supported yet.</p><button className="primary" onClick={async()=>{if(!("Notification" in window)){setNotificationStatus("Unsupported browser");return}try{setNotificationStatus(await Notification.requestPermission())}catch{setNotificationStatus("Permission request failed")}}}>Enable notifications</button><p role="status">{notificationStatus}</p></section></>:<><div className="eyebrow">Axis workspace</div><h1>{page}</h1><section className="panel"><h2>{page==='About'?'About Axis':'Workspace foundation'}</h2><p className="empty">{page==='About'?'Axis brings your plans, notes and everyday commitments together. Daily productivity is available locally.':'This section is reserved for a later implementation phase. No personal data is stored here yet.'}</p></section></>}</div>
 </main>{search&&<div className="modal-backdrop" onClick={()=>setSearch(false)}><section className="modal" role="dialog" aria-modal="true" aria-label="Navigate workspace" onClick={e=>e.stopPropagation()}><div className="modal-input"><Search size={18}/><input autoFocus placeholder="Find a workspace..." value={query} onChange={e=>setQuery(e.target.value)}/><button className="icon" aria-label="Close search" onClick={()=>setSearch(false)}><X size={18}/></button></div><div className="results">{items.filter(i=>([i.title,i.body,i.area,i.collection,i.url,...(i.tags||[])].join(" ")).toLowerCase().includes(query.toLowerCase())).map(i=><button className="nav-item" key={i.id} onClick={()=>{setSearch(false);setDraft(i)}}><NotebookPen size={17}/>{i.title} · {i.kind}{i.archived?" · Archived":""}</button>)}{groups.flatMap(g=>g.items.map(([name,Icon])=>name.toLowerCase().includes(query.toLowerCase())?<button className="nav-item" key={name} onClick={()=>navigate(name)}><Icon size={17}/>{name}</button>:null))}</div></section></div>}
 {draft&&<Editor key={draft.id} initial={draft} items={items} areas={areas} onOpen={setDraft} onSave={i=>{save(i);setDraft(null)}} onClose={()=>setDraft(null)}/>}
 </div>
}
createRoot(document.getElementById('root')!).render(<App/>);
