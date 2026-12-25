import { lazy } from 'react';
import Home from '@/pages/Home';

/** Every way to see the site. The first one is what people land on; the rest load when picked. */
export const flavors = [
  { path: '/', name: 'Home', about: 'The main page, with everything on it', Page: Home },
  { path: '/flashlight', name: 'Flashlight', about: 'The lights are off, and thirteen things are hiding', Page: lazy(() => import('@/pages/Flashlight')) },
  { path: '/road-trip', name: 'Road trip', about: 'Drive through my last eight years', Page: lazy(() => import('@/pages/RoadTrip')) },
  { path: '/loose', name: 'Loose', about: 'Nothing on this page is attached', Page: lazy(() => import('@/pages/Loose')) },
  { path: '/break-in', name: 'Break in', about: 'Stop a robot from reaching the water', Page: lazy(() => import('@/pages/BreakIn')) },
  { path: '/sand', name: 'Sand', about: 'Every place I’ve worked, in sand', Page: lazy(() => import('@/pages/Sand')) },
];
