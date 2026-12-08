import LoginForm from './LoginForm';

export const metadata = { title: 'Editor sign in', robots: { index: false } };

export default function LoginPage() {
  return (
    <main className="page wrap" style={{ maxWidth: 420 }}>
      <div className="pagehead"><h1>Editors</h1><p>Sign in to review submissions.</p></div>
      <LoginForm />
    </main>
  );
}
