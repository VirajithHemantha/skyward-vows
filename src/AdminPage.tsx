import './index.css';
import { Toaster } from 'sonner';
import { Admin } from './components/Admin';

export default function AdminPage() {
  return (<><Toaster position="top-center" /><Admin /></>);
}
