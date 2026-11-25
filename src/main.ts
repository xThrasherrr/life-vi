// Starts LIFE VI: loads the global styles, mounts the app, and sets up install, offline and storage support.
import { mount } from 'svelte';
import './app.css';
import App from './App.svelte';
import { setUpPwa } from './lib/pwa.svelte';

mount(App, { target: document.getElementById('app')! });
setUpPwa();
