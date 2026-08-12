import { useEffect, useState } from 'react';
import { io } from 'socket.io-client';

export default function Home() {
  const [bids, setBids] = useState<{amount: number}[]>([]);
  const [socket, setSocket] = useState<any>(null);

  useEffect(() => {
    const socketInitializer = async () => {
      const newSocket = io();
      setSocket(newSocket);

      newSocket.on('newBid', (bid: {amount: number}) => {
        setBids((prev) => [...prev, bid]);
      });
    };

    socketInitializer();
  }, []);

  const placeBid = () => {
    if (socket) {
      socket.emit('bid', { amount: Math.floor(Math.random() * 100) });
    }
  };

  return (
    <div>
      <h1>Real-time Auction Platform</h1>
      <button onClick={placeBid}>Place Random Bid</button>
      <ul>
        {bids.map((bid, i) => (
          <li key={i}>Bid: ${bid.amount}</li>
        ))}
      </ul>
    </div>
  );
}
