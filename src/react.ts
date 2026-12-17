// React wrapper: <PadiwayToolbar lang="id" position="left" />
import { useEffect } from 'react';
import { Padiway, type Options } from './index';

export function PadiwayToolbar(props: Options): null {
  useEffect(() => {
    if (window.padiway) return;
    const pw = new Padiway(props);
    window.padiway = pw;
    return () => { pw.destroy(); window.padiway = undefined; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return null;
}

export { Padiway };
export type { Options, State } from './index';
