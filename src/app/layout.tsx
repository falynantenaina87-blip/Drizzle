import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import '@fontsource-variable/inter';
import '@fontsource-variable/manrope';
import '@fontsource/dm-sans/400.css';
import '@fontsource/dm-sans/600.css';
import '@fontsource/space-grotesk/400.css';
import '@fontsource/space-grotesk/600.css';
import '@fontsource/lora/400.css';
import '@fontsource/lora/600.css';
import './globals.css';
export const metadata:Metadata={title:'Frame — Animation & Prototyping Studio',description:'Un atelier de prototypage animé, local et sans compte. Composez vos états, sculptez vos transitions et donnez vie à vos idées.',openGraph:{title:'Frame — Animation & Prototyping Studio',description:'Un atelier de prototypage animé, local et sans compte. Composez vos états, sculptez vos transitions et donnez vie à vos idées.'},manifest:'/manifest.webmanifest',icons:{icon:'/icon.svg',apple:'/icon-192.png'},appleWebApp:{capable:true,title:'Frame',statusBarStyle:'black-translucent'}};
export const viewport:Viewport={width:'device-width',initialScale:1,themeColor:'#202123'};
export default function RootLayout({children}:{children:ReactNode}) {return <html lang="fr"><body>{children}</body></html>;}
