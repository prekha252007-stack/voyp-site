import LoginForm from './LoginForm';

export const metadata = { title: 'Editor sign in', robots: { index: false, follow: false } };

export default async function LoginPage({ searchParams }) {
  const { expired } = await searchParams;
  return (
    <main className="page wrap" style={{ maxWidth: 460 }}>
      <div className="pagehead">
        <div className="kicker">Editorial team only</div>
        <h1>Sign in</h1>
      </div>
      <LoginForm expired={!!expired} />
    </main>
  );
}
