export type Part={page:number|null;text:string};
export type Ticket={removed:boolean;cancel:(()=>void)|null};
export async function readPdf(bytes:ArrayBuffer,ticket:Ticket):Promise<Part[]|null>{
 const pdfjs=await import('pdfjs-dist');if(ticket.removed)return null;
 pdfjs.GlobalWorkerOptions.workerSrc='/assets/pdfjs/pdf.worker.mjs';
 const task=pdfjs.getDocument({data:new Uint8Array(bytes),disableFontFace:true,useSystemFonts:false,useWorkerFetch:false,useWasm:false,enableXfa:false,stopAtErrors:true,verbosity:0});
 ticket.cancel=()=>{void task.destroy().catch(()=>{})};let timedOut=false;const timer=setTimeout(()=>{timedOut=true;void task.destroy().catch(()=>{})},15000);
 try{const pdf=await task.promise;if(pdf.numPages>25)throw new Error('pages');const parts:Part[]=[];let total=0;for(let pageNumber=1;pageNumber<=pdf.numPages;pageNumber++){if(ticket.removed)return null;const page=await pdf.getPage(pageNumber);const content=await page.getTextContent();const text=content.items.map(part=>'str'in part?part.str+(part.hasEOL?'\n':' '):'').join('').trim();page.cleanup();total+=text.length;if(total>1000000)throw new Error('length');if(text)parts.push({page:pageNumber,text})}if(!parts.length)throw new Error('empty');return parts}
 catch(error){if(ticket.removed)return null;if(timedOut)throw new Error('timeout');if(error instanceof Error&&error.name==='PasswordException')throw new Error('password');if(error instanceof Error&&['pages','length','empty'].includes(error.message))throw error;throw new Error('invalid')}
 finally{clearTimeout(timer);ticket.cancel=null;await task.destroy().catch(()=>{})}
}
