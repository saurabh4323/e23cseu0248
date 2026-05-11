import axios from 'axios';
import { Log } from '../../logging_middleware/src/logger';
import dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.resolve(__dirname, '../../.env') });

interface Depot {
  id: string;
  mh: number;
}

interface VechTas {
  tkid: string;
  dur: number;
  imp: number;
}

const optMain = (tsks: VechTas[], hrs: number) => {
  const n = tsks.length;
  const dp = Array.from({ length: n + 1 }, () => Array(hrs + 1).fill(0));

  for (let i = 1; i <= n; i++) {
    const t = tsks[i - 1];
    for (let w = 0; w <= hrs; w++) {
      if (t.dur <= w) {
        dp[i][w] = Math.max(t.imp + dp[i - 1][w - t.dur], dp[i - 1][w]);
      } else {
        dp[i][w] = dp[i - 1][w];
      }
    }
  }

  const pckd: VechTas[] = [];
  let rem = hrs;
  for (let i = n; i > 0 && rem > 0; i--) {
    if (dp[i][rem] !== dp[i - 1][rem]) {
      pckd.push(tsks[i - 1]);
      rem -= tsks[i - 1].dur;
    }
  }

  return {
    total: dp[n][hrs],
    pckd
  };
};

export const runSec = async () => {
  try {
    await Log('backend', 'info', 'service', 'start');

    const conf = { 
      headers: { 
        Authorization: `Bearer ${process.env.TOKEN}`,
        'clientID': process.env.CLIENT_ID,
        'clientSecret': process.env.CLIENT_SECRET
      } 
    };

    await Log('backend', 'info', 'service', 'fetch');
    const [dr, vr] = await Promise.all([
      axios.get('http://4.224.186.213/evaluation-service/depots', conf),
      axios.get('http://4.224.186.213/evaluation-service/vehicles', conf)
    ]);

    await Log('backend', 'info', 'service', 'ok');

    const deps: Depot[] = dr.data.depots.map((d: any) => ({ id: d.ID, mh: d.MechanicHours }));
    const tsks: VechTas[] = vr.data.vehicles.map((v: any) => ({ tkid: v.TaskID, dur: v.Duration, imp: v.Impact }));

    await Log('backend', 'info', 'service', `deps: ${deps.length}`);

    const ans = deps.map(d => {
      const res = optMain(tsks, d.mh);
      return {
        did: d.id,
        mImp: res.total,
        tsks: res.pckd
      };
    });

    await Log('backend', 'info', 'service', 'done');
    return ans;

  } catch (err: any) {
    await Log('backend', 'error', 'service', 'fail');
    throw err;
  }
};
