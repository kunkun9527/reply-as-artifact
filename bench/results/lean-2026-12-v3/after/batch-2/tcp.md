---
title: TCP connection setup and teardown
lang: en
cols: 2
---

TCP usually opens with three messages to synchronize sequence numbers. It usually closes with four because each direction of the connection closes independently.

## A How do both sides establish the connection?

```sequence num
participants: Client, Server
Client -> Server: SYN · seq=x
Server -> Client: SYN+ACK · seq=y, ack=x+1
Client -> Server: ACK · ack=y+1
```

Each side chooses an initial sequence number. The server can acknowledge the client's SYN and send its own SYN in the same segment. The final ACK tells the server that the client received its SYN.

## B How does a graceful close work?

```sequence num
participants: A, B
A -> B: FIN+ACK · seq=u
B -> A: ACK · ack=u+1
note A, B: B can still send data to A
B -> A: FIN+ACK · seq=v
A -> B: ACK · ack=v+1
```

A's FIN means A has no more data to send. B can keep sending until it closes its own sending direction. If B is ready to close immediately, it can combine its first ACK with its FIN, so teardown takes only three segments.

## C What does the ACK count? {span=2}

An ACK gives the **next sequence number expected**. Each data byte takes one sequence number, and SYN and FIN each take one even without data. An ACK with no data, SYN, or FIN takes none.

After the final ACK in this example, A enters **TIME_WAIT**. If B retransmits its FIN because that ACK was lost, A can acknowledge it again. The wait also lets delayed segments expire before the same connection identifiers are reused.
