---
title: How TCP opens and closes a connection
subtitle: Three segments to open, usually four to close
template: sheet
cols: 2
lang: en
file: tcp-handshake-teardown
---

TCP opens by exchanging and acknowledging both sides’ starting sequence numbers. It closes each direction separately, so one side can stop sending while the other keeps going.

## A Open: synchronize both directions

```sequence num
participants: Client, Server
Client -> Server: SYN, seq=x
Server -> Client: SYN + ACK, seq=y, ack=x+1
Client -> Server: ACK, ack=y+1
```

The server can acknowledge the client’s SYN and send its own SYN in the same segment. The client’s final ACK confirms that it received the server’s SYN.

## B Close: finish each direction

```sequence num
participants: A, B
A -> B: FIN, seq=u
B -> A: ACK, ack=u+1
note A, B: B can still send data to A
B -> A: FIN, seq=v
A -> B: ACK, ack=v+1
```

Each FIN follows the last data in that direction. If B is ready to close when it acknowledges A’s FIN, B can combine its ACK and FIN, reducing teardown to three segments.

## C Read the sequence numbers

An ACK number tells the peer which sequence number the receiver expects next. A SYN or FIN takes up one sequence number, even without any data. A pure ACK does not.

## D Why the final ACK sender waits

In the close shown above, A enters `TIME-WAIT` after sending the final ACK. If that ACK is lost, B can resend its FIN and A can acknowledge it again. The wait also gives delayed segments from the old connection time to expire.
