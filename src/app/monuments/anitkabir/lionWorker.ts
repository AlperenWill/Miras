/// <reference lib="webworker" />
// Aslan heykelini ana iş parçacığını dondurmadan yontar; dizileri kopyalamadan geri yollar.
import { sculptLionRaw } from './lionSculpt';

self.onmessage = (e: MessageEvent<{ hi: boolean }>) => {
  const r = sculptLionRaw(e.data.hi), bufs: ArrayBuffer[] = [];
  for (const m of [r.stone, r.mane]) for (const a of [m.pos, m.nrm, m.uv, m.col, m.idx]) bufs.push(a.buffer as ArrayBuffer);
  (self as unknown as DedicatedWorkerGlobalScope).postMessage({ hi: e.data.hi, lion: r }, bufs);
};
