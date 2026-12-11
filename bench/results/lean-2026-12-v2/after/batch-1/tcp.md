---
title: TCP handshake and teardown
template: doc
lang: en
---
TCP opens with three messages that synchronize both sides’ sequence numbers. A graceful close usually takes four messages because each side ends its own stream independently.

## A How does TCP open a connection?

```sequence num
participants: Client, Server
Client -> Server: SYN · seq x
Server --> Client: SYN + ACK · seq y, ack x+1
Client -> Server: ACK · ack y+1
```

The client proposes an initial sequence number, and the server acknowledges it while proposing its own. The final ACK tells the server that the client received its SYN. Both sides are established once the server receives that ACK.

## B How does TCP close a connection?

```sequence num
participants: Client, Server
Client -> Server: FIN · seq u
Server --> Client: ACK · ack u+1
Server -> Client: FIN · seq v
Client --> Server: ACK · ack v+1
```

Here, the client closes first. Its FIN means it will send no more data. The server can still send data during this **half-close**. When the server is done, it sends its own FIN. If the server is already done at step 2, it can combine that ACK with its FIN, making the exchange three messages instead.

## C Why the +1, and why wait after closing?

An ACK gives the next sequence number expected. SYN and FIN each consume one sequence number even without payload; a pure ACK consumes none.

After the final ACK, the client in this example enters **TIME_WAIT**. It can resend the ACK if the server retransmits its FIN. Waiting also gives delayed segments time to expire before the same connection identifiers are reused.
