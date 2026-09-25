const https = require('https');
const token = 'JWT eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ0b2tlbl90eXBlIjoiYWNjZXNzIiwiZXhwIjoxNzkwMzExMzEzLCJpYXQiOjE3OTAyMjQ5MTMsImp0aSI6IjNhY2RmMGY5ZTMwOTRkOTI5M2I4NTRjMzUxZmY1YTU2IiwidXNlcl9pZCI6IjljMjc4Yjg2LTRiODEtNDM2Yy05ZDM1LTFmNWZkZjI2YmJjNiJ9.qArS46ejk1DwAq499zTrhSLm2ZMFWiGxmHJKoPMu5T0';

function testPost(name, contentType, data) {
  const req = https.request({
    hostname: 'apidemo.welldonehealth.in',
    path: '/apiV1/symptomes-catlog/',
    method: 'POST',
    headers: {
      'Authorization': token,
      'Content-Type': contentType,
      'Content-Length': Buffer.byteLength(data)
    }
  }, res => {
    let out = '';
    res.on('data', c => out += c);
    res.on('end', () => console.log(name, res.statusCode, out));
  });
  req.on('error', e => console.error(name, e.message));
  req.write(data);
  req.end();
}

const boundary = '----WebKitFormBoundary7MA4YWxkTrZu0gW';
let body = '';
body += '--' + boundary + '\r\nContent-Disposition: form-data; name="status"\r\n\r\ntrue\r\n';
body += '--' + boundary + '\r\nContent-Disposition: form-data; name="branch"\r\n\r\n212\r\n';
body += '--' + boundary + '\r\nContent-Disposition: form-data; name="symptomes"\r\n\r\nabc\r\n';
body += '--' + boundary + '\r\nContent-Disposition: form-data; name="is_diagnosis"\r\n\r\ntrue\r\n';
body += '--' + boundary + '\r\nContent-Disposition: form-data; name="is_observation"\r\n\r\nfalse\r\n';
body += '--' + boundary + '--\r\n';

testPost('Multipart Form Data', 'multipart/form-data; boundary=' + boundary, body);
