import { lazy, Suspense } from 'react';
import { Journey } from './journey/Journey';

const Admin = lazy(() => import('./AdminPage'));

export default function App() {
  if (window.location.pathname.replace(/\/$/, '') === '/admin') {
    return <Suspense fallback={null}><Admin /></Suspense>;
  }
  return <Journey />;
}
