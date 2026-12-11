---
title: TCP handshake and teardown
file: tcp-handshake-and-teardown
lang: en
cols: 2
---
TCP opens a connection by exchanging and acknowledging both starting sequence numbers. It closes each sending direction separately, so a normal close can take four segments.

## A Opening: three-way handshake
```sequence num
participants: Client, Server
Client -> Server: SYN, seq = x
Server -> Client: SYN + ACK, seq = y, ack = x + 1
Client -> Server: ACK, ack = y + 1
note Client, Server: Both sides are ESTABLISHED
```

Each SYN consumes one sequence number. The third segment tells the server that the client received the server’s SYN, just as the second tells the client that the server received its SYN.

## B Closing: four-way teardown
```sequence num
participants: A, B
A -> B: FIN, seq = a
B -> A: ACK, ack = a + 1
note A, B: B can still send data to A
B -> A: FIN, seq = b
A -> B: ACK, ack = b + 1
note A: TIME-WAIT
note B: CLOSED after receiving final ACK
```

A sends the first FIN. Each FIN consumes one sequence number and marks the end of that endpoint’s byte stream. A can still receive data after it sends its FIN.

## C Why the close can vary {span=2}
- **Three segments can suffice.** If B is ready to close immediately, it can acknowledge A’s FIN and send its own FIN in one segment.
- **TIME-WAIT helps handle a lost final ACK.** A stays in TIME-WAIT for twice the maximum segment lifetime (2 × MSL). It can acknowledge a retransmitted FIN, and old segments have time to expire before the same connection identifiers are reused.
