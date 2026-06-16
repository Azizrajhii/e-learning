const http = require('http');
const data = JSON.stringify({ email: 'test_user@example.com', password: 'Password123', name: 'Test User' });

const options = {
  hostname: 'localhost',
  port: 5000,
  path: '/api/user/register',
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Content-Length': Buffer.byteLength(data)
  }
};

const req = http.request(options, (res) => {
  let body = '';
  res.on('data', chunk => body += chunk);
  res.on('end', () => {
    console.log('STATUS', res.statusCode);
    console.log('BODY', body);
  });
});

req.on('error', (e) => console.error('ERROR', e));
req.write(data);
req.end();
