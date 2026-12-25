import { useState } from 'react';
import { Link } from 'react-router-dom';
import Land from '@/components/Land';
import { hourNow } from '@/lib/postcard';
import './home.css';
import './links.css';

const NotFound = () => {
  const [hour] = useState(hourNow);
  return (
    <div className="home">
      <main className={`top cards ${hour}`}>
        <Land hour={hour} />
        <h1>Wrong turn</h1>
        <p>There’s no page at this address.</p>
        <p className="go"><Link className="button" to="/">Go to the home page</Link></p>
      </main>
    </div>
  );
};

export default NotFound;
