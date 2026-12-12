Wait twice as long after each failure, up to two seconds.

$$
d_n = \min(100\cdot 2^n,\;2000)\;\mathrm{ms}
$$

For attempt zero, the delay is $d_0=100$ ms.
