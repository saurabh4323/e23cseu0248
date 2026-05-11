import express from 'express';
import { runSec } from './scheduler';
import { Log } from '../../logging_middleware/src/logger';

const app = express();
const port = 3000;

app.use(express.json());

app.post('/api/schedule', async (req, res) => {
  try {
    await Log('backend', 'info', 'route', 'hit');
    const ans = await runSec();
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
