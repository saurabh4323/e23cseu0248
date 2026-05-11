import express from 'express';
import dotenv from 'dotenv';
import path from 'path';
import { Log } from '../../logging_middleware/src/logger';
import { getPri } from './priority_inbox';

dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const app = express();
const port = 3001;

app.use(express.json());

app.post('/api/notifications/priority', async (req, res) => {
  try {
    await Log('backend', 'info', 'route', 'hit');
    const ans = await getPri();
    res.json({
      status: 'success',
      data: ans
    });
  } catch (err: any) {
    await Log('backend', 'error', 'route', 'fail');
    res.status(500).json({
      status: 'error',
      msg: err.message
    });
  }
});

app.listen(port, async () => {
  await Log('backend', 'info', 'config', `up:${port}`);
});
