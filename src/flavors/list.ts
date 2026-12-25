import { lazy } from 'react';
import Home from '@/pages/Home';

/** Every way to see the site. The first one is what people land on; the rest load when picked. */
export const flavors = [
  { path: '/', name: 'Home', about: 'The main page, with everything on it', Page: Home },
  { path: '/flashlight', name: 'Flashlight', about: 'The lights are off. Seven things are hidden', Page: lazy(() => import('@/pages/Flashlight')) },
  { path: '/road-trip', name: 'Road trip', about: 'Drive through my last eight years', Page: lazy(() => import('@/pages/RoadTrip')) },
  { path: '/sand', name: 'Sand', about: 'Thousands of grains to throw around', Page: lazy(() => import('@/pages/Sand')) },
];
