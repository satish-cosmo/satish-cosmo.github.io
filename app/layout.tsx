import {chapterScript} from './cosmos/navigation'
import localFont from 'next/font/local'

const inter = localFont({src:'../node_modules/@fontsource-variable/inter-tight/files/inter-tight-latin-wght-normal.woff2', weight:'100 900'})
const instrument = localFont({variable:'--display',src:[
  {path:'../node_modules/@fontsource/instrument-serif/files/instrument-serif-latin-400-normal.woff2', style:'normal'},
  {path:'../node_modules/@fontsource/instrument-serif/files/instrument-serif-latin-400-italic.woff2', style:'italic'}
]})
export const metadata={
 title:'Satish Kalivarapu — AI & ML student and author',
 description:'Satish Kalivarapu is an AI and machine learning student at SRKR Engineering College and author of You Are the Cosmos.'
}
export default function Layout({children}:{children:React.ReactNode}){
 return <html lang="en" suppressHydrationWarning><head><style>{'@media(prefers-reduced-motion:no-preference){@view-transition{navigation:auto}}'}</style><script dangerouslySetInnerHTML={{__html:chapterScript}}/></head><body className={inter.className+' '+instrument.variable}>{children}</body></html>
}





