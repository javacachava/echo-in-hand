import type {Metadata} from 'next';
import {notFound} from 'next/navigation';
import type {ReactNode} from 'react';
import type {Locale} from '@/lib/domain';
import '../identity.css';
export const metadata:Metadata={title:'Echo in Hand — un espacio para pensar',description:'Una interfaz conceptual de conversación y notas.',robots:{index:false,follow:false},icons:{icon:'/assets/favicon.svg'}};
export function generateStaticParams(){return [{locale:'es'},{locale:'en'}]}
export default async function RootLayout({children,params}:{children:ReactNode;params:Promise<{locale:string}>}){const {locale}=await params;if(locale!=='es'&&locale!=='en')notFound();return <html lang={locale as Locale}><body>{children}</body></html>}
