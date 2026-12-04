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
        <button type="button" onClick={onSignIn}>Continue with Google</button>
        {error && <p className="login-error" role="alert">{error}</p>}
        <p className="login-help">
          Login cukup sekali, lalu kamu bisa lanjut dari laptop atau HP dengan akun yang sama.
        </p>
      </div>
    </main>
  );
}
