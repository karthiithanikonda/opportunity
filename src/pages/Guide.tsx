import { Link } from 'react-router-dom';
import { PageHead, usePageTitle } from '../components/ui';
import { DATA_CHECKED_ON } from '../data/opportunities';
import { formatDay } from '../lib/dates';
import { WEIGHTS } from '../lib/match';

export function Guide() {
  usePageTitle('How it works');
  return (
    <div className="page narrow prose">
      <PageHead title="How it works" />
      <h2>The match score</h2>
      <p>The score comes from fixed rules that you can check. It does not predict if you will be selected.</p>
      <table>
        <thead>
          <tr>
            <th>Part</th>
            <th>Points</th>
            <th>How you get them</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>Skills</td>
            <td>{WEIGHTS.skills}</td>
            <td>The share of the skills that you have. A closely related skill counts 40%.</td>
          </tr>
          <tr>
            <td>Field</td>
            <td>{WEIGHTS.field}</td>
            <td>It is in a field that you chose, or it is open to all fields.</td>
          </tr>
          <tr>
            <td>Projects</td>
            <td>{WEIGHTS.projects}</td>
            <td>Your projects mention the skills it asks for. Two projects give all points.</td>
          </tr>
          <tr>
            <td>Interests</td>
            <td>{WEIGHTS.interests}</td>
            <td>Its description mentions one of your interests.</td>
          </tr>
        </tbody>
      </table>
      <p>Opportunities that ask for no skills, such as most scholarships, show no score.</p>

      <h2>Where the opportunities come from</h2>
      <p>
        Every entry is a real programme or portal with a link to its official page. Dated entries were last checked on {formatDay(DATA_CHECKED_ON)} and do not
        update by themselves. Where a date came from another website, the page of the opportunity says so. Some skill lists are our suggestion. Always confirm the date and
        the rules on the official page.
      </p>
      <p>
        You can <Link to="/add">add your own</Link>.
      </p>

      <h2>Stay safe</h2>
      <p>Real internships do not ask you to pay for a job, a laptop or training. Do not send your Aadhaar, bank details or a one-time code to someone who contacts you first.</p>

      <h2>Your data</h2>
      <p>
        There is no account and no server. Your profile, tracker and notes stay in this browser, and your résumé is never uploaded. If you clear the browser data
        they are gone, so <Link to="/profile">save a backup</Link>.
      </p>
    </div>
  );
}
