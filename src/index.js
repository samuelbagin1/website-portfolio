import React, { useEffect } from 'react';
import ReactDOM from 'react-dom/client';
import './index.css';
import { finishBoot } from './lib/boot';
import App from './App';
import Contact from './Contact';
import Portfolio from './Portfolio';
import Skills from './Skills';
import Book from './Book';
import NotFound from './NotFound';

import Develop from './subpages/Develop'
import DevelopDetailed from './subpages/DevelopDetailed'
import Graphic from './subpages/Graphic'
import Photo from './subpages/Photo'
import Video from './subpages/Video'

import Upload from './subpages/Upload'


import {
  createBrowserRouter,
  RouterProvider,
} from "react-router-dom";



const router = createBrowserRouter([
  {
    path: "/",
    element: <App />,
  },

  {
    path: "/contact",
    element: <Contact />,
  },

  {
    path: "/portfolio",
    element: <Portfolio />,
  },

  {
    path: "/skills",
    element: <Skills />,
  },

  {
    path: "/portfolio/develop",
    element: <Develop />,
  },

  {
    path: "/portfolio/develop/:slugId",
    element: <DevelopDetailed />,
  },

  {
    path: "/portfolio/graphic",
    element: <Graphic />,
  },

  {
    path: "/portfolio/photo",
    element: <Photo />,
  },

  {
    path: "/portfolio/video",
    element: <Video />,
  },

  {
    path: "/kniha",
    element: <Book />,
  },

  {
    path: "/upload",
    element: <Upload />,
  },
  {
    path: "*",
    element: <NotFound />,
  },
]);

window.history.scrollRestoration = "manual";
window.scrollTo({ top: 0, left: 0, behavior: "auto" });

router.subscribe(() => {
  window.scrollTo({ top: 0, left: 0, behavior: "auto" });
});

// In your main index.js file
if ('storage' in navigator && 'estimate' in navigator.storage) {
  navigator.storage.estimate().then(estimate => {
    console.log('Storage estimate:', estimate);
  });
}

// Set SameSite cookie attribute
document.cookie = `session=YOUR_SESSION_ID; Secure; SameSite=None; Path=/`;

function Root() {
  // The homepage says so itself, once its particles are running. If they are slow, fail to
  // load or the visitor leaves first, the loader still goes.
  useEffect(() => {
    if (window.location.pathname !== '/') finishBoot();
    else window.setTimeout(finishBoot, 4000);
  }, []);
  return <RouterProvider router={router} />;
}

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
    <Root />
);
