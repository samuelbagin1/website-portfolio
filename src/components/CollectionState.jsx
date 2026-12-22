import Action from './Action';

export default function CollectionState({ loading, error, retry, name, children }) {
  if (loading) {
    return (
      <div className="editorial-status" role="status">
        <p>Loading {name}…</p>
        <div className="editorial-placeholder" aria-hidden="true" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="editorial-status">
        <div role="alert">
          <h2>Couldn’t load {name}</h2>
          <p>{error}</p>
        </div>
        <Action onClick={retry} direction={null}>Try again</Action>
      </div>
    );
  }

  return children;
}
