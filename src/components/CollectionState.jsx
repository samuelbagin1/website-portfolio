import Action from './Action';
import Loader from './Loader';

export default function CollectionState({ loading, error, retry, name, children }) {
  if (loading) {
    return (
      <div className="editorial-loading">
        <div className="editorial-placeholder" role="status">
          <Loader />
          <p>Loading {name}…</p>
        </div>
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
