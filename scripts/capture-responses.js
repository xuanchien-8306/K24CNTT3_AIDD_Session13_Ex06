// Records how the API answers a fixed set of requests, to compare before and after a change.
// Usage: node scripts/capture-responses.js before.txt
import {writeFileSync} from 'node:fs';
import {startServer} from '../tests/server-helper.js';

const outputFile = process.argv[2] || 'responses.txt';
const valid = {roomId: 1, owner: 'Nam', title: 'Mẫu', date: '2030-03-04', startTime: '09:00', endTime: '10:00'};
const requests = [
  ['POST', '/api/bookings', JSON.stringify(valid)],
  ['POST', '/api/bookings', JSON.stringify(valid)],
  ['POST', '/api/bookings', ''],
  ['POST', '/api/bookings', '{bad'],
  ['POST', '/api/bookings', 'null'],
  ['PATCH', '/api/bookings/1/cancel', ''],
  ['PATCH', '/api/bookings/2/cancel', '{bad'],
  ['PATCH', '/api/bookings/2/cancel', 'null'],
  ['POST', '/api/bookings/3/cancel', ''],
  ['PATCH', '/api/bookings/4/reschedule', ''],
  ['PATCH', '/api/bookings/4/reschedule', '{bad'],
  ['PATCH', '/api/bookings/4/reschedule', 'null'],
  ['PATCH', '/api/bookings/4/reschedule', JSON.stringify({startTime: '10:00', endTime: '11:00'})],
  ['GET', '/api/bookings', null],
  ['GET', '/api/rooms?date=2030-03-04', null],
];

const server = await startServer();
const lines = [];
for (const [method, path, body] of requests) {
  const result = await server.api(path, body === null ? {method} : {method, body});
  lines.push(`${method} ${path} ${body ?? ''}\n  -> ${result.status} ${JSON.stringify(result.body)}`);
}
await server.stop();
writeFileSync(outputFile, `${lines.join('\n')}\n`);
console.log(`Recorded ${requests.length} responses to ${outputFile}`);
