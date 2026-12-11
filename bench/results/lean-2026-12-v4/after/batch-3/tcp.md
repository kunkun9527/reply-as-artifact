---
title: TCP handshake and teardown
subtitle: Opening a byte stream, then closing each direction
template: doc
lang: en
---

TCP usually opens a connection in three segments by synchronizing both sides’ starting sequence numbers. A graceful close often takes four segments because each side ends its own byte stream independently.

## A How does the connection open?

```sequence num
participants: Client, Server
Client -> Server: SYN · seq=x
Server -> Client: SYN+ACK · seq=y, ack=x+1
Client -> Server: ACK · seq=x+1, ack=y+1
```

The server combines its own SYN with the acknowledgment of the client’s SYN. The last ACK confirms the server’s SYN. Each SYN uses one sequence number, so the first data bytes start at `x+1` and `y+1`.

## B How does a graceful close work?

```sequence num
participants: Peer A, Peer B
Peer A -> Peer B: FIN · seq=u
Peer B -> Peer A: ACK · ack=u+1
note Peer A, Peer B: B can still send data to A
Peer B -> Peer A: FIN · seq=v
Peer A -> Peer B: ACK · ack=v+1
```

Here A closes first. A FIN marks the end of one sender’s byte stream and uses one sequence number. B can acknowledge A’s FIN before B’s application is ready to close. If B is already ready, it can combine its FIN with the acknowledgment, so the close need not take four segments.

## C Why does the last ACK sender wait?

In this close, A enters `TIME_WAIT` after sending the final ACK. If that ACK is lost, B can retransmit its FIN and A can acknowledge it again. The wait also gives delayed segments from the old connection time to expire before the same connection identifiers are reused.
