import type {Metadata,Viewport} from 'next';
import './globals.css';
import '@fontsource-variable/noto-sans-kr';
export const metadata:Metadata={title:'Haru Korean | 하루',description:'A little Korean, every day. Turn your lessons into personal practice.',applicationName:'Haru Korean',manifest:'/manifest.webmanifest',appleWebApp:{capable:true,statusBarStyle:'default',title:'Haru Korean'},icons:{icon:'/haru.svg',apple:'/apple-touch-icon.png'}};
export const viewport:Viewport={width:'device-width',initialScale:1,viewportFit:'cover',themeColor:'#e9eee4'};
export default function Layout({children}:{children:React.ReactNode}){return <html lang="en" suppressHydrationWarning><body>{children}</body></html>;}
