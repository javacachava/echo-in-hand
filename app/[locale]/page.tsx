import {App} from '@/components/App';
import type {Locale} from '@/lib/domain';
export default async function Page({params}:{params:Promise<{locale:Locale}>}){const {locale}=await params;return <App locale={locale}/>}
