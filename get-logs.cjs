const { Client } = require('ssh2');
const conn = new Client();
const host = (process.env.DEPLOY_SERVER_HOST || '').trim();
const username = (process.env.DEPLOY_SERVER_USER || 'root').trim();
const password = process.env.DEPLOY_SERVER_PASSWORD || '';

if (!host || !password) {
  console.error('Missing DEPLOY_SERVER_HOST or DEPLOY_SERVER_PASSWORD environment variables.');
  process.exit(1);
}

conn.on('ready', () => {
  conn.exec('pm2 logs --lines 150 --nostream', (err, stream) => {
    if (err) throw err;
    stream.on('close', () => {
      conn.end();
    }).on('data', (data) => {
      console.log(data.toString());
    }).stderr.on('data', (data) => {
      console.error(data.toString());
    });
  });
}).connect({
  host,
  port: Number(process.env.DEPLOY_SERVER_PORT || 22),
  username,
  password,
});
