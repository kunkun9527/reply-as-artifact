---
template: doc
title: TCP three-way handshake and four-way teardown
lang: en
---

TCP opens a connection by confirming both sides’ starting sequence numbers. It closes each direction separately, so one side can finish sending while the other still has data to send.

## A Open the connection

```sequence num
Client -> Server: SYN, seq=x
Server -> Client: SYN + ACK, seq=y, ack=x+1
Client -> Server: ACK, seq=x+1, ack=y+1
```

The client proposes its initial sequence number, `x`. The server confirms it and proposes its own, `y`, in the same segment. The third message confirms `y`, so the server knows the client received its SYN.

An ACK gives the next sequence number the receiver expects. A SYN uses one sequence number even without carrying data. A pure ACK uses none.

## B Close the connection

```sequence num
Client -> Server: FIN + ACK
Server -> Client: ACK
note Client, Server: The server can still send data to the client.
Server -> Client: FIN + ACK
Client -> Server: ACK
```

Either endpoint can close first. Here, the client’s FIN marks the end of its outgoing stream. The server acknowledges that FIN, but it sends its own FIN only when it has finished sending. This interval is a **half-close**. The client keeps receiving and acknowledging data. Like a SYN, a FIN uses one sequence number.

## C Why wait after the final ACK?

In this exchange, the client enters `TIME-WAIT` after sending the last ACK. If that ACK is lost, the server retransmits its FIN and the client can acknowledge it again. The wait also allows delayed segments from the old connection to expire.

## D Does teardown always take four segments?

No. If the server is already done sending when it receives the first FIN, it can combine its ACK and FIN. Four segments describe a common orderly close, not a fixed packet count.
