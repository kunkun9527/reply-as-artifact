---
title: TCP handshake and teardown
subtitle: How TCP opens one connection and closes two directions
template: doc
lang: en
---
TCP opens with three segments: SYN, SYN+ACK, ACK. A graceful close usually takes four: FIN, ACK, FIN, ACK. Each FIN closes only its sender’s side of the byte stream.

## A Open: agree on two sequence numbers

```sequence num
Client -> Server: SYN · seq 100
Server -> Client: SYN+ACK · seq 500, ack 101
Client -> Server: ACK · seq 101, ack 501
```

Each side chooses its own initial sequence number. An ACK names the next sequence number its sender expects from the other side. SYN consumes one sequence number, so the replies acknowledge 101 and 501.

The middle segment does two jobs: it acknowledges the client’s SYN and sends the server’s SYN. The final ACK tells the server that the client received its SYN. The client can then use the connection, and the server enters ESTABLISHED when it receives that ACK.

## B Close: finish sending in each direction

```sequence num
Client -> Server: FIN · seq 300
Server -> Client: ACK · ack 301
note Client, Server: Server can still send data
Server -> Client: FIN · seq 900
Client -> Server: ACK · ack 901
```

This example shows the client closing first after both sides have exchanged data. Either endpoint can close first. A FIN means “I have no more bytes to send,” not “stop sending to me.” The peer acknowledges the FIN and can continue sending until its own application closes. Like SYN, FIN consumes one sequence number.

## C What can change the packet count?

| Situation | What changes |
| --- | --- |
| Peer is ready to close when its ACK is due | The peer can combine its ACK and FIN in one segment. Graceful teardown then takes three segments. |
| A segment is lost | Retransmissions can increase the number of segments seen on the wire. |
| One endpoint resets the connection | RST aborts the connection instead of closing each direction with FIN. |

## D Why wait after the final ACK?

In the close shown above, the client enters TIME-WAIT after sending the final ACK. If that ACK is lost, the server can retransmit its FIN and the client can acknowledge it again. The wait also lets delayed segments from the old connection expire before the same address-and-port pair is reused.
