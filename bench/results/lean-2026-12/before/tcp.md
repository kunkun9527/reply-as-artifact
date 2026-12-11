---
template: doc
title: TCP handshake and teardown
file: tcp-handshake-teardown
---
TCP opens a connection by confirming both initial sequence numbers. A graceful close ends each direction separately, so the usual exchange has four segments.

## A Open the connection

```sequence num
Client -> Server: SYN · seq=x
Server --> Client: SYN+ACK · seq=y, ack=x+1
Client -> Server: ACK · seq=x+1, ack=y+1
```

The server sends its own starting number and acknowledges the client's in the same segment. The third segment confirms that the client received the server's starting number. The server enters ESTABLISHED when it receives that ACK.

An acknowledgment number is the next sequence number expected from the peer. SYN and FIN each consume one sequence number, even without data. An ACK with no data, SYN or FIN consumes none.

## B Close each direction

```sequence num
Client -> Server: FIN+ACK · seq=u
Server --> Client: ACK · ack=u+1
note Client, Server: Half-close · server can still send data
Server --> Client: FIN+ACK · seq=v
Client -> Server: ACK · ack=v+1
```

Here the client closes first, but either endpoint can start. Each FIN says its sender has no more bytes to send. The receiver can finish sending before sending its own FIN. If it is ready immediately, it can combine the acknowledgment and its FIN in one segment.

The FINs shown carry no data. The values u and v are the sequence numbers at close, after any data each side sent.

## C Why the closer waits

After sending the final ACK in this example, the client enters TIME-WAIT. If the ACK is lost, the server can retransmit its FIN and the client can acknowledge it again. The wait also lets old segments expire before another connection reuses the same addresses and ports.
