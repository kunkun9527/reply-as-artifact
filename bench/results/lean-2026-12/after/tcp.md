---
title: TCP handshake and teardown
template: doc
---
TCP opens a connection by synchronizing sequence numbers in both directions. It usually closes in four segments because each endpoint independently finishes sending.

## How does TCP open a connection?

```sequence num
participants: Client, Server
Client -> Server: SYN · seq = x
Server --> Client: SYN + ACK · seq = y, ack = x + 1
Client -> Server: ACK · seq = x + 1, ack = y + 1
```

The client and server each choose an initial sequence number, shown here as `x` and `y`. The third segment lets the server know the client received its SYN. The server's reply can carry its own SYN and acknowledge the client's at the same time.

## How does TCP close a connection?

```sequence num
participants: A, B
A -> B: FIN · seq = u
B --> A: ACK · ack = u + 1
note A, B: B can still send data
B -> A: FIN · seq = v
A --> B: ACK · ack = v + 1
```

A's FIN ends only the A-to-B data stream. A can still receive and acknowledge data until B finishes sending. If B is already ready to close, it can acknowledge A's FIN and send its own FIN in one segment.

## What does an ACK number mean?

It’s the **next sequence number the sender of the ACK expects** from its peer. SYN and FIN each consume one sequence number even without payload, which is why the diagrams show `+ 1`. A pure ACK consumes none. The teardown diagram omits fields that aren't needed to show the close.

## Why does the first closer wait?

In this example, A enters **TIME-WAIT** after sending the final ACK. If that ACK is lost, B can retransmit its FIN and A can acknowledge it again. The wait also gives delayed segments from the old connection time to expire before the same connection identifiers are reused.
