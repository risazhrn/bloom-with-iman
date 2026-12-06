type LoginPageProps = {
  error?: string;
  onSignIn: () => void;
};

export default function LoginPage({ error, onSignIn }: LoginPageProps) {
  return (
    <main className="login">
      <div className="login-card">
        <div className="login-sparkles" aria-hidden="true">✦ ♡ ✿ ☾</div>
        <img
          className="login-illustration v17-pixel-illustration"
          src="/pixel/v17/girl-reading.png"
          alt="Muslimah membaca Al-Qur’an"
        />
        <p className="eyebrow">YOUR LITTLE SPIRITUAL SANCTUARY</p>
        <h1>Bloom with Iman</h1>
        <p className="script">
          Tempat kecil yang hangat untuk mencatat ibadah, rasa syukur, dan perjalanan hati menuju Allah.
        </p>
        <div className="login-features">
          <span>🎀 Sync antar perangkat</span>
          <span>🌷 Jurnal harian</span>
          <span>✨ Tracker ibadah</span>
        </div>
        <button type="button" onClick={onSignIn}><svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true"><path fill="#4285F4" d="M43.6 24.5c0-1.4-.1-2.8-.4-4.1H24v7.8h11a9.4 9.4 0 0 1-4.1 6.2v5.1h6.6c3.9-3.6 6.1-8.9 6.1-15z"/><path fill="#34A853" d="M24 44c5.5 0 10.1-1.8 13.5-4.9l-6.6-5.1c-1.8 1.2-4.2 2-6.9 2-5.3 0-9.8-3.6-11.4-8.4H5.8v5.3A20 20 0 0 0 24 44z"/><path fill="#FBBC05" d="M12.6 27.6a12 12 0 0 1 0-7.2v-5.3H5.8a20 20 0 0 0 0 17.8z"/><path fill="#EA4335" d="M24 12c3 0 5.7 1 7.8 3l5.9-5.9A19.1 19.1 0 0 0 24 4 20 20 0 0 0 5.8 15.1l6.8 5.3C14.2 15.6 18.7 12 24 12z"/></svg> Continue with Google</button>
        {error && <p className="login-error" role="alert">{error}</p>}
        <p className="login-help">
          Login cukup sekali, lalu kamu bisa lanjut dari laptop atau HP dengan akun yang sama.
        </p>
      </div>
    </main>
  );
}
