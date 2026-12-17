/**
 * Yürüme modunda E / "İncele" düğmesi: yakındaki kapıdan geçer ya da incelenebilir noktanın kartını açar.
 * Hiçbir kart kendiliğinden açılmaz; oyuncu yaklaşınca yalnızca istem (prompt) görünür.
 */
import { useMonumentStore } from '../store';
import { DOORS, EXHIBITS } from './interior';

const SRC = { title: 'Kültür ve Turizm Bakanlığı — Anıtkabir', url: 'https://www.ktb.gov.tr/TR-96392/anitkabir.html' };

export function interact() {
  const s = useMonumentStore.getState(), p = s.prompt;
  if (s.exhibit) { s.set({ exhibit: null }); return; }
  if (!p) return;
  if (p.id === 'quest:pick') { s.set({ quest: 'carrying', prompt: null, exhibit: { kicker: 'Görev', title: 'Bayrak elinde', text: 'Türk bayrağını sehpadan aldın. Şimdi holün sonundaki nişe, Atatürk’ün sembolik lahdine yürü ve bayrağı lahdin üzerine ört.' } }); return; }
  if (p.id === 'quest:drape') {
    s.set({ quest: 'done', prompt: null });
    setTimeout(() => { const t = useMonumentStore.getState(); if (t.quest === 'done' && !t.exhibit) t.set({ exhibit: { kicker: 'Görev tamam', title: 'Bayrak lahdin üzerinde', text: 'Bayrağı, Atatürk’ün sembolik lahdinin üzerine örttün. Bu görev oyuna özgü sembolik bir canlandırmadır; gerçek ziyarette lahde dokunulmaz ve halat önünden bakılır. Lahit tek parça kırmızı mermerdendir; naaş lahdin altındaki mezar odasındadır.', source: SRC } }); }, 3200);
    return;
  }
  const door = DOORS.find((d) => 'door:' + d.id === p.id);
  if (door) { s.teleportTo(door.to.x, door.to.z, door.to.yaw, door.to.level); s.set({ prompt: null }); return; }
  const ex = EXHIBITS.find((e) => 'ex:' + e.id === p.id);
  if (ex) s.set({ exhibit: { id: ex.id, kicker: ex.kicker, title: ex.title, text: ex.text, source: ex.source } });
}
