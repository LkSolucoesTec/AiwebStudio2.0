import { OlimpoGame } from './game';
import { stations } from './game/content';

export default function App() {
  return <OlimpoGame content={stations} />;
}
