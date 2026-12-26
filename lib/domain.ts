import {z} from 'zod';
export const STORAGE_KEY='echo-in-hand-next-demo-v1';
const text=(max:number)=>z.string().trim().min(1).max(max);
const identifier=z.string().min(1).max(100);
const message=z.discriminatedUnion('kind',[z.object({id:identifier,kind:z.literal('user'),text:text(2000)}).strict(),z.object({id:identifier,kind:z.enum(['generic','sample-question','sample-answer'])}).strict()]);
const thread=z.object({id:identifier,title:text(80),messages:z.array(message).max(100)}).strict();
const note=z.object({id:identifier,text:text(1000)}).strict();
const task=z.object({id:identifier,text:text(200),done:z.boolean()}).strict();
export const stateSchema=z.object({version:z.literal(1),revision:z.number().int().nonnegative().safe(),threads:z.array(thread).min(1).max(20),active:identifier,notes:z.array(note).max(100),tasks:z.array(task).max(100)}).strict().refine(s=>s.threads.some(t=>t.id===s.active)&&[s.threads,s.notes,s.tasks,...s.threads.map(t=>t.messages)].every(list=>new Set(list.map(item=>item.id)).size===list.length));
export type State=z.infer<typeof stateSchema>;
export type Message=z.infer<typeof message>;
export type Locale='es'|'en';
export type View='conversation'|'notes'|'tasks'|'documents';
export const initialState=():State=>({version:1,revision:0,threads:[{id:'initial',title:'01',messages:[]}],active:'initial',notes:[],tasks:[]});
export function appendMessage(state:State,textInput:string,userId:string,replyId:string):State|null{const content=textInput.trim(),current=state.threads.find(t=>t.id===state.active);if(!content||content.length>2000||!current||current.messages.length>98||!userId||!replyId||userId===replyId||current.messages.some(m=>m.id===userId||m.id===replyId))return null;return {...state,threads:state.threads.map(t=>t.id===state.active?{...t,messages:[...t.messages,{id:userId,kind:'user',text:content},{id:replyId,kind:'generic'}]}:t)}}
export function appendExample(state:State,questionId:string,answerId:string):State|null{const current=state.threads.find(t=>t.id===state.active);if(!current||current.messages.length>98||!questionId||!answerId||questionId===answerId||current.messages.some(m=>m.id===questionId||m.id===answerId))return null;return {...state,threads:state.threads.map(t=>t.id===state.active?{...t,messages:[...t.messages,{id:questionId,kind:'sample-question'},{id:answerId,kind:'sample-answer'}]}:t)}}
export function addThread(state:State,id:string):State|null{if(!id||state.threads.length>=20||state.threads.some(t=>t.id===id))return null;return {...state,active:id,threads:[...state.threads,{id,title:String(state.threads.length+1).padStart(2,'0'),messages:[]}]}}
export function saveNote(state:State,id:string,body:string):State|null{const value=body.trim(),existing=state.notes.find(n=>n.id===id);if(!id||!value||value.length>1000||(!existing&&state.notes.length>=100))return null;return {...state,notes:existing?state.notes.map(n=>n.id===id?{...n,text:value}:n):[{id,text:value},...state.notes]}}
export function addTask(state:State,id:string,body:string):State|null{const value=body.trim();if(!id||!value||value.length>200||state.tasks.length>=100||state.tasks.some(t=>t.id===id))return null;return {...state,tasks:[{id,text:value,done:false},...state.tasks]}}
