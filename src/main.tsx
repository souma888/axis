import { useEffect, useState } from 'react';
import { Activity, Archive, Bell, BookOpen, Bookmark, Briefcase, CalendarDays, ChevronLeft, ChevronRight, CircleHelp, FolderKanban, GraduationCap, Inbox, LayoutGrid, Lightbulb, ListTodo, Menu, Moon, NotebookPen, Plus, Search, Settings, Sun, Target, User, X } from 'lucide-react';
import './styles.css';
import {Editor,Workspace} from './Workspace';
import {blank,useItems,type Item,type Kind} from './items';
import { createRoot } from 'react-dom/client';

const groups = [
 {title:'Workspace',items:[['Today',Sun],['Inbox',Inbox],['Tasks',ListTodo],['Calendar',CalendarDays],['Notes',NotebookPen],['Reminders',Bell]]},
 {title:'My areas',items:[['Academics',GraduationCap],['Learning',BookOpen],['Projects',FolderKanban],['Career',Briefcase],['Personal',User],['Resources',Bookmark]]},
 {title:'Planning',items:[['Goals & plans',Target],['Ideas',Lightbulb],['Insights',Activity],['Archive',Archive]]}
] as const;
function App(){
 const {items,setItems,error}=useItems();
 const [draft,setDraft]=useState<Item|null>(null);
 function save(item:Item){setItems(old=>old.some(i=>i.id===item.id)?old.map(i=>i.id===item.id?item:i):[item,...old]);}
 function create(kind:Kind,due=''){setDraft({...blank(kind),due})}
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
 <div className="content">{error&&<p role="alert">{error}</p>}{['Today','Inbox','Tasks','Calendar','Notes','Reminders'].includes(page)?<Workspace key={page} page={page} items={items} save={save} remove={id=>setItems(old=>old.filter(i=>i.id!==id))} edit={setDraft} create={create}/>:page==='Settings'?<><h1>Settings</h1><section className="panel"><h2>Appearance</h2><label htmlFor="theme">Theme</label><select id="theme" value={theme} onChange={e=>setTheme(e.target.value)}><option value="system">System</option><option value="light">Light</option><option value="dark">Dark</option></select></section></>:<><div className="eyebrow">Axis workspace</div><h1>{page}</h1><section className="panel"><h2>{page==='About'?'About Axis':'Workspace foundation'}</h2><p className="empty">{page==='About'?'Axis brings your plans, notes and everyday commitments together. Daily productivity is available locally.':'This section is reserved for a later implementation phase. No personal data is stored here yet.'}</p></section></>}</div>
 </main>{search&&<div className="modal-backdrop" onClick={()=>setSearch(false)}><section className="modal" role="dialog" aria-modal="true" aria-label="Navigate workspace" onClick={e=>e.stopPropagation()}><div className="modal-input"><Search size={18}/><input autoFocus placeholder="Find a workspace..." value={query} onChange={e=>setQuery(e.target.value)}/><button className="icon" aria-label="Close search" onClick={()=>setSearch(false)}><X size={18}/></button></div><div className="results">{items.filter(i=>(i.title+" "+i.body).toLowerCase().includes(query.toLowerCase())).map(i=><button className="nav-item" key={i.id} onClick={()=>{setSearch(false);setDraft(i)}}><NotebookPen size={17}/>{i.title} · {i.kind}</button>)}{groups.flatMap(g=>g.items.map(([name,Icon])=>name.toLowerCase().includes(query.toLowerCase())?<button className="nav-item" key={name} onClick={()=>navigate(name)}><Icon size={17}/>{name}</button>:null))}</div></section></div>}
 {draft&&<Editor key={draft.id} initial={draft} onSave={i=>{save(i);setDraft(null)}} onClose={()=>setDraft(null)}/>}
 </div>
}
createRoot(document.getElementById('root')!).render(<App/>);
