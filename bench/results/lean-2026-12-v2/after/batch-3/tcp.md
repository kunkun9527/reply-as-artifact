---
title: TCP handshake and teardown
subtitle: How two endpoints open a connection and close each direction
file: tcp-handshake-and-teardown
template: doc
lang: en
---
TCP usually opens in three segments: each side announces its starting sequence number, and the server combines its announcement with an acknowledgment. A graceful close usually takes four segments because each side ends its own send stream separately.

## A How does the connection open?

```sequence num
Client -> Server: SYN (seq=x)
Server -> Client: SYN + ACK (seq=y, ack=x+1)
Client -> Server: ACK (ack=y+1)
```

The SYNs set the starting sequence number for each byte stream. A SYN uses one sequence number, so the ACK names the next expected number. The client enters ESTABLISHED when it receives the SYN+ACK. The server enters ESTABLISHED when it receives the final ACK.

## B Why can one side still send after a FIN?

```sequence num
Client -> Server: FIN + ACK (seq=u)
Server -> Client: ACK (ack=u+1)
note Client, Server: Server can still send data
Server -> Client: FIN + ACK (seq=v)
Client -> Server: ACK (ack=v+1)
```

The client closes first in this example. Its FIN means it will send no more bytes, not that it will stop receiving. The server can finish sending its response before sending its own FIN. A FIN, like a SYN, uses one sequence number. If the server is ready to close when it acknowledges the first FIN, it can combine that ACK with its own FIN.

## C Why does the side that sends the last ACK wait?

Here the client enters TIME-WAIT after sending the last ACK. If that ACK gets lost and the server retransmits its FIN, the client can acknowledge it again. The wait also lets old segments expire before a new connection reuses the same addresses and ports.
