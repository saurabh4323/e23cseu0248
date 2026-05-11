import axios from 'axios';
import dotenv from 'dotenv';
import path from 'path';
import { Log } from '../../logging_middleware/src/logger';

dotenv.config({ path: path.resolve(__dirname, '../../.env') });

interface Notif {
  id: string;
  typ: string;
  msg: string;
  read: boolean;
  cat: string;
}

const wts: Record<string, number> = {
  'Placement': 3,
  'Result': 2,
  'Event': 1
};

const getPri = async () => {
  try {
    await Log('backend', 'info', 'service', 'start');

    const tok = process.env.TOKEN;
    const cid = process.env.CLIENT_ID;
    const sec = process.env.CLIENT_SECRET;

    await Log('backend', 'info', 'service', 'fetch');
    const res = await axios.get('http://4.224.186.213/evaluation-service/notifications', {
      headers: {
        Authorization: `Bearer ${tok}`,
        clientID: cid,
        clientSecret: sec
      }
    });

    const data: any = res.data;
    const list: Notif[] = data.notifications.map((d: any) => ({
      id: d.ID,
      typ: d.Type,
      msg: d.Message,
      read: d.isRead || false,
      cat: d.Timestamp
    }));

    await Log('backend', 'info', 'service', `sort:${list.length}`);

    const ans = list
      .filter(n => !n.read)
      .sort((a, b) => {
        const wa = wts[a.typ] || 0;
        const wb = wts[b.typ] || 0;
        if (wa !== wb) return wb - wa;
        return new Date(b.cat).getTime() - new Date(a.cat).getTime();
      })
      .slice(0, 10);

    await Log('backend', 'info', 'service', 'done');
    return ans;
  } catch (err: any) {
    await Log('backend', 'error', 'service', 'fail');
    throw err;
  }
};

export { getPri };
