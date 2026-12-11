---
title: TCP handshake and teardown
subtitle: How two endpoints open and close a byte stream
template: doc
lang: en
---

TCP opens with three messages to synchronize sequence numbers in both directions. A graceful close often takes four messages because each direction can finish independently.

## A How does TCP open?

```sequence num
participants: Client, Server
note Server: LISTEN
Client -> Server: SYN, seq=x
Server -> Client: SYN + ACK, seq=y, ack=x+1
Client -> Server: ACK, seq=x+1, ack=y+1
note Client, Server: Both ESTABLISHED after the server receives the ACK
```

Each endpoint picks an initial sequence number. The server acknowledges the client's number and sends its own in the same segment. The last ACK tells the server that the client received the server's SYN.

## B How does TCP close?

```sequence num
participants: Client, Server
Client -> Server: FIN + ACK, seq=u
Server -> Client: ACK, ack=u+1
note Client, Server: The server can still send data to the client.
Server -> Client: FIN + ACK, seq=v
Client -> Server: ACK, ack=v+1
note Client: TIME-WAIT
```

The client closes first in this example, but either endpoint can start. A FIN ends only the sender's byte stream. The server can acknowledge the client's FIN right away and send its own FIN later, when it has finished sending. If the server is already done, it can combine those two steps in one segment.

## C Why do the ACK numbers advance by one?

An ACK number names the next sequence number the receiver expects. A SYN or FIN occupies one sequence number even when it carries no data. A pure ACK occupies none. The close diagram assumes the FIN segments carry no data; `u` and `v` are the sequence numbers at close, after any bytes sent.

## D Why wait after the final ACK?

If the final ACK is lost, the server can retransmit its FIN. The client keeps enough state in TIME-WAIT to acknowledge that FIN again. The wait also lets delayed segments from the old connection expire before the same pair of endpoints can reuse the connection identifiers.
