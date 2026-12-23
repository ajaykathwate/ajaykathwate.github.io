import { GridField } from '@/components/GridField';
import { Header } from '@/components/Header';
import { Rail } from '@/components/Rail';
import { Deck } from '@/deck/Deck';
import type { SectionId } from '@/deck/sections';
import { useSpotlight } from '@/lib/effects';
import { About } from '@/sections/About';
import { Contact } from '@/sections/Contact';
import { Experience } from '@/sections/Experience';
import { Home } from '@/sections/Home';
import { Skills } from '@/sections/Skills';
import { Work } from '@/sections/Work';

function renderSection(id: SectionId) {
  switch (id) {
    case 'home':
      return <Home />;
    case 'about':
      return <About />;
    case 'experience':
      return <Experience />;
    case 'work':
      return <Work />;
    case 'skills':
      return <Skills />;
    case 'contact':
      return <Contact />;
  }
}

export default function App() {
  useSpotlight();
  return (
    <div className="app">
      <GridField />
      <Header />
      <Deck render={renderSection} />
      <Rail />
    </div>
  );
}
