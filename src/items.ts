import {useEffect,useState} from 'react';
export type Kind='Inbox'|'Task'|'Note'|'Reminder';
export type Item={id:string;kind:Kind;title:string;body:string;due:string;priority:'Low'|'Medium'|'High';done:boolean;pinned:boolean;created:string};
export const kinds:Kind[]=['Inbox','Task','Note','Reminder'];
export function day(d=new Date()){return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')}
export function blank(kind:Kind):Item{return {id:crypto.randomUUID(),kind,title:'',body:'',due:'',priority:'Medium',done:false,pinned:false,created:new Date().toISOString()}}
export function useItems(){const [items,setItems]=useState<Item[]>(()=>{try{const x=JSON.parse(localStorage.getItem('axis-items-v1')||'[]');return Array.isArray(x)?x:[]}catch{return []}});const [error,setError]=useState('');useEffect(()=>{try{localStorage.setItem('axis-items-v1',JSON.stringify(items));setError('')}catch{setError('Local storage is unavailable or full. Changes may not survive reload.')}},[items]);return {items,setItems,error}}
