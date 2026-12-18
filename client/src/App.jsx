import HomePage from './pages/HomePage.jsx';

export default function App() {
  return (
    <div className="app">
      <header className="app-header">
        <h1>Text to Speech</h1>
        <p>Type or paste text, pick a language and voice, and listen.</p>
      </header>
      <main>
        <HomePage />
      </main>
      <footer className="app-footer">
        Text to Speech Project
      </footer>
    </div>
  );
}
