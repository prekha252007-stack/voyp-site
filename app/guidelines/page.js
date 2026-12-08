import Link from 'next/link';
import { MAX_AGE, MIN_WORDS, MAX_WORDS } from '@/lib/config';

export const metadata = { title: 'Writer guidelines' };

export default function Guidelines() {
  return (
    <main className="page wrap narrow static">
      <div className="pagehead">
        <h1>Writer guidelines</h1>
        <p>What we publish, and how to give your piece the best chance.</p>
      </div>

      <h2>Who can write</h2>
      <p>Anyone aged {MAX_AGE} or under, from anywhere in India or the Indian diaspora. You don&apos;t need to be an expert, just well-informed and willing to back up your argument.</p>

      <h2>What we publish</h2>
      <ul>
        <li>Opinion and analysis on politics, law, the economy, education, health, environment and technology policy.</li>
        <li>{MIN_WORDS}–{MAX_WORDS} words, in clear English.</li>
        <li>One clear argument. Tell us what should change and why.</li>
        <li>Original, unpublished work. You may republish it elsewhere after it appears here, with a link back.</li>
      </ul>

      <h2>Sources</h2>
      <p>Link to the law, judgment, report or data behind every factual claim. We fact-check before publishing and may ask you for sources.</p>

      <h2>Images</h2>
      <p>Up to 2 images. Use your own photos, or ones you have permission to use, and tell us who took them. No photos of children, and no images that identify victims of crime.</p>

      <h2 id="editorial">Editorial policy</h2>
      <p>We publish views from across the political spectrum. We do not publish personal attacks, hate speech, defamatory claims, misinformation, or anything that identifies survivors of sexual violence. Editors may edit for clarity, length and accuracy, and will check major changes with you.</p>

      <h2 id="corrections">Corrections</h2>
      <p>If we get something wrong, we fix it and add a note at the end of the piece. To report an error, email us with the article link.</p>

      <h2>What happens next</h2>
      <p>After you submit, you&apos;ll get an email with a private link to track your piece and message the editors. We aim to reply within a week.</p>

      <p style={{ marginTop: 28 }}><Link href="/submit" className="btn btn-accent">Submit your piece</Link></p>
    </main>
  );
}
