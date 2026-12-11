---
title: TCP handshake and teardown
subtitle: How two endpoints open a connection and close it cleanly
template: doc
lang: en
---

TCP normally opens with **SYN → SYN-ACK → ACK**. A graceful close commonly takes **FIN → ACK → FIN → ACK** because each endpoint can stop sending independently.

## A How do three messages open the connection?

```sequence num
participants: Client, Server
Client -> Server: SYN · seq=x
Server -> Client: SYN-ACK · seq=y, ack=x+1
Client -> Server: ACK · seq=x+1, ack=y+1
note Client, Server: Both ESTABLISHED after the final ACK arrives
```

Each side chooses its own initial sequence number (`x` or `y`). An ACK names the next sequence number expected. A SYN uses one sequence number even when it carries no data.

## B Why isn't the SYN-ACK enough?

The SYN-ACK tells the client that the server received the client's SYN. The final ACK tells the server that the client received the server's SYN. Without that last message, the server would still be waiting for confirmation of its own sequence number.

## C How do four messages close the connection?

```sequence num
participants: Client, Server
Client -> Server: FIN · seq=a
Server -> Client: ACK · ack=a+1
note Client, Server: Half-close: the server can still send data
Server -> Client: FIN · seq=b
Client -> Server: ACK · ack=b+1
note Client: TIME-WAIT
```

A FIN means “I have no more bytes to send,” not “you must stop sending.” It uses one sequence number, just like SYN. The server can send its remaining data before sending its own FIN, so `b` is the server's sequence number at that later point.

## D When can the close take three messages, and why wait afterward?

If the server is ready to close when it acknowledges the first FIN, it can combine its ACK and FIN in one segment. In the usual one-sided close shown above, the client enters **TIME-WAIT** after sending the final ACK. That lets it acknowledge a retransmitted FIN if the final ACK was lost. The wait also gives old duplicate segments time to expire before the same connection identifiers are reused.
