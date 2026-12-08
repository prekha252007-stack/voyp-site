import Link from 'next/link';

export const metadata = { title: 'About us' };

export default function About() {
  const email = process.env.EDITOR_EMAIL || 'voicesofyoungpolicymakersindia@gmail.com';
  return (
    <main className="page wrap narrow static">
      <div className="pagehead">
        <h1>About us</h1>
        <p>Young people shouldn&apos;t have to wait for a seat at the table before they can contribute to the conversation.</p>
      </div>

      <h2>Why Voices of Young Policy Makers India?</h2>
      <p>
        I started Voices of Young Policy Makers India with a simple thought: why should young people have to wait until they are
        established professionals, academics or policymakers before their perspectives are taken seriously?
      </p>
      <p>
        Across India, there are students, young researchers and independent thinkers who have questions about the world around
        them. They observe, question, research, disagree and develop ideas about the society they live in. Yet many of these
        perspectives never make it beyond a classroom discussion, a personal notebook or a social media post.
      </p>
      <p>I wanted to create a space where they could go further.</p>
      <p>
        A space where a young person could share an opinion, present an argument, question an existing policy, explore a
        social issue or bring attention to something that deserves discussion.
      </p>
      <p>
        This platform is not about giving every opinion automatic validation. It is about giving thoughtful perspectives an
        opportunity to be heard, examined and challenged.
      </p>
      <p>
        We believe that meaningful conversations should not be restricted by age, institutional affiliation, professional
        status or geographical location. Because young people shouldn&apos;t have to wait for a seat at the table before they
        can contribute to the conversation.
      </p>
      <p>This is an attempt to make that conversation possible.</p>

      <h2>Who we are</h2>
      <div className="bio" style={{ borderTop: 0, paddingTop: 0, marginTop: 8 }}>
        <div className="avatar lg">RP</div>
        <div>
          <strong style={{ fontSize: 18 }}>Rekha P</strong>
          <span className="meta"> · Founder</span>
          <p>
            19-year-old third-year MBBS student at Government Cuddalore Medical College, affiliated to The Tamil Nadu
            Dr. M.G.R. Medical University. Rekha is also the founder of <em>Unveiled Records of Medicine</em>, a Substack
            newsletter and a space for stories medicine often leaves untold: forgotten histories, ethical questions,
            scientific controversies, institutional failures and the people behind them. Because medicine is, after all,
            about people.
          </p>
        </div>
      </div>

      <h2>How we work</h2>
      <p>
        Every piece is reviewed by our editors before it is published. We check facts and sources, work with writers on edits,
        and publish under the writer&apos;s own name. Writers keep their copyright.
      </p>

      <h2 id="contact">Contact</h2>
      <p>Email us at <a href={`mailto:${email}`} style={{ textDecoration: 'underline', wordBreak: 'break-all' }}>{email}</a>.</p>
      <p><Link href="/submit" className="btn btn-accent">Write for us</Link></p>
    </main>
  );
}
