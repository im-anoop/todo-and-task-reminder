import './style.css';
export const metadata={title:'Todos — Plan. Remind. Complete.',description:'Personal task and reminder workspace',manifest:'/manifest.webmanifest'};
export default function Layout({children}:{children:React.ReactNode}){return <html lang="en"><body>{children}</body></html>}
