import { useSearchParams } from 'react-router-dom';

const states = { demo: 'Demo data', worst: 'Worst case', empty: 'Empty', one: 'One', many: '1,000', loading: 'Loading', error: 'Error' };

/** Development only. Shown when the address has ?data=, so ordinary previews stay clean. */
export default function DataSwitch() {
  const [params] = useSearchParams();
  const active = params.get('data');
  if (!active) return null;

  return (
    <div style={{ position: 'fixed', zIndex: 99, bottom: 12, left: '50%', transform: 'translateX(-50%)', display: 'flex', maxWidth: '96vw', overflowX: 'auto', padding: 3, borderRadius: 9, background: '#ddd', font: '13px system-ui', whiteSpace: 'nowrap' }}>
      {Object.entries(states).map(([state, label]) => (
        <a key={state} href={`?data=${state}`} style={{ padding: '5px 10px', borderRadius: 7, color: '#111', background: state === active ? '#fff' : 'none' }}>{label}</a>
      ))}
    </div>
  );
}
