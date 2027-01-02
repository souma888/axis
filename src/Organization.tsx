import { useState } from 'react';
import { Rows } from './Workspace';
import type { Item, Kind } from './items';

export const areaPages = ['Academics', 'Learning', 'Projects', 'Career', 'Personal'];
export const organizationPages = [...areaPages, 'Areas', 'Collections', 'Resources', 'Ideas', 'Goals & plans', 'Important', 'Archive'];

type Props = {
  page: string;
  items: Item[];
  areas: string[];
  updateArea: (name: string, previous?: string) => void;
  create: (kind: Kind, area?: string) => void;
  save: (item: Item) => void;
  edit: (item: Item) => void;
  remove: (id: string) => void;
};

export function Organization({ page, items, areas, updateArea, create, ...actions }: Props) {
  const [area, setArea] = useState('');
  const [collection, setCollection] = useState('');
  const [tag, setTag] = useState('');
  const [name, setName] = useState('');
  const [editing, setEditing] = useState('');
  const source = items.filter(item => page === 'Archive' ? item.archived : !item.archived);
  const scoped = source.filter(item => {
    switch (page) {
      case 'Resources': return item.kind === 'Resource' || item.area === page;
      case 'Ideas': return item.kind === 'Idea' || item.area === page;
      case 'Goals & plans': return item.kind === 'Goal' || item.kind === 'Plan' || item.area === page;
      case 'Important': return item.pinned;
      case 'Collections': return !!item.collection;
      default: return !areaPages.includes(page) || item.area === page;
    }
  });
  const options = (values: string[]) => [...new Set(values.filter(Boolean))].sort();
  const filtered = scoped.filter(item => (!area || item.area === area)
    && (!collection || item.collection === collection) && (!tag || item.tags?.includes(tag)));
  const add = (kind: Kind) => create(kind, areaPages.includes(page) ? page : area || undefined);

  return <>
    <div className="section-head">
      <h1>{page}</h1>
      <div className="filters">
        {page === 'Resources' && <button className="primary" onClick={() => add('Resource')}>Add resource</button>}
        {page === 'Ideas' && <button className="primary" onClick={() => add('Idea')}>Add idea</button>}
        {page === 'Goals & plans' && <>
          <button className="primary" onClick={() => add('Goal')}>Add goal</button>
          <button className="secondary" onClick={() => add('Plan')}>Add plan</button>
        </>}
        {(areaPages.includes(page) || page === 'Areas') && <>
          <button className="primary" onClick={() => add('Note')}>Add note</button>
          <button className="secondary" onClick={() => add('Task')}>Add task</button>
        </>}
      </div>
    </div>
    {page === 'Areas' && <form className="panel organization-filters" onSubmit={event => {
      event.preventDefault();
      const title = name.trim();
      if (!title || areas.some(value => value.toLowerCase() === title.toLowerCase() && value !== editing)) return;
      updateArea(title, editing || undefined);
      if (area === editing && editing) setArea(title);
      setName('');
      setEditing('');
    }}>
      <label>Area name <input value={name} onChange={event => setName(event.target.value)} required /></label>
      <button className="primary">{editing ? 'Save name' : 'Create area'}</button>
      {area && !areaPages.includes(area) && <button type="button" className="secondary" onClick={() => {
        setEditing(area);
        setName(area);
      }}>Rename selected area</button>}
    </form>}
    <div className="organization-filters">
      {!areaPages.includes(page) && <label>Area <select value={area} onChange={event => setArea(event.target.value)}>
        <option value="">All areas</option>{areas.map(value => <option key={value}>{value}</option>)}
      </select></label>}
      <label>Collection <select value={collection} onChange={event => setCollection(event.target.value)}>
        <option value="">All collections</option>{options(scoped.map(item => item.collection || '')).map(value => <option key={value}>{value}</option>)}
      </select></label>
      <label>Tag <select value={tag} onChange={event => setTag(event.target.value)}>
        <option value="">All tags</option>{options(scoped.flatMap(item => item.tags || [])).map(value => <option key={value}>{value}</option>)}
      </select></label>
    </div>
    <section className="panel"><Rows {...actions} items={filtered} /></section>
  </>;
}
