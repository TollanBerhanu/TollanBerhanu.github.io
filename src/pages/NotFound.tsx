import { Link } from 'react-router-dom';
import Playground from '@/components/Playground';

const NotFound = () => (
  <>
    <Playground />
    <main className="short">
      <h1 data-solid>Not here</h1>
      <div data-solid>
        <p className="intro">There’s no page at this address.</p>
        <div className="links"><Link to="/">Go to the home page</Link></div>
      </div>
    </main>
  </>
);

export default NotFound;
