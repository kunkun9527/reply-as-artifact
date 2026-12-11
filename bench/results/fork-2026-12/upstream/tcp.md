---
title: TCP handshake and teardown
template: doc
lang: en
---
TCP opens both directions in three segments by combining a SYN and an ACK. A graceful close ends each direction separately, so it often takes four segments.

## A How TCP opens a connection

```sequence num
Client -> Server: SYN, seq=x
Server -> Client: SYN+ACK, seq=y, ack=x+1
Client -> Server: ACK, seq=x+1, ack=y+1
```

Each side picks its own initial sequence number: `x` for the client and `y` for the server. A SYN consumes one sequence number. An ACK names the next sequence number the sender of that ACK expects from its peer.

The server's reply acknowledges the client's SYN and sends the server's own SYN in one segment. The third segment confirms that the client received the server's SYN. The client enters ESTABLISHED after it accepts the SYN+ACK; the server enters ESTABLISHED after it accepts the final ACK.

## B How TCP closes a connection

```sequence num
Client -> Server: FIN
Server -> Client: ACK
note Client, Server: Server can still send data to the client
Server -> Client: FIN
Client -> Server: ACK
```

A FIN means “I have no more data to send,” not “stop sending to me.” After the first FIN, the connection is half-closed: the server can still send its remaining data. The server acknowledges the client's FIN without waiting for its own application to finish sending.

A FIN consumes one sequence number, just like a SYN. An ACK alone consumes none.

## C Why the side that closes first waits

In the exchange above, the client enters TIME-WAIT after sending the final ACK. If that ACK gets lost, the server can retransmit its FIN and the client can acknowledge it again. The wait also lets old segments expire before a new connection reuses the same addresses and ports. TCP specifies a wait of twice the maximum segment lifetime (2 MSL).

## D When teardown takes fewer segments

If the server is ready to stop sending when it acknowledges the first FIN, it can send its FIN and ACK together. That makes a graceful close three segments instead of four. A reset (RST) aborts the connection rather than closing each direction with a FIN.
