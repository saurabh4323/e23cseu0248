import axios from 'axios';
import dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.resolve(__dirname, '../../.env') });

export type LogStack = 'backend' | 'frontend';
export type LogLevel = 'debug' | 'info' | 'warn' | 'error' | 'fatal';
export type LogPackage = 
  | 'cache' | 'controller' | 'cron_job' | 'db' | 'domain' 
  | 'handler' | 'repository' | 'route' | 'service' | 'auth' 
  | 'config' | 'middleware' | 'utils';

export const Log = async (
  stk: LogStack,
  lvl: LogLevel,
  pkg: LogPackage,
  msg: string
) => {
  const vStk = ['backend', 'frontend'];
  const vLvl = ['debug', 'info', 'warn', 'error', 'fatal'];
  const vPkg = [
    'cache', 'controller', 'cron_job', 'db', 'domain', 
    'handler', 'repository', 'route', 'service', 'auth', 
    'config', 'middleware', 'utils'
  ];

  if (!vStk.includes(stk)) throw new Error('bad stk');
  if (!vLvl.includes(lvl)) throw new Error('bad lvl');
  if (!vPkg.includes(pkg)) throw new Error('bad pkg');

  const m = msg.trim();
  if (!m) throw new Error('no msg');

  try {
    await axios.post('http://4.224.186.213/evaluation-service/logs', {
      stack: stk,
      level: lvl,
      package: pkg,
      message: m
    }, {
      headers: { 
        Authorization: `Bearer ${process.env.TOKEN}`,
        'clientID': process.env.CLIENT_ID,
        'clientSecret': process.env.CLIENT_SECRET
      }
    });
  } catch (e) {
  }
};
