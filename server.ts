import { createServer } from 'http';
import { parse } from 'url';
import next from 'next';
import { Server } from 'socket.io';
import { createClient } from 'redis';

const dev = process.env.NODE_ENV !== 'production';
const app = next({ dev });
const handle = app.getRequestHandler();

const redisClient = createClient();
const redisPublisher = redisClient.duplicate();

app.prepare().then(async () => {
  const server = createServer((req, res) => {
    const parsedUrl = parse(req.url!, true);
    handle(req, res, parsedUrl);
  });

  const io = new Server(server);

  await redisClient.connect();
  await redisPublisher.connect();

  io.on('connection', (socket) => {
    console.log('Client connected');
    
    socket.on('bid', (data) => {
      redisPublisher.publish('bids', JSON.stringify(data));
    });

    socket.on('disconnect', () => {
      console.log('Client disconnected');
    });
  });

  redisClient.subscribe('bids', (message) => {
    io.emit('newBid', JSON.parse(message));
  });

  server.listen(3000, () => {
    console.log('> Ready on http://localhost:3000');
  });
});
