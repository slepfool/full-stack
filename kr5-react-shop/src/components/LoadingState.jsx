export default function LoadingState({ error, onRetry }) {
  if (error) return <div className="state-panel state-panel--error" role="alert"><h2>Не удалось загрузить каталог</h2><p>{error}</p><button className="button" type="button" onClick={onRetry}>Повторить загрузку</button></div>;
  return <div className="state-panel" role="status"><span className="spinner" aria-hidden="true" />Загружаем товары…</div>;
}
