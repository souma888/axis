import { useEffect, useState } from 'react';
import { Activity, Archive, Bell, BookOpen, Bookmark, Briefcase, CalendarDays, ChevronLeft, ChevronRight, CircleHelp, FolderKanban, GraduationCap, Inbox, LayoutGrid, Lightbulb, ListTodo, Menu, Moon, NotebookPen, Plus, Search, Settings, Sun, Target, User, X } from 'lucide-react';
import './styles.css';
import { createRoot } from 'react-dom/client';

const groups = [
 {title:'Workspace',items:[['Today',Sun],['Inbox',Inbox],['Tasks',ListTodo],['Calendar',CalendarDays],['Notes',NotebookPen],['Reminders',Bell]]},
 {title:'My areas',items:[['Academics',GraduationCap],['Learning',BookOpen],['Projects',FolderKanban],['Career',Briefcase],['Personal',User],['Resources',Bookmark]]},
 {title:'Planning',items:[['Goals & plans',Target],['Ideas',Lightbulb],['Insights',Activity],['Archive',Archive]]}
] as const;
function App(){
 const [page,setPage]=useState('Today');
 const [collapsed,setCollapsed]=useState(false);
 const [mobile,setMobile]=useState(false);
 const [theme,setTheme]=useState(()=>localStorage.getItem('axis-theme')||'system');
 const [search,setSearch]=useState(false);
 const [query,setQuery]=useState('');
 useEffect(()=>{document.documentElement.dataset.theme=theme;localStorage.setItem('axis-theme',theme)},[theme]);
 useEffect(()=>{const handler=(e:KeyboardEvent)=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();setSearch(v=>!v)}if(e.key==='Escape'){setSearch(false);setMobile(false)}};window.addEventListener('keydown',handler);return()=>window.removeEventListener('keydown',handler)},[]);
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
 <main><header><div className="crumb"><button className="icon mobile-menu" aria-label="Open navigation" onClick={()=>setMobile(true)}><Menu size={20}/></button><span>Workspace</span><ChevronRight size={14}/><strong>{page}</strong></div><div className="header-actions"><button className="icon" aria-label="Search" onClick={()=>setSearch(true)}><Search size={18}/></button><button className="icon" aria-label="Toggle theme" onClick={()=>setTheme(theme==='dark'?'light':'dark')}><Moon size={18}/></button><button className="icon" aria-label="About Axis" onClick={()=>navigate('About')}><CircleHelp size={18}/></button></div></header>
 <div className="content">{page==='Today'?<><div className="eyebrow">{date}</div><h1>Your workspace</h1><p className="intro">A little clarity for everything you are working towards.</p><div className="capture"><Plus size={20}/><div><strong>Quick capture</strong><p>Tasks, thoughts and notes — coming in phase 2.</p></div><span className="tag">Planned</span></div><div className="stats">{[['Tasks today','—'],['Upcoming','—'],['Inbox','—']].map(([label,value])=><div className="panel stat" key={label}><small>{label}</small><strong>{value}</strong></div>)}</div><div className="dashboard-grid"><section className="panel"><h2>Today's priorities</h2><p className="empty">Your daily tasks will appear here once task management is connected.</p></section><section className="panel"><h2>Important & pinned</h2><p className="empty">Keep important notes and plans close at hand.</p></section><section className="panel wide"><h2>Your areas</h2><div className="areas">{groups[1].items.map(([name,Icon])=><button key={name} onClick={()=>navigate(name)}><Icon size={20}/><span>{name}</span><ChevronRight size={15}/></button>)}</div></section></div></>:page==='Settings'?<><h1>Settings</h1><section className="panel"><h2>Appearance</h2><label htmlFor="theme">Theme</label><select id="theme" value={theme} onChange={e=>setTheme(e.target.value)}><option value="system">System</option><option value="light">Light</option><option value="dark">Dark</option></select></section></>:<><div className="eyebrow">Axis workspace</div><h1>{page}</h1><section className="panel"><h2>{page==='About'?'About Axis':'Workspace foundation'}</h2><p className="empty">{page==='About'?'Axis brings your plans, notes and everyday commitments together. Phase 1 is the application shell.':'This section is reserved for a later implementation phase. No personal data is stored here yet.'}</p></section></>}</div>
 </main>{search&&<div className="modal-backdrop" onClick={()=>setSearch(false)}><section className="modal" role="dialog" aria-modal="true" aria-label="Navigate workspace" onClick={e=>e.stopPropagation()}><div className="modal-input"><Search size={18}/><input autoFocus placeholder="Find a workspace..." value={query} onChange={e=>setQuery(e.target.value)}/><button className="icon" aria-label="Close search" onClick={()=>setSearch(false)}><X size={18}/></button></div><div className="results">{groups.flatMap(g=>g.items.map(([name,Icon])=>name.toLowerCase().includes(query.toLowerCase())?<button className="nav-item" key={name} onClick={()=>navigate(name)}><Icon size={17}/>{name}</button>:null))}</div></section></div>}
 </div>
}
createRoot(document.getElementById('root')!).render(<App/>);
