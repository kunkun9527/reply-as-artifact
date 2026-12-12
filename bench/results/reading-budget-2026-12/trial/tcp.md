---
title: TCP connection setup and teardown
lang: en
---
TCP usually opens a connection in three messages because the server can acknowledge the client’s start and announce its own in one reply. Closing often takes four because the server may still have data to send when the client finishes.

## How to read the numbers

Each direction has its own sequence space. In this example, the client starts at 100 and the server at 500.

- **SEQ** marks the sender’s position in its stream.
- **ACK** names the next sequence number expected from the peer.
- A **SYN** (start) or **FIN** (end) uses one sequence number. An acknowledgment without data uses none.

## Opening: the three-way handshake

```sequence num
Client -> Server: SYN · SEQ 100
Server -> Client: SYN + ACK · SEQ 500 · ACK 101
Client -> Server: ACK · SEQ 101 · ACK 501
```

The client enters `ESTABLISHED` when it accepts the server’s reply. The server waits for the final ACK: until then, it cannot tell whether its own SYN arrived.

## Closing: four messages for two directions

Suppose the client has sent 20 bytes and the server has sent 80. Their next sequence numbers are now 121 and 581.

```sequence num
Client -> Server: FIN + ACK · SEQ 121 · ACK 581
Server -> Client: ACK · SEQ 581 · ACK 122
note Client, Server: Half-closed · only the server can still send data
Server -> Client: FIN + ACK · SEQ 581 · ACK 122
Client -> Server: ACK · SEQ 122 · ACK 582
```

Here the server sends no more bytes, so its SEQ stays at 581 until its FIN. If it’s ready to close immediately, it can combine messages 2 and 3 into a single FIN + ACK.

## Why the client waits after the last ACK

If the last ACK gets lost, the server retransmits its FIN. The client stays in `TIME_WAIT` so it can acknowledge that FIN again. The wait lasts twice the maximum segment lifetime (2 × MSL), giving old packets time to expire before the same address and port pair is reused.
