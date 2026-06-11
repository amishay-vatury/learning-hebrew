import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { WelcomePage } from './pages/WelcomePage';
import { AlephBetPage } from './pages/AlephBetPage';
import { VocabPage } from './pages/VocabPage';
import { PronunciationPage } from './pages/PronunciationPage';
import { PuzzlePage } from './pages/PuzzlePage';

export default function App() {
  return (
    <BrowserRouter basename={import.meta.env.BASE_URL}>
      <Routes>
        <Route path="/"              element={<WelcomePage />} />
        <Route path="/alephbet"      element={<AlephBetPage />} />
        <Route path="/vocabulary"    element={<VocabPage />} />
        <Route path="/pronunciation" element={<PronunciationPage />} />
        <Route path="/puzzle"        element={<PuzzlePage />} />
        <Route path="*"              element={<WelcomePage />} />
      </Routes>
    </BrowserRouter>
  );
}
