// src/screens/Statement.tsx: the accessibility statement, linked from the app's header (European Accessibility Act;
// Trading-Surface Decalogue T8): the target, how it is tested, the known gaps and where to report a barrier.
import { useApp } from '../app';

export function Statement() {
  const { t } = useApp();
  const st = t.statement;
  return (
    <div className="tm-prose">
      <p>{st.intro}</p>
      <h3>{st.target}</h3>
      <p>{st.targetBody}</p>
      <h3>{st.tested}</h3>
      <p>{st.testedBody}</p>
      <h3>{st.gaps}</h3>
      <ul>
        {st.gapList.map((g) => (
          <li key={g}>{g}</li>
        ))}
      </ul>
      <h3>{st.contact}</h3>
      <p>
        {st.contactBody}{' '}
        <a href="https://pequ.dev/" rel="noopener">
          pequ.dev
        </a>
      </p>
      <p className="tm-hint">{st.prepared}</p>
    </div>
  );
}
