---
title: TCP Handshake and Teardown
template: doc
lang: en
file: tcp-handshake-and-teardown
---
TCP opens a connection by synchronizing two sequence numbers. It closes the connection by ending each direction of the byte stream separately.

## A Opening: three segments

```sequence num
Client -> Server: SYN, seq=100
Server -> Client: SYN + ACK, seq=700, ack=101
Client -> Server: ACK, seq=101, ack=701
```

Each endpoint chooses its own initial sequence number. These numbers are illustrative.

- **SYN** announces the sender’s initial sequence number.
- **ACK** gives the next sequence number the sender expects from its peer.
- A SYN uses one sequence number. An ACK with no data, SYN, or FIN uses none.

The server combines its own SYN with its reply to the client's SYN. The final ACK confirms receipt of the server’s SYN.

## B Closing: two directions, four segments

```sequence num
Client -> Server: FIN + ACK, seq=500
Server -> Client: ACK, ack=501
note Client, Server: Server can still send data to Client
Server -> Client: FIN + ACK, seq=900
Client -> Server: ACK, ack=901
```

A **FIN** means “I will send no more bytes.” It uses one sequence number, just like a SYN. The diagram shows only the fields relevant to each FIN and its acknowledgment.

The first FIN ends the client’s send direction, not the entire connection. The server can finish sending before it sends its own FIN. If it is ready to close when it acknowledges the first FIN, it can send both in one segment.

## C After the last ACK: TIME-WAIT

In this example, the client waits in **TIME-WAIT** after sending the last ACK. If that ACK was lost, the server can resend its FIN and the client can acknowledge it again.

The wait also gives delayed segments time to expire before the same endpoint addresses and ports are reused.
