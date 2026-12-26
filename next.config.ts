import type {NextConfig} from 'next';
const demo=process.env.DEMO_BASE;
const config:NextConfig={turbopack:{root:process.cwd()},distDir:demo?'.next-demo':(process.env.NODE_ENV==='development'?'.next-dev':'.next'),devIndicators:false,poweredByHeader:false,...(demo?{output:'export',trailingSlash:true,basePath:demo.replace(/\/$/,''),images:{unoptimized:true},env:{NEXT_PUBLIC_DEMO_BASE:demo.replace(/\/$/,'')}}:{async redirects(){return [{source:'/',destination:'/es',permanent:false}]},async headers(){return [{source:'/(.*)',headers:[{key:'Content-Security-Policy',value:"connect-src 'self' blob:; worker-src 'self' blob:; object-src 'none'; base-uri 'self'"}]}]}})};
export default config;
