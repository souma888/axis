import {useEffect,useState} from 'react';
export type Kind='Inbox'|'Task'|'Note'|'Reminder'|'Resource'|'Idea'|'Goal'|'Plan';
export type Item={id:string;kind:Kind;title:string;body:string;due:string;priority:'Low'|'Medium'|'High';done:boolean;pinned:boolean;created:string;url?:string;links?:string[];area?:string;tags?:string[];collection?:string;archived?:boolean;subtasks?:{id:string;title:string;done:boolean}[];dependsOn?:string[];repeat?:'None'|'Daily'|'Weekly'|'Monthly';attachments?:{name:string;data:string}[]};
export const kinds:Kind[]=['Inbox','Task','Note','Reminder','Resource','Idea','Goal','Plan'];
export function day(d=new Date()){return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')}
export function blank(kind:Kind):Item{return {id:crypto.randomUUID(),kind,title:'',body:'',due:'',priority:'Medium',done:false,pinned:false,created:new Date().toISOString()}}
export function useItems(){const [items,setItems]=useState<Item[]>(()=>{try{const x=JSON.parse(localStorage.getItem('axis-items-v1')||'[]');return Array.isArray(x)?x:[]}catch{return []}});const [error,setError]=useState('');useEffect(()=>{try{localStorage.setItem('axis-items-v1',JSON.stringify(items));setError('')}catch{setError('Local storage is unavailable or full. Changes may not survive reload.')}},[items]);return {items,setItems,error}}

export function nextOccurrence(item:Item):Item|null{
 if(!item.repeat||item.repeat==='None'||!item.due)return null;
 const d=new Date(item.due);if(Number.isNaN(d.getTime()))return null;
 const now=new Date();
 do{if(item.repeat==='Daily')d.setDate(d.getDate()+1);else if(item.repeat==='Weekly')d.setDate(d.getDate()+7);else{const n=d.getDate();d.setDate(1);d.setMonth(d.getMonth()+1);d.setDate(Math.min(n,new Date(d.getFullYear(),d.getMonth()+1,0).getDate()))}}while(d<=now);
 return {...item,id:crypto.randomUUID(),done:false,due:day(d)+'T'+String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0'),created:new Date().toISOString(),subtasks:item.subtasks?.map(t=>({...t,done:false}))}
}
