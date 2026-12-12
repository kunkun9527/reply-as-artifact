---
title: TCP’s three-way handshake and four-way teardown
eyebrow: Transport protocols
cols: 2
file: tcp-lifecycle
---
TCP opens in three segments because the server can acknowledge the client’s start and announce its own in one reply. Closing often takes four because the server may still have data to send.

## Opening a connection
```sequence num
Client -> Server: SYN · seq 100
Server -> Client: SYN + ACK · seq 500 · ack 101
Client -> Server: ACK · seq 101 · ack 501
note Client, Server: Both sides are now ESTABLISHED
```

Each side chooses its own initial sequence number. The final ACK tells the server that the client received the server’s number.

## Closing one direction at a time
```sequence num
Client -> Server: FIN + ACK · seq 101 · ack 501
Server -> Client: ACK · seq 501 · ack 102
note Client, Server: The client can still receive data
Server -> Client: FIN + ACK · seq 501 · ack 102
Client -> Server: ACK · seq 102 · ack 502
```

Here the client closes first. If the server is ready to close immediately, it can combine its ACK and FIN. That reduces the exchange to three segments.

## How to read the numbers
The diagrams show one example with no application data. Each ACK names the next sequence number the receiver expects.

| What the sender transmits | Advance in its sequence number |
|---|---|
| SYN or FIN | 1 |
| ACK alone | 0 |
| 40 bytes of data | 40 |

If the server sends 40 bytes before its FIN, that FIN starts at 541. The client then acknowledges 542.

## What if the last ACK is lost?
```sequence
Client -> Server: Final ACK lost in transit
note Client, Server: Client in TIME-WAIT · Server in LAST-ACK
Server -> Client: Retransmitted FIN
Client -> Server: ACK again
```

The client stays in **TIME-WAIT** for twice the maximum segment lifetime. This also lets old segments expire before another connection reuses the same addresses and ports.
