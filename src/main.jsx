import { createRoot } from 'react-dom/client';
import '@fontsource-variable/unbounded';
import '@fontsource-variable/overpass';
import './styles/base.css';
import './styles/sections.css';
import App from './App';

createRoot(document.getElementById('root')).render(<App />);
