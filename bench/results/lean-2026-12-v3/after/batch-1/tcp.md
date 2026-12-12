---
title: TCP connection setup and teardown
lang: en
cols: 2
---
TCP normally opens in three segments to synchronize both sides’ sequence numbers. A graceful close often takes four segments because each direction of the byte stream closes independently.

## How does TCP open?
```sequence num
participants: Client, Server
Client -> Server: SYN · seq x
Server --> Client: SYN + ACK · seq y, ack x+1
Client -> Server: ACK · seq x+1, ack y+1
```

The middle segment acknowledges the client’s SYN and carries the server’s own SYN. The final ACK tells the server that its SYN arrived. Each SYN occupies one sequence number, so the first data bytes start at `x+1` and `y+1`.

## How does TCP close?
```sequence num
participants: A, B
A -> B: FIN + ACK · seq u
B --> A: ACK · ack u+1
note A, B: B can still send data to A
B --> A: FIN + ACK · seq v
A -> B: ACK · ack v+1
```

A FIN ends only its sender’s stream and occupies one sequence number. B can acknowledge A’s FIN right away and send its own FIN later, once its application is done sending. The diagram shows FINs without payload. An ACK alone consumes no sequence numbers.

## Why does A wait after the last ACK? {span=2}
In this close sequence, A enters `TIME-WAIT`. If the final ACK is lost, B can retransmit its FIN and A can acknowledge it again. The wait also gives old segments time to expire before the same connection identifiers are reused.

If B is already done sending, it can combine its ACK and FIN, so a graceful close need not take four separate segments. A reset (RST) aborts the connection instead.
