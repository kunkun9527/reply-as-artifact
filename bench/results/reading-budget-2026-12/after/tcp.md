---
title: TCP’s three-way handshake and four-way teardown
lang: en
---
TCP opens two byte streams at once, but either side can finish sending before the other. The difference between three messages and four comes down to which signals can travel together.

## Opening the connection

```sequence
Client -> Server: SYN · seq 100
Server --> Client: SYN + ACK · seq 500 · ack 101
Client -> Server: ACK · seq 101 · ack 501
```

Each side chooses its own starting sequence number. The server can announce its number and acknowledge the client’s in one reply. The third message tells the server its own starting number reached the client.

**Reading the numbers:** `ack` is the next sequence number the sender expects from its peer. SYN and FIN each consume one sequence number. A pure ACK consumes none. The numbers here are illustrative.

## Closing one direction at a time

Suppose the client has nothing to send after connecting, but the server still owes it a 20-byte greeting.

```sequence
Client -> Server: FIN + ACK · seq 101 · ack 501
Server --> Client: ACK · seq 501 · ack 102
note Client, Server: Half-closed · the client can still receive
Server -> Client: 20 bytes + ACK · seq 501 · ack 102
Client --> Server: ACK · seq 102 · ack 521
Server -> Client: FIN + ACK · seq 521 · ack 102
Client --> Server: ACK · seq 102 · ack 522
```

Count the **first two and last two** messages as the four teardown steps. The middle pair carries and acknowledges the greeting. Its bytes occupy positions 501 through 520, so the server’s FIN takes position 521.

If the server is ready to close immediately, it can acknowledge the client’s FIN and send its own FIN in one segment. That makes three teardown messages instead of four.

## Why the client waits after the last ACK

The client enters `TIME_WAIT`. If the final ACK gets lost, the server retransmits its FIN and the client can acknowledge it again. The standard wait of twice the maximum segment lifetime also lets delayed segments expire before the same connection identifiers are reused.
