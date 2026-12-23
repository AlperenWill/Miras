/** Mermer dokularını ayrı iş parçacığında hesaplar: açılışta sayfa donmaz */
import { mermerHesapla, type Mermer } from './mermer';

const ben = self as unknown as { onmessage: (e: MessageEvent<{ kind: Mermer; n: number }>) => void; postMessage: (m: unknown, t: Transferable[]) => void };
ben.onmessage = ({ data: { kind, n } }) => { const v = mermerHesapla(kind, n); ben.postMessage({ kind, n, v }, [v.col.buffer, v.nor.buffer, v.rgh.buffer]); };
